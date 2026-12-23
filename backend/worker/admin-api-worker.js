/**
 * IAN Fintech Admin Control Panel — Backend API Worker v3.0
 * Terpisah dari worker notifikasi existing (ian-fintech-notify.y4nnluweh.workers.dev)
 *
 * Required Secrets (Cloudflare Dashboard):
 * - SUPABASE_URL
 * - SUPABASE_ANON_KEY
 * - SUPABASE_SERVICE_ROLE_KEY
 * - ALLOWED_ORIGINS (contoh: https://y4nnluweh-prog.github.io)
 */

const DEFAULT_ORIGINS = ['https://y4nnluweh-prog.github.io'];

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const list = allowed.length ? allowed : DEFAULT_ORIGINS;
  return {
    'Access-Control-Allow-Origin': list.includes(origin) ? origin : list[0],
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
  };
}

function json(request, env, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request, env) },
  });
}

function getServiceKey(env) {
  return env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY;
}

async function verifyAuth(request, env) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: env.SUPABASE_ANON_KEY,
    },
  });
  if (!res.ok) return null;
  return await res.json().catch(() => null);
}

async function supabaseRest(env, path, options = {}) {
  const key = getServiceKey(env);
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: options.prefer || 'return=representation',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { ok: res.ok, status: res.status, data };
}

async function writeAuditLog(env, actionType, targetResource, newValue = null, status = 'SUCCESS') {
  try {
    await supabaseRest(env, 'admin_audit_logs', {
      method: 'POST',
      body: JSON.stringify({
        action_type: actionType,
        target_resource: targetResource,
        new_value: newValue,
        status,
      }),
    });
  } catch {
    // Non-blocking audit log
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // 0. Public Read Endpoints (untuk sinkronisasi website utama GitHub Pages)
    if (request.method === 'GET' && path === '/api/public/identity') {
      const res = await supabaseRest(env, 'website_settings?key=eq.identity&select=value');
      const row = Array.isArray(res.data) && res.data[0] ? res.data[0].value : {};
      return json(request, env, { ok: true, data: row });
    }
    if (request.method === 'GET' && path === '/api/public/navigation') {
      const res = await supabaseRest(env, 'website_navigation?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc');
      return json(request, env, { ok: true, data: Array.isArray(res.data) ? res.data : [] });
    }

    // 1. Public Health Check
    if (request.method === 'GET' && path === '/api/admin/health') {
      return json(request, env, {
        ok: true,
        service: 'ian-fintech-admin-api',
        version: '3.1.0',
        supabaseConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY),
        serviceRoleConfigured: Boolean(env.SUPABASE_SERVICE_ROLE_KEY),
        timestamp: new Date().toISOString(),
      });
    }

    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return json(request, env, { ok: false, error: 'SUPABASE_URL / SUPABASE_ANON_KEY belum dikonfigurasi.' }, 503);
    }

    // 2. Public Login Endpoint
    if (request.method === 'POST' && path === '/api/admin/auth/login') {
      const { email, password } = await request.json().catch(() => ({}));
      if (!email || !password) {
        return json(request, env, { ok: false, error: 'Email dan password wajib diisi.' }, 400);
      }

      const authRes = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: env.SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ email, password }),
      });
      const authData = await authRes.json().catch(() => ({}));
      if (!authRes.ok || !authData.access_token) {
        return json(request, env, { ok: false, error: authData.error_description || authData.msg || 'Kredensial tidak valid.' }, 401);
      }

      await writeAuditLog(env, 'LOGIN', `auth:${email}`, { email });

      return json(request, env, {
        ok: true,
        accessToken: authData.access_token,
        user: {
          id: authData.user?.id,
          email: authData.user?.email,
          role: authData.user?.role || 'authenticated',
        },
      });
    }

    // All routes below require valid Supabase Bearer token
    const user = await verifyAuth(request, env);
    if (!user) {
      return json(request, env, { ok: false, error: 'Unauthorized. Silakan login ulang.' }, 401);
    }

    // 3. Identity & Branding (website_settings key='identity')
    if (path === '/api/admin/identity') {
      if (request.method === 'GET') {
        const res = await supabaseRest(env, 'website_settings?key=eq.identity&select=value');
        const row = Array.isArray(res.data) && res.data[0] ? res.data[0].value : {};
        return json(request, env, { ok: true, data: row });
      }
      if (request.method === 'PUT') {
        const body = await request.json().catch(() => ({}));
        const res = await supabaseRest(env, 'website_settings?on_conflict=key', {
          method: 'POST',
          prefer: 'resolution=merge-duplicates,return=representation',
          body: JSON.stringify({
            key: 'identity',
            value: body,
            updated_at: new Date().toISOString(),
          }),
        });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal menyimpan identity.', detail: res.data }, res.status);
        await writeAuditLog(env, 'UPDATE_IDENTITY', 'website_settings:identity', body);
        return json(request, env, { ok: true, data: body });
      }
    }

    // 4. System Settings (website_settings key='system')
    if (path === '/api/admin/settings') {
      if (request.method === 'GET') {
        const res = await supabaseRest(env, 'website_settings?key=eq.system&select=value');
        const row = Array.isArray(res.data) && res.data[0] ? res.data[0].value : {};
        return json(request, env, { ok: true, data: row });
      }
      if (request.method === 'PUT') {
        const body = await request.json().catch(() => ({}));
        const res = await supabaseRest(env, 'website_settings?on_conflict=key', {
          method: 'POST',
          prefer: 'resolution=merge-duplicates,return=representation',
          body: JSON.stringify({
            key: 'system',
            value: body,
            updated_at: new Date().toISOString(),
          }),
        });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal menyimpan settings.', detail: res.data }, res.status);
        await writeAuditLog(env, 'UPDATE_SETTINGS', 'website_settings:system', body);
        return json(request, env, { ok: true, data: body });
      }
    }

    // 5. Navigation Manager (website_navigation)
    if (path === '/api/admin/navigation') {
      if (request.method === 'GET') {
        const res = await supabaseRest(env, 'website_navigation?select=*&order=sort_order.asc,created_at.asc');
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal memuat navigation.', detail: res.data }, res.status);
        return json(request, env, { ok: true, data: res.data || [] });
      }
      if (request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const res = await supabaseRest(env, 'website_navigation', {
          method: 'POST',
          body: JSON.stringify({
            label: body.label,
            url: body.url,
            sort_order: Number(body.sort_order || 0),
            target_device: body.target_device || 'both',
            is_active: body.is_active !== false,
          }),
        });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal menambah menu.', detail: res.data }, res.status);
        await writeAuditLog(env, 'CREATE_NAV', `website_navigation:${body.label}`, body);
        return json(request, env, { ok: true, data: res.data });
      }
    }

    if (path.startsWith('/api/admin/navigation/')) {
      const id = decodeURIComponent(path.split('/').pop());
      if (request.method === 'PATCH') {
        const body = await request.json().catch(() => ({}));
        const res = await supabaseRest(env, `website_navigation?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal memperbarui menu.', detail: res.data }, res.status);
        await writeAuditLog(env, 'UPDATE_NAV', `website_navigation:${id}`, body);
        return json(request, env, { ok: true, data: res.data });
      }
      if (request.method === 'DELETE') {
        const res = await supabaseRest(env, `website_navigation?id=eq.${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal menghapus menu.', detail: res.data }, res.status);
        await writeAuditLog(env, 'DELETE_NAV', `website_navigation:${id}`);
        return json(request, env, { ok: true });
      }
    }

    // 6. CMS & Section Builder (website_pages)
    if (path === '/api/admin/content') {
      if (request.method === 'GET') {
        const res = await supabaseRest(env, 'website_pages?select=*&order=updated_at.desc');
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal memuat halaman CMS.', detail: res.data }, res.status);
        return json(request, env, { ok: true, data: res.data || [] });
      }
      if (request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const res = await supabaseRest(env, 'website_pages?on_conflict=slug', {
          method: 'POST',
          prefer: 'resolution=merge-duplicates,return=representation',
          body: JSON.stringify({
            slug: body.slug,
            title: body.title,
            status: body.status || 'draft',
            content: body.content || {},
            updated_at: new Date().toISOString(),
          }),
        });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal menyimpan halaman CMS.', detail: res.data }, res.status);
        await writeAuditLog(env, 'UPSERT_PAGE', `website_pages:${body.slug}`, body);
        return json(request, env, { ok: true, data: res.data });
      }
    }

    if (path.startsWith('/api/admin/content/')) {
      const id = decodeURIComponent(path.split('/').pop());
      if (request.method === 'DELETE') {
        const res = await supabaseRest(env, `website_pages?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal menghapus halaman CMS.', detail: res.data }, res.status);
        await writeAuditLog(env, 'DELETE_PAGE', `website_pages:${id}`);
        return json(request, env, { ok: true });
      }
    }

    // 7. Security & Audit Logs (admin_audit_logs)
    if (request.method === 'GET' && path === '/api/admin/security/logs') {
      const res = await supabaseRest(env, 'admin_audit_logs?select=*&order=created_at.desc&limit=50');
      if (!res.ok) return json(request, env, { ok: false, error: 'Gagal memuat audit logs.', detail: res.data }, res.status);
      return json(request, env, { ok: true, data: res.data || [] });
    }

    // 8. Backup & Restore Snapshots (website_backups)
    if (path === '/api/admin/backups') {
      if (request.method === 'GET') {
        const res = await supabaseRest(env, 'website_backups?select=id,created_at&order=created_at.desc&limit=20');
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal memuat backups.', detail: res.data }, res.status);
        return json(request, env, { ok: true, data: res.data || [] });
      }
      if (request.method === 'POST') {
        const [sRes, nRes, pRes] = await Promise.all([
          supabaseRest(env, 'website_settings?select=*'),
          supabaseRest(env, 'website_navigation?select=*'),
          supabaseRest(env, 'website_pages?select=*'),
        ]);
        const snapshot = {
          exported_at: new Date().toISOString(),
          website_settings: sRes.data || [],
          website_navigation: nRes.data || [],
          website_pages: pRes.data || [],
        };
        const res = await supabaseRest(env, 'website_backups', {
          method: 'POST',
          body: JSON.stringify({ snapshot }),
        });
        if (!res.ok) return json(request, env, { ok: false, error: 'Gagal membuat snapshot backup.', detail: res.data }, res.status);
        await writeAuditLog(env, 'CREATE_BACKUP', 'website_backups');
        return json(request, env, { ok: true, data: res.data });
      }
    }

    return json(request, env, { ok: false, error: `Endpoint tidak ditemukan: ${request.method} ${path}` }, 404);
  },
};
