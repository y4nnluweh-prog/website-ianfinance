export async function apiRequest(session, path, options = {}) {
  const baseUrl = String(session?.apiUrl || '').replace(/\/+$/, '');
  const url = `${baseUrl}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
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
