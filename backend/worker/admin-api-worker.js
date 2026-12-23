/**
 * IAN Fintech Admin Control Panel — Backend API Worker v3.5.0
 * Terpisah dari worker notifikasi existing (ian-fintech-notify.y4nnluweh.workers.dev)
 *
 * Required Secrets (Cloudflare Dashboard):
 * - SUPABASE_URL
 * - SUPABASE_ANON_KEY
 * - SUPABASE_SERVICE_ROLE_KEY
 * - ALLOWED_ORIGINS (contoh: https://y4nnluweh-prog.github.io)
 *
 * Optional Bindings / Secrets:
 * - MEDIA_BUCKET (R2 Bucket Binding; jika belum dipasang otomatis fallback ke Supabase)
 * - GITHUB_TOKEN (Fine-grained PAT Actions Read+Write untuk trigger workflow)
 */

const DEFAULT_ORIGINS = ['https://y4nnluweh-prog.github.io'];

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const list = allowed.length ? allowed : DEFAULT_ORIGINS;
  return {
    'Access-Control-Allow-Origin': list.includes(origin) ? origin : '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
  };
}

function json(request, env, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(request, env),
    },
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

async function verifyAdmin(request, env) {
  const user = await verifyAuth(request, env);
  if (!user || !user.id) return null;
  // Only explicitly provisioned, active rows in admin_users may access admin APIs.
  const profile = await supabaseRest(env,
    `admin_users?id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id,email,full_name,role_id`
  );
  if (!profile.ok || !Array.isArray(profile.data) || !profile.data.length) return null;
  return { ...user, adminProfile: profile.data[0] };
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
    const path = url.pathname.replace(/\/+$/, '') || '/';

    // 0. Public Bootstrap & Sync Endpoints (dipanggil website utama tanpa login)
    if (request.method === 'GET' && path === '/api/public/bootstrap') {
      const [idRes, stRes, navRes, pgRes] = await Promise.all([
        supabaseRest(env, 'website_settings?key=eq.identity&select=value'),
        supabaseRest(env, 'website_settings?key=eq.system&select=value'),
        supabaseRest(env, 'website_navigation?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc'),
        supabaseRest(env, 'website_pages?status=eq.published&select=slug,title,content,updated_at&order=updated_at.desc'),
      ]);
      const identity = Array.isArray(idRes.data) && idRes.data[0] ? idRes.data[0].value : {};
      const settings = Array.isArray(stRes.data) && stRes.data[0] ? stRes.data[0].value : {};
      return json(request, env, {
        ok: true,
        data: {
          identity,
          settings,
          navigation: Array.isArray(navRes.data) ? navRes.data : [],
          pages: Array.isArray(pgRes.data) ? pgRes.data : [],
        },
        synced_at: new Date().toISOString(),
      });
    }

    if (request.method === 'GET' && path === '/api/public/identity') {
      const res = await supabaseRest(env, 'website_settings?key=eq.identity&select=value');
      const row = Array.isArray(res.data) && res.data[0] ? res.data[0].value : {};
      return json(request, env, { ok: true, data: row });
    }

    if (request.method === 'GET' && path === '/api/public/navigation') {
      const res = await supabaseRest(env, 'website_navigation?is_active=eq.true&select=*&order=sort_order.asc,created_at.asc');
      return json(request, env, { ok: true, data: Array.isArray(res.data) ? res.data : [] });
    }

    if (request.method === 'GET' && path.startsWith('/api/public/media/')) {
      if (!env.MEDIA_BUCKET) return new Response('R2 not bound', { status: 404 });
      const key = decodeURIComponent(path.replace('/api/public/media/', ''));
      const obj = await env.MEDIA_BUCKET.get(key);
      if (!obj) return new Response('Not found', { status: 404 });
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set('etag', obj.httpEtag);
      headers.set('Cache-Control', 'public, max-age=3600');
      Object.entries(corsHeaders(request, env)).forEach(([key, value]) => headers.set(key, value));
      return new Response(obj.body, { headers });
    }

    // 1. Public Health Check
    if (request.method === 'GET' && path === '/api/admin/health') {
      return json(request, env, {
        ok: true,
        service: 'ian-fintech-admin-api',
        version: '3.5.0',
        mediaUploadEndpoint: '/api/admin/media',
        mediaUploadMethods: ['GET', 'POST'],
        supabaseConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY),
        serviceRoleConfigured: Boolean(env.SUPABASE_SERVICE_ROLE_KEY),
        r2Configured: Boolean(env.MEDIA_BUCKET),
        githubConfigured: Boolean(env.GITHUB_TOKEN),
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

      const adminCheck = await supabaseRest(env,
        `admin_users?id=eq.${encodeURIComponent(authData.user?.id || '')}&is_active=eq.true&select=id,email,full_name,role_id,admin_roles(name)`
      );
      if (!adminCheck.ok || !Array.isArray(adminCheck.data) || !adminCheck.data.length) {
        return json(request, env, { ok: false, error: 'Akun ini belum terdaftar sebagai administrator aktif.' }, 403);
      }

      await writeAuditLog(env, 'LOGIN', `auth:${email}`, { email });

      return json(request, env, {
        ok: true,
        accessToken: authData.access_token,
        user: {
          id: authData.user?.id,
          email: authData.user?.email,
          role: adminCheck.data[0].admin_roles?.name || 'Administrator',
        },
      });
    }

    // All routes below require valid Supabase Bearer token
    const user = await verifyAdmin(request, env);
    if (!user) {
      return json(request, env, { ok: false, error: 'Unauthorized. Silakan login ulang.' }, 401);
    }

    // Authenticated integration probes: status is based on actual service responses.
    if (request.method === 'GET' && path === '/api/admin/integrations/status') {
      const repo = env.GITHUB_REPO || 'y4nnluweh-prog/website-ianfinance';
      const branch = env.GITHUB_BRANCH || 'main';
      let supabaseConnected = false;
      let r2Connected = false;
      let githubConnected = false;
      try {
        const probe = await supabaseRest(env, 'website_settings?select=key&limit=1');
        supabaseConnected = Boolean(probe.ok);
      } catch {}
      try {
        if (env.MEDIA_BUCKET && typeof env.MEDIA_BUCKET.list === 'function') {
          await env.MEDIA_BUCKET.list({ limit: 1 });
          r2Connected = true;
        }
      } catch {}
      try {
        if (env.GITHUB_TOKEN) {
          const ghProbe = await fetch(`https://api.github.com/repos/${repo}/actions/runs?per_page=1`, {
            headers: {
              Authorization: `Bearer ${env.GITHUB_TOKEN}`,
              Accept: 'application/vnd.github+json',
              'User-Agent': 'ian-fintech-admin-api',
            },
          });
          githubConnected = ghProbe.ok;
        }
      } catch {}
      return json(request, env, {
        ok: true,
        supabaseConnected,
        r2Configured: r2Connected,
        githubConfigured: githubConnected,
        githubRepo: repo,
        githubBranch: branch,
        checked_at: new Date().toISOString(),
      });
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
        await writeAuditLog(env, 'UPDATE_IDENTITY', 'website_settings:identity', { site_name: body.site_name, has_logo: Boolean(body.logo_data_url) });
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

    // 9. Media Storage (Cloudflare R2 jika MEDIA_BUCKET terpasang, fallback Supabase website_settings key='media_library')
    if (path === '/api/admin/media' || path === '/api/admin/media/upload') {
      if (request.method === 'GET') {
        if (env.MEDIA_BUCKET && typeof env.MEDIA_BUCKET.list === 'function') {
          const listed = await env.MEDIA_BUCKET.list({ limit: 100 });
          const items = (listed.objects || []).map((obj) => ({
            id: obj.key,
            name: obj.key,
            size: obj.size,
            uploaded_at: obj.uploaded,
            source: 'r2',
            url: `${url.origin}/api/public/media/${encodeURIComponent(obj.key)}`,
          }));
          return json(request, env, { ok: true, source: 'r2', data: items });
        }
        const res = await supabaseRest(env, 'website_settings?key=eq.media_library&select=value');
        const list = Array.isArray(res.data) && res.data[0] && Array.isArray(res.data[0].value) ? res.data[0].value : [];
        return json(request, env, { ok: true, source: 'supabase', data: list });
      }
      if (request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        if (!body.name || !body.data_url) {
          return json(request, env, { ok: false, error: 'Nama file dan data_url wajib diisi.' }, 400);
        }
        const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
        const mimeType = String(body.type || 'image/png').toLowerCase();
        if (!allowedTypes.includes(mimeType)) {
          return json(request, env, { ok: false, error: 'Format file tidak diizinkan.' }, 415);
        }
        if (String(body.data_url).length > 11 * 1024 * 1024) {
          return json(request, env, { ok: false, error: 'Ukuran file terlalu besar (maksimal sekitar 8 MB).' }, 413);
        }
        const safeName = `${Date.now()}-${String(body.name).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        if (env.MEDIA_BUCKET && typeof env.MEDIA_BUCKET.put === 'function') {
          const parts = String(body.data_url).split(',');
          const b64 = parts[1] || '';
          if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64)) {
            return json(request, env, { ok: false, error: 'Data gambar tidak valid.' }, 400);
          }
          const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
          if (bin.byteLength > 8 * 1024 * 1024) {
            return json(request, env, { ok: false, error: 'Ukuran file maksimal 8 MB.' }, 413);
          }
          await env.MEDIA_BUCKET.put(safeName, bin, {
            httpMetadata: { contentType: mimeType },
          });
          await writeAuditLog(env, 'UPLOAD_MEDIA', `r2:${safeName}`, { name: safeName, size: bin.byteLength });
          return json(request, env, {
            ok: true,
            source: 'r2',
            data: {
              id: safeName,
              name: safeName,
              size: bin.byteLength,
              uploaded_at: new Date().toISOString(),
              url: `${url.origin}/api/public/media/${encodeURIComponent(safeName)}`,
            },
          });
        }
        const cur = await supabaseRest(env, 'website_settings?key=eq.media_library&select=value');
        const list = Array.isArray(cur.data) && cur.data[0] && Array.isArray(cur.data[0].value) ? cur.data[0].value : [];
        const newItem = {
          id: safeName,
          name: body.name,
          type: body.type || 'image/png',
          size: Number(body.size || 0),
          uploaded_at: new Date().toISOString(),
          url: body.data_url,
          source: 'supabase',
        };
        const updated = [newItem, ...list].slice(0, 30);
        const saveRes = await supabaseRest(env, 'website_settings?on_conflict=key', {
          method: 'POST',
          prefer: 'resolution=merge-duplicates,return=representation',
          body: JSON.stringify({ key: 'media_library', value: updated, updated_at: new Date().toISOString() }),
        });
        if (!saveRes.ok) return json(request, env, { ok: false, error: 'Gagal menyimpan media ke Supabase.' }, saveRes.status);
        await writeAuditLog(env, 'UPLOAD_MEDIA', `supabase:${safeName}`, { name: body.name });
        return json(request, env, { ok: true, source: 'supabase', data: newItem });
      }
      return json(request, env, { ok: false, error: 'Method tidak didukung untuk endpoint media.' }, 405);
    }

    if (path.startsWith('/api/admin/media/') && request.method === 'DELETE') {
      const id = decodeURIComponent(path.split('/').pop());
      if (env.MEDIA_BUCKET && typeof env.MEDIA_BUCKET.delete === 'function') {
        await env.MEDIA_BUCKET.delete(id);
        await writeAuditLog(env, 'DELETE_MEDIA', `r2:${id}`);
        return json(request, env, { ok: true });
      }
      const cur = await supabaseRest(env, 'website_settings?key=eq.media_library&select=value');
      const list = Array.isArray(cur.data) && cur.data[0] && Array.isArray(cur.data[0].value) ? cur.data[0].value : [];
      const updated = list.filter((it) => it.id !== id);
      await supabaseRest(env, 'website_settings?on_conflict=key', {
        method: 'POST',
        prefer: 'resolution=merge-duplicates,return=representation',
        body: JSON.stringify({ key: 'media_library', value: updated, updated_at: new Date().toISOString() }),
      });
      await writeAuditLog(env, 'DELETE_MEDIA', `supabase:${id}`);
      return json(request, env, { ok: true });
    }

    // 10. GitHub Actions Deployment Status & Trigger
    if (path === '/api/admin/deployment/status' && request.method === 'GET') {
      const repo = env.GITHUB_REPO || 'y4nnluweh-prog/website-ianfinance';
      const branch = env.GITHUB_BRANCH || 'main';
      if (!env.GITHUB_TOKEN) {
        return json(request, env, {
          ok: true,
          mode: 'ready-no-token',
          repo,
          branch,
          message: 'Worker deployment aktif & siap. Tambahkan secret GITHUB_TOKEN di Cloudflare Worker untuk trigger workflow otomatis.',
          runs: [],
        });
      }
      const ghRes = await fetch(`https://api.github.com/repos/${repo}/actions/runs?per_page=10`, {
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'ian-fintech-admin-api',
        },
      });
      const ghData = await ghRes.json().catch(() => ({}));
      if (!ghRes.ok) {
        return json(request, env, { ok: false, error: ghData.message || 'Gagal membaca GitHub Actions.' }, ghRes.status);
      }
      const runs = (ghData.workflow_runs || []).map((r) => ({
        id: r.id,
        name: r.name,
        status: r.status,
        conclusion: r.conclusion,
        head_branch: r.head_branch,
        created_at: r.created_at,
        html_url: r.html_url,
      }));
      return json(request, env, { ok: true, mode: 'connected', repo, branch, runs });
    }

    if (path === '/api/admin/deployment/trigger' && request.method === 'POST') {
      const repo = env.GITHUB_REPO || 'y4nnluweh-prog/website-ianfinance';
      const body = await request.json().catch(() => ({}));
      const ref = body.ref || env.GITHUB_BRANCH || 'main';
      const workflow = body.workflow || env.GITHUB_WORKFLOW || 'deploy.yml';
      if (!env.GITHUB_TOKEN) {
        return json(request, env, {
          ok: false,
          error: 'Secret GITHUB_TOKEN belum ditambahkan di Cloudflare Worker ian-fintech-admin-api.',
        }, 400);
      }
      const ghRes = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${encodeURIComponent(workflow)}/dispatches`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'ian-fintech-admin-api',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ref }),
      });
      if (!ghRes.ok) {
        const errText = await ghRes.text();
        return json(request, env, { ok: false, error: `GitHub API error (${ghRes.status}): ${errText}` }, ghRes.status);
      }
      await writeAuditLog(env, 'TRIGGER_DEPLOY', `github:${repo}/${workflow}`, { ref });
      return json(request, env, { ok: true, message: `Workflow ${workflow} berhasil di-trigger pada branch ${ref}.` });
    }

    return json(request, env, { ok: false, error: `Endpoint tidak ditemukan: ${request.method} ${path}` }, 404);
  },
};
