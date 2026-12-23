export async function apiRequest(session, path, options = {}) {
  const baseUrl = String(session?.apiUrl || '').replace(/\/+$/, '');
  const url = `${baseUrl}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers, cache: 'no-store' });
  const raw = await res.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { data = { error: raw.slice(0, 240) }; }
  if (!res.ok) {
    let message = data.error || `HTTP ${res.status}`;
    if (res.status === 404 && path.startsWith('/api/admin/media')) {
      message = 'Endpoint upload media tidak ditemukan pada Worker aktif. Deploy ulang backend/worker/admin-api-worker.js versi 3.5.0 ke Worker ian-fintech-admin-api, lalu coba lagi.';
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function checkEndpointHealth(healthUrl) {
  const start = performance.now();
  const res = await fetch(healthUrl, { method: 'GET', cache: 'no-store' });
  const ms = Math.round(performance.now() - start);
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && data.ok !== false, status: res.status, latencyMs: ms, data };
}
