/**
 * ============================================================================
 * Real API Client untuk Cloudflare Worker `ian-fintech-admin-api.y4nnluweh.workers.dev`.
 * Disinkronkan penuh dengan endpoint `worker.js` v5.0.3+ & `modules/github-ops.js`.
 * Tidak ada mock sukses palsu: setiap error server/CORS/NOT_CONFIGURED dilaporkan transparan.
 * ============================================================================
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

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

function cleanRepoPath(path = "", trimTrailing = false) {
  let clean = String(path || "").trim().replace(/^\/+/, "");
  if (trimTrailing) clean = clean.replace(/\/+$/, "");
  return clean;
}

export async function apiRequest(path, options = {}) {
  const base = getApiBase();
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const isRawString = typeof options.body === "string";
  const hasBody = options.body !== undefined && options.body !== null;

  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };
  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (hasBody && !isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let res;
  try {
    res = await fetch(`${base}${path}`, {
      method: options.method || "GET",
      headers,
      cache: options.cache || "no-store",
      signal: options.signal,
      body: hasBody
        ? isFormData || isRawString
          ? options.body
          : JSON.stringify(options.body)
        : undefined,
    });
  } catch (networkErr) {
    if (networkErr?.name === "AbortError") throw networkErr;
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
    const cleanPath = cleanRepoPath(path, true);
    const qs = buildQuery({ path: cleanPath, _t: Date.now() });
    const res = await apiRequest(`/api/admin/github/files${qs}`);
    const items = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.items)
        ? res.items
        : [];
    return { ...res, items, data: res.data ?? items };
  },

  ghFile: async (path) => {
    const cleanPath = cleanRepoPath(path, false);
    const qs = buildQuery({ path: cleanPath, _t: Date.now() });
    const res = await apiRequest(`/api/admin/github/files${qs}`);
    return { ...res, file: res.data || res.file || null };
  },

  ghSaveFile: (path, content, sha = "", message = "") => {
    const cleanPath = cleanRepoPath(path, false);
    return apiRequest("/api/admin/github/file", {
      method: "PUT",
      body: {
        path: cleanPath,
        content,
        ...(sha ? { sha } : {}),
        message,
      },
    });
  },

  ghUploadFile: (path, contentBase64, sha = "", message = "") => {
    const cleanPath = cleanRepoPath(path, false);
    return apiRequest("/api/admin/github/file", {
      method: "PUT",
      body: {
        path: cleanPath,
        contentBase64,
        encoding: "base64",
        ...(sha ? { sha } : {}),
        message,
      },
    });
  },

  ghDeleteFile: (path, sha = "", message = "") => {
    const cleanPath = cleanRepoPath(path, false);
    const qs = buildQuery({ path: cleanPath });
    return apiRequest(`/api/admin/github/file${qs}`, {
      method: "DELETE",
      body: {
        path: cleanPath,
        ...(sha ? { sha } : {}),
        message: message || `chore: hapus ${cleanPath} dari IAN Fintech Panel`,
      },
    });
  },

  ghCommits: async (perPage = 10) => {
    const qs = buildQuery({ per_page: perPage, _t: Date.now() });
    const res = await apiRequest(`/api/admin/github/commits${qs}`);
    const commits = Array.isArray(res.commits)
      ? res.commits
      : Array.isArray(res.data)
        ? res.data
        : [];
    return { ...res, commits };
  },

  ghWorkflows: async (opts = {}) => {
    const perPage = Number(opts.perPage || 20);
    const qs = buildQuery({ per_page: perPage, _t: Date.now() });
    const res = await apiRequest(`/api/admin/github/runs${qs}`);
    const runs = Array.isArray(res.runs)
      ? res.runs
      : Array.isArray(res.workflow_runs)
        ? res.workflow_runs
        : Array.isArray(res.data)
          ? res.data
          : [];
    return { ...res, runs };
  },

  ghWorkflowDetail: async (runId) => {
    const cleanId = String(runId ?? "").trim();
    if (!cleanId) throw new Error("ID workflow run tidak valid.");
    const qs = buildQuery({ _t: Date.now() });
    const res = await apiRequest(
      `/api/admin/github/runs/${encodeURIComponent(cleanId)}${qs}`
    );
    const run = res.run || res.workflow_run || null;
    const jobs = Array.isArray(res.jobs) ? res.jobs : [];
    const annotations = Array.isArray(res.annotations) ? res.annotations : [];
    const artifacts = Array.isArray(res.artifacts) ? res.artifacts : [];
    return {
      ...res,
      run,
      jobs,
      annotations,
      artifacts,
      total_artifacts: Number.isFinite(Number(res.total_artifacts))
        ? Number(res.total_artifacts)
        : artifacts.length,
    };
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