/**
 * IAN Fintech Admin Control Panel — Backend API Worker
 * Terpisah dari worker notifikasi existing (ian-fintech-notify.y4nnluweh.workers.dev)
 * agar alur Kotak Saran & webhook Telegram tetap 100% aman.
 *
 * Required Secrets (Cloudflare Dashboard):
 * - SUPABASE_URL
 * - SUPABASE_ANON_KEY
 * - SUPABASE_SERVICE_ROLE_KEY
 * - ALLOWED_ORIGINS (default: https://y4nnluweh-prog.github.io)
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

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/api/admin/health') {
      return json(request, env, {
        ok: true,
        service: 'ian-fintech-admin-api',
        supabaseConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY),
        timestamp: new Date().toISOString(),
      });
    }

    // Login via Supabase Auth REST API (tidak ada password hardcoded)
    if (request.method === 'POST' && url.pathname === '/api/admin/auth/login') {
      if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
        return json(request, env, { ok: false, error: 'SUPABASE_URL / SUPABASE_ANON_KEY belum dikonfigurasi.' }, 503);
      }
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
        return json(request, env, { ok: false, error: authData.error_description || 'Kredensial tidak valid.' }, 401);
      }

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

    return json(request, env, { ok: false, error: 'Endpoint admin belum diimplementasikan atau membutuhkan autentikasi.' }, 404);
  },
};
