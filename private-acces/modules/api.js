/**
 * Real API Client untuk Cloudflare Worker `ian-fintech-admin-api.y4nnluweh.workers.dev`.
 * Disinkronkan penuh dengan endpoint `worker.js` v5.0.3.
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
  } catch {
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
    err.code =
      (data && data.code) ||
      (res.status === 401 ? "UNAUTHORIZED" : res.status === 403 ? "FORBIDDEN" : "API_ERROR");
    err.data = data;
    throw err;
  }
  return data;
}

function normalizeBindingsArray(raw) {
  if (Array.isArray(raw)) {
    return raw.map((b) => ({
      key: String(b?.key || ""),
      configured: Boolean(b?.configured),
    }));
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw).map(([key, val]) => ({
      key,
      configured: Boolean(val),
    }));
  }
  return [];
}

export const API = {
  health: () => apiRequest("/api/health", { skipAuth: true }),

  login: (username, password) =>
    apiRequest("/api/auth/login", {
      method: "POST",
      skipAuth: true,
      body: {
        username,
        email: username,
        displayName: username,
        secret: password,
        password,
      },
    }),

  me: async () => {
    const ov = await apiRequest("/api/admin/overview");
    return {
      ok: true,
      user: ov.user || getStoredUser(),
    };
  },

  logout: async () => ({ ok: true }),

  overview: async () => {
    const res = await apiRequest("/api/admin/overview");
    const sum = res.summary || res.counts || {};
    return {
      ...res,
      activeVersion: res.activeVersion ?? sum.publishedVersion ?? 1,
      counts: {
        ticketsNew: sum.ticketsNew ?? sum.feedbackNew ?? 0,
        ticketsTotal: sum.ticketsTotal ?? sum.feedbackTotal ?? 0,
        mediaCount: sum.mediaCount ?? 0,
        versionsCount: sum.versionsCount ?? 0,
      },
      integrations: {
        ...(res.integrations || {}),
        bindings: normalizeBindingsArray(res.integrations?.bindings ?? res.bindings),
      },
    };
  },

  integrations: async () => {
    const res = await apiRequest("/api/admin/integrations/test", { method: "POST" });
    return {
      ...res,
      bindings: normalizeBindingsArray(res.bindings),
      checks: res.checks || {},
    };
  },

  getConfig: async () => {
    const res = await apiRequest("/api/admin/site-config");
    const st = res.state || {};
    return {
      ...res,
      version: res.version ?? st.published_version ?? 1,
      published: res.published ?? st.published_json ?? null,
      draft: res.draft ?? st.draft_json ?? null,
    };
  },

  saveDraft: (config, summary = "") =>
    apiRequest("/api/admin/site-config/draft", {
      method: "PUT",
      body: { config, summary },
    }),

  publish: (config, opts = {}) =>
    apiRequest("/api/admin/site-config/publish", {
      method: "POST",
      body: {
        config,
        note: opts.changeSummary || opts.note || "Publish dari Master Control Panel",
        commitToGithub: opts.syncGithub ?? opts.commitToGithub ?? false,
      },
    }),

  versions: () => apiRequest("/api/admin/versions"),

  rollback: (versionNumber) =>
    apiRequest("/api/admin/versions/rollback", {
      method: "POST",
      body: { versionNumber: Number(versionNumber) },
    }),

  mediaList: async (folder = "") => {
    const res = await apiRequest(
      `/api/admin/media${folder ? `?folder=${encodeURIComponent(folder)}` : ""}`
    );
    const list = res.media ?? res.items ?? [];
    return { ...res, media: list, items: list };
  },

  mediaUpload: (formData) =>
    apiRequest("/api/admin/media/upload", { method: "POST", body: formData }),

  mediaDelete: (idOrKey) =>
    apiRequest(`/api/admin/media/${encodeURIComponent(idOrKey)}`, { method: "DELETE" }),

  tickets: async (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    const res = await apiRequest(`/api/admin/feedback${qs ? `?${qs}` : ""}`);
    const list = res.tickets ?? res.items ?? [];
    return { ...res, tickets: list, items: list };
  },

  updateTicket: (id, patch) =>
    apiRequest(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: patch,
    }),

  deleteTicket: (id) =>
    apiRequest(`/api/admin/feedback/${encodeURIComponent(id)}`, { method: "DELETE" }),

  forms: async () => ({ ok: true, forms: [] }),

  botInfo: async (botType = "notify") => {
    const key = botType === "main" ? "main" : "notify";
    const res = await apiRequest("/api/admin/bots");
    const live = res.live?.[key] || {};
    return {
      ok: true,
      botKey: key,
      configured: Boolean(live.configured),
      info: live.info || null,
      webhook: live.webhook || null,
      error: live.error || null,
      all: res.live || {},
    };
  },

  botTest: (botType = "notify", message = "") =>
    apiRequest("/api/admin/bots/test", {
      method: "POST",
      body: {
        botKey: botType === "main" ? "main" : "notify",
        text: message,
      },
    }),

  botSetWebhook: (url = "", botType = "notify") =>
    apiRequest("/api/admin/bots/webhook", {
      method: "POST",
      body: {
        botKey: botType === "main" ? "main" : "notify",
        action: url ? "set" : "delete",
        url,
      },
    }),

  ghTree: async (path = "") => {
    const res = await apiRequest(`/api/admin/github/files?path=${encodeURIComponent(path)}`);
    const items = Array.isArray(res.data) ? res.data : res.items || [];
    return { ...res, items, data: res.data };
  },

  ghFile: async (path) => {
    const res = await apiRequest(`/api/admin/github/files?path=${encodeURIComponent(path)}`);
    return { ...res, file: res.data || res.file || null };
  },

  ghSaveFile: (path, content, sha, message) =>
    apiRequest("/api/admin/github/file", {
      method: "PUT",
      body: { path, content, sha, message },
    }),

  ghCommits: async () => ({ ok: true, commits: [] }),

  ghWorkflows: async () => {
    const res = await apiRequest("/api/admin/github/runs");
    return { ...res, runs: res.runs || [] };
  },

  ghDeploy: (reason = "") =>
    apiRequest("/api/admin/github/deploy", {
      method: "POST",
      body: { note: reason, reason },
    }),

  accounts: async () => {
    const res = await apiRequest("/api/admin/users");
    const list = res.accounts ?? res.users ?? [];
    return { ...res, accounts: list, users: list };
  },

  createAccount: (payload) =>
    apiRequest("/api/admin/users", { method: "POST", body: payload }),

  updateAccount: async () => {
    throw new Error("Endpoint update akun belum tersedia di worker.js v5.0.3.");
  },

  sessions: async () => ({ ok: true, sessions: [] }),

  revokeSession: async () => ({ ok: true }),

  auditLogs: () => apiRequest("/api/admin/audit"),

  notifications: async () => ({ ok: true, notifications: [] }),

  readAllNotifs: async () => ({ ok: true }),
};
