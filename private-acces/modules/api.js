/**
 * Real API Client untuk Cloudflare Worker `ian-fintech-admin-api.y4nnluweh.workers.dev`.
 * Tidak ada mock sukses palsu: setiap error server/CORS/NOT_CONFIGURED dilaporkan transparan.
 */
import { DEFAULT_API_BASE, STORAGE_KEYS } from "./core.js";

export function getApiBase() {
  const saved = localStorage.getItem(STORAGE_KEYS.API_BASE);
  return (saved || DEFAULT_API_BASE).trim().replace(/\/+$/, "");
}

export function setApiBase(url) {
  const clean = String(url || DEFAULT_API_BASE).trim().replace(/\/+$/, "");
  localStorage.setItem(STORAGE_KEYS.API_BASE, clean);
  return clean;
}

export function getToken() {
  return localStorage.getItem(STORAGE_KEYS.TOKEN) || "";
}

export function setSession(token, user) {
  if (token) localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  if (user) localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
}

export async function apiRequest(path, options = {}) {
  const base = getApiBase();
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };
  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let res;
  try {
    res = await fetch(`${base}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body
        ? isFormData
          ? options.body
          : JSON.stringify(options.body)
        : undefined,
    });
  } catch (networkErr) {
    const err = new Error(
      `Nggak bisa nyambung ke Worker (${base}). Cek koneksi internet, URL Worker, atau CORS allowed_origins.`
    );
    err.code = "NETWORK_ERROR";
    err.status = 0;
    throw err;
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { ok: false, error: text.slice(0, 200) };
  }

  if (!res.ok || (data && data.ok === false)) {
    const err = new Error((data && data.error) || `Server balas status ${res.status}`);
    err.status = res.status;
    err.code = (data && data.code) || (res.status === 401 ? "UNAUTHORIZED" : res.status === 403 ? "FORBIDDEN" : "API_ERROR");
    err.data = data;
    throw err;
  }
  return data;
}

export const API = {
  health: () => apiRequest("/api/health", { skipAuth: true }),
  login: (username, password) =>
    apiRequest("/api/auth/login", { method: "POST", skipAuth: true, body: { username, password } }),
  me: () => apiRequest("/api/auth/me"),
  logout: () => apiRequest("/api/auth/logout", { method: "POST" }),
  overview: () => apiRequest("/api/admin/overview"),
  integrations: () => apiRequest("/api/admin/integrations"),
  getConfig: () => apiRequest("/api/admin/site-config"),
  saveDraft: (config, summary = "") =>
    apiRequest("/api/admin/site-config/draft", { method: "PUT", body: { config, summary } }),
  publish: (config, opts = {}) =>
    apiRequest("/api/admin/site-config/publish", { method: "POST", body: { config, ...opts } }),
  versions: () => apiRequest("/api/admin/versions"),
  rollback: (versionId) =>
    apiRequest(`/api/admin/versions/${encodeURIComponent(versionId)}/rollback`, { method: "POST" }),
  mediaList: (folder = "") =>
    apiRequest(`/api/admin/media${folder ? `?folder=${encodeURIComponent(folder)}` : ""}`),
  mediaUpload: (formData) =>
    apiRequest("/api/admin/media/upload", { method: "POST", body: formData }),
  mediaDelete: (idOrKey) =>
    apiRequest(`/api/admin/media/${encodeURIComponent(idOrKey)}`, { method: "DELETE" }),
  tickets: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/api/admin/tickets${qs ? `?${qs}` : ""}`);
  },
  updateTicket: (id, patch) =>
    apiRequest(`/api/admin/tickets/${encodeURIComponent(id)}`, { method: "PATCH", body: patch }),
  deleteTicket: (id) =>
    apiRequest(`/api/admin/tickets/${encodeURIComponent(id)}`, { method: "DELETE" }),
  forms: () => apiRequest("/api/admin/forms"),
  botInfo: (botType = "notify") => apiRequest(`/api/admin/bots/${botType}`),
  botTest: (botType = "notify", message = "") =>
    apiRequest(`/api/admin/bots/${botType}/test`, { method: "POST", body: { message } }),
  botSetWebhook: () => apiRequest("/api/admin/bots/notify/set-webhook", { method: "POST" }),
  ghTree: (path = "") => apiRequest(`/api/admin/github/tree?path=${encodeURIComponent(path)}`),
  ghFile: (path) => apiRequest(`/api/admin/github/file?path=${encodeURIComponent(path)}`),
  ghSaveFile: (path, content, sha, message) =>
    apiRequest("/api/admin/github/file", { method: "PUT", body: { path, content, sha, message } }),
  ghCommits: () => apiRequest("/api/admin/github/commits"),
  ghWorkflows: () => apiRequest("/api/admin/github/workflows"),
  ghDeploy: (reason = "") =>
    apiRequest("/api/admin/github/deploy", { method: "POST", body: { reason } }),
  accounts: () => apiRequest("/api/admin/accounts"),
  createAccount: (payload) => apiRequest("/api/admin/accounts", { method: "POST", body: payload }),
  updateAccount: (id, patch) =>
    apiRequest(`/api/admin/accounts/${encodeURIComponent(id)}`, { method: "PATCH", body: patch }),
  sessions: () => apiRequest("/api/admin/sessions"),
  revokeSession: (id) =>
    apiRequest(`/api/admin/sessions/${encodeURIComponent(id)}/revoke`, { method: "POST" }),
  auditLogs: () => apiRequest("/api/admin/audit-logs"),
  notifications: () => apiRequest("/api/admin/notifications"),
  readAllNotifs: () => apiRequest("/api/admin/notifications/read-all", { method: "POST" }),
};
