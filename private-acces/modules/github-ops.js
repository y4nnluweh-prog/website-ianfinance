/**
 * ============================================================================
 * GitHub Repo File Manager, Commit Log, Actions Workflow Real-Time Monitor,
 * Workflow Summary Sheet, Pusat Integrasi 9 Binding Cloudflare, & Team/RBAC.
 * ============================================================================
 */
import { esc, timeAgo, toast, hasRole, RBAC_MATRIX } from "./core.js";
import { API, apiRequest, getApiBase, setApiBase } from "./api.js";

const REPO_SLUG = "y4nnluweh-prog/website-ianfinance";
const GH_OPS_STYLE_ID = "ian-gh-ops-styles";
const GH_OVERLAY_ID = "gh-run-detail-overlay";
const ACTIVE_RUN_STATUSES = new Set([
  "queued",
  "in_progress",
  "waiting",
  "requested",
  "pending",
]);
const POLL_INTERVAL_MS = 4000;
const EXPECT_RUN_WINDOW_MS = 90000;

const GH_SVG = {
  folder: `<svg class="gh-item-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.9a2 2 0 0 1 1.4.58L12.2 6H18.5A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-11Z" fill="#fcd34d" stroke="#eab308" stroke-width="1"/><path d="M3 9h18v8.5A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5V9Z" fill="#fde047"/></svg>`,
  file: `<svg class="gh-item-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6V3Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 3v4h4" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.2" stroke-linejoin="round"/><line x1="9" y1="11" x2="15" y2="11" stroke="#60a5fa" stroke-width="1.6" stroke-linecap="round"/><line x1="9" y1="14.5" x2="15" y2="14.5" stroke="#93c5fd" stroke-width="1.6" stroke-linecap="round"/><line x1="9" y1="18" x2="13" y2="18" stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  refresh: `<svg class="gh-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`,
  back: `<svg class="gh-ico-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/><path d="M9 12h11"/></svg>`,
  chevron: `<svg class="gh-ico-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`,
  dots: `<svg class="gh-ico-sm" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
  commit: `<svg class="gh-ico-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><line x1="2" y1="12" x2="8.5" y2="12"/><line x1="15.5" y1="12" x2="22" y2="12"/></svg>`,
  warn: `<svg class="gh-ann-ico" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  errAnn: `<svg class="gh-ann-ico" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  infoAnn: `<svg class="gh-ann-ico" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  cube: `<svg class="gh-ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/></svg>`,
  copy: `<svg class="gh-ico-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  download: `<svg class="gh-ico-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>`,
  external: `<svg class="gh-ico-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
};

// State UI internal modul agar tidak bentrok dengan timer saat polling realtime
let ghPollTimer = null;
let ghPollInFlight = false;
let ghActiveContainer = null;
let ghActiveState = null;
let ghActiveCtx = null;
let ghGlobalHooksBound = false;
let ghDetailMenuOpen = false;
const ghExpandedJobIds = new Set();
const ghExpandedAnnKeys = new Set();

function ensureGithubOpsStyles() {
  if (document.getElementById(GH_OPS_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = GH_OPS_STYLE_ID;
  style.textContent = `
    .gh-ico-xs { width: 14px; height: 14px; display: block; flex-shrink: 0; }
    .gh-ico-sm { width: 16px; height: 16px; display: block; flex-shrink: 0; }
    .gh-ico-md { width: 19px; height: 19px; display: block; flex-shrink: 0; }
    .gh-item-ico { width: 20px; height: 20px; display: block; flex-shrink: 0; }
    .gh-ann-ico { width: 18px; height: 18px; display: block; flex-shrink: 0; margin-top: 1px; }

    .gh-icon-btn {
      width: 38px;
      height: 38px;
      flex: 0 0 38px;
      border-radius: 12px;
      border: 1px solid rgba(20, 33, 61, 0.14);
      background: rgba(255, 255, 255, 0.88);
      color: #162033;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
      transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
    }
    .gh-icon-btn:hover { background: #ffffff; border-color: rgba(20, 33, 61, 0.28); }
    .gh-icon-btn:active { transform: scale(0.94); }
    .gh-icon-btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .gh-icon-btn.is-spinning svg,
    .gh-spin-svg { animation: ghSpin 0.85s linear infinite; }

    @keyframes ghSpin { to { transform: rotate(360deg); } }
    @keyframes ghPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.45; transform: scale(0.86); }
    }

    /* File Repository Card (gaya gambar ke-2) */
    .gh-repo-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      margin-top: 6px;
    }
    .gh-repo-path {
      flex: 1 1 auto;
      min-width: 0;
      font-size: 13px;
      line-height: 1.45;
      color: #64748b;
      word-break: break-word;
    }
    .gh-repo-crumb {
      background: none;
      border: none;
      padding: 0;
      color: #475569;
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .gh-repo-crumb:hover { color: #162033; text-decoration: underline; }
    .gh-repo-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .gh-up-btn {
      height: 38px;
      padding: 0 14px;
      border-radius: 12px;
      border: 1.6px solid #162033;
      background: #ffffff;
      color: #162033;
      font-size: 13px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      cursor: pointer;
      white-space: nowrap;
      transition: transform 0.14s ease, background 0.14s ease;
    }
    .gh-up-btn:hover:not(:disabled) { background: #f8fafc; }
    .gh-up-btn:active:not(:disabled) { transform: scale(0.96); }
    .gh-up-btn:disabled { opacity: 0.42; border-color: rgba(22, 32, 51, 0.25); cursor: not-allowed; }

    .gh-repo-list {
      margin-top: 16px;
      max-height: 455px;
      overflow-y: auto;
      padding-right: 4px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      scrollbar-width: thin;
      scrollbar-color: rgba(100, 116, 139, 0.45) transparent;
    }
    .gh-repo-list::-webkit-scrollbar { width: 5px; }
    .gh-repo-list::-webkit-scrollbar-thumb {
      background: rgba(100, 116, 139, 0.45);
      border-radius: 999px;
    }

    .gh-repo-row {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 13px;
      border-radius: 13px;
      border: 1px solid rgba(15, 23, 42, 0.1);
      background: rgba(255, 255, 255, 0.94);
      color: #162033;
      text-align: left;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
    }
    .gh-repo-row:hover {
      background: #f8fafc;
      border-color: rgba(22, 32, 51, 0.22);
    }
    .gh-repo-row:active { transform: scale(0.99); }
    .gh-repo-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .gh-repo-name {
      font-size: 13.5px;
      font-weight: 600;
      color: #162033;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-repo-meta {
      flex: 0 0 auto;
      font-size: 12.5px;
      font-weight: 500;
      color: #64748b;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* Riwayat Workflow Header + List (gaya gambar ke-3 dengan jarak lega) */
    .gh-wf-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }
    .gh-wf-title-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex-wrap: wrap;
    }
    .gh-wf-title-wrap .card-title {
      margin: 0;
      line-height: 1.25;
    }
    .gh-live-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 999px;
      background: #fef3c7;
      border: 1px solid #f59e0b;
      color: #92400e;
      font-size: 10.5px;
      font-weight: 700;
      white-space: nowrap;
    }
    .gh-live-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #d97706;
      animation: ghPulse 1.2s ease-in-out infinite;
    }

    .gh-wf-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .gh-wf-row {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 14px;
      border: 1px solid rgba(15, 23, 42, 0.1);
      background: rgba(255, 255, 255, 0.94);
      text-align: left;
      cursor: pointer;
      color: #162033;
      transition: transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .gh-wf-row:hover {
      border-color: rgba(22, 32, 51, 0.24);
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
    }
    .gh-wf-row:active { transform: scale(0.99); }
    .gh-wf-left {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .gh-wf-text { min-width: 0; flex: 1 1 auto; }
    .gh-wf-name {
      display: block;
      font-size: 13px;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.3;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-wf-sub {
      margin-top: 3px;
      font-size: 12px;
      color: #64748b;
      line-height: 1.3;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-wf-right {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .gh-wf-chev { color: #94a3b8; display: inline-flex; }

    .gh-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .gh-pill-success { background: #dcfce7; color: #166534; border-color: #22c55e; }
    .gh-pill-failure { background: #fee2e2; color: #991b1b; border-color: #ef4444; }
    .gh-pill-running { background: #fef3c7; color: #92400e; border-color: #f59e0b; }
    .gh-pill-queued { background: #e0f2fe; color: #075985; border-color: #38bdf8; }
    .gh-pill-neutral { background: #f1f5f9; color: #475569; border-color: #cbd5e1; }

    .gh-st-ico { width: 18px; height: 18px; flex-shrink: 0; display: block; }
    .gh-st-ico.lg { width: 22px; height: 22px; }

    /* Modal Detail Workflow (gaya GitHub Actions gambar terakhir) */
    body.gh-modal-open { overflow: hidden; }
    .gh-detail-overlay {
      position: fixed;
      inset: 0;
      z-index: 1200;
      background: rgba(15, 23, 42, 0.45);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      justify-content: center;
      align-items: flex-end;
      padding: 12px 0 0;
    }
    @media (min-width: 720px) {
      .gh-detail-overlay {
        align-items: center;
        padding: 20px;
      }
    }
    .gh-detail-sheet {
      width: 100%;
      max-width: 680px;
      max-height: 94vh;
      max-height: 94dvh;
      background: #ffffff;
      color: #1f2328;
      border-radius: 22px 22px 0 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.3);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    @media (min-width: 720px) {
      .gh-detail-sheet {
        border-radius: 18px;
        max-height: 88vh;
      }
    }
    .gh-detail-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 14px;
      border-bottom: 1px solid #d0d7de;
      background: #ffffff;
      flex-shrink: 0;
    }
    .gh-detail-top-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .gh-detail-wf-label {
      font-size: 13.5px;
      font-weight: 600;
      color: #57606a;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-detail-top-right {
      position: relative;
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .gh-ghost-icon {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: #24292f;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }
    .gh-ghost-icon:hover { background: #f3f4f6; }
    .gh-ghost-icon.bordered { border-color: #d0d7de; }
    .gh-ghost-icon.is-spinning svg { animation: ghSpin 0.85s linear infinite; }

    .gh-detail-menu {
      position: absolute;
      top: 40px;
      right: 0;
      min-width: 196px;
      background: #ffffff;
      border: 1px solid #d0d7de;
      border-radius: 12px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
      padding: 6px;
      z-index: 10;
    }
    .gh-detail-menu button,
    .gh-detail-menu a {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 10px;
      border-radius: 8px;
      border: none;
      background: none;
      color: #1f2328;
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
      text-align: left;
      cursor: pointer;
    }
    .gh-detail-menu button:hover,
    .gh-detail-menu a:hover { background: #f3f4f6; }

    .gh-detail-scroll {
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      flex: 1 1 auto;
      padding-bottom: max(22px, env(safe-area-inset-bottom));
      background: #f6f8fa;
    }
    .gh-d-section {
      background: #ffffff;
      padding: 16px;
      border-bottom: 1px solid #d8dee4;
    }
    .gh-d-section.canvas {
      background: #f6f8fa;
    }
    .gh-d-headline {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .gh-d-headline h2 {
      margin: 0;
      font-size: 19px;
      font-weight: 700;
      line-height: 1.3;
      color: #1f2328;
      word-break: break-word;
    }
    .gh-d-run-num {
      font-weight: 400;
      color: #656d76;
    }
    .gh-d-summary-lbl {
      margin-top: 10px;
      font-size: 14px;
      font-weight: 600;
      color: #1f2328;
    }
    .gh-d-triggered {
      font-size: 13px;
      color: #656d76;
      margin-bottom: 8px;
    }
    .gh-d-actor-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 13.5px;
      color: #1f2328;
      line-height: 1.5;
    }
    .gh-d-avatar {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid #d0d7de;
      background: #e2e8f0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 700;
      color: #334155;
      flex-shrink: 0;
    }
    .gh-d-sha {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #1f2328;
      text-decoration: underline;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12.5px;
    }
    .gh-d-branch {
      display: inline-block;
      padding: 1px 7px;
      border-radius: 6px;
      background: #ddf4ff;
      color: #0969da;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      font-weight: 500;
    }
    .gh-d-metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid #eaeef2;
    }
    .gh-d-metric-lbl {
      font-size: 12px;
      color: #656d76;
      margin-bottom: 4px;
    }
    .gh-d-metric-val {
      font-size: 15px;
      font-weight: 700;
      color: #1f2328;
      font-variant-numeric: tabular-nums;
    }
    .gh-d-metric-val.underline { text-decoration: underline; text-underline-offset: 2px; }

    .gh-d-wf-file {
      margin: 0;
      font-size: 14.5px;
      font-weight: 700;
      color: #1f2328;
    }
    .gh-d-wf-event {
      margin-top: 2px;
      font-size: 12.5px;
      color: #656d76;
    }
    .gh-d-jobs-grid {
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .gh-job-card {
      background: #ffffff;
      border: 1px solid #d0d7de;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 2px rgba(31, 35, 40, 0.04);
    }
    .gh-job-head {
      width: 100%;
      padding: 12px 14px;
      border: none;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      cursor: pointer;
      text-align: left;
    }
    .gh-job-head:hover { background: #f6f8fa; }
    .gh-job-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .gh-job-name {
      font-size: 14px;
      font-weight: 600;
      color: #1f2328;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-job-dur {
      font-size: 12.5px;
      color: #656d76;
      font-variant-numeric: tabular-nums;
      flex-shrink: 0;
    }
    .gh-job-url {
      display: block;
      padding: 0 14px 12px;
      font-size: 12.5px;
      color: #0969da;
      text-decoration: none;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-job-url:hover { text-decoration: underline; }
    .gh-job-steps {
      border-top: 1px solid #eaeef2;
      background: #fafbfc;
      padding: 6px 12px 8px;
    }
    .gh-step-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 5px 2px;
      font-size: 12.5px;
      color: #24292f;
    }
    .gh-step-left {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .gh-step-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .gh-d-sec-title {
      margin: 0;
      font-size: 16px;
      font-weight: 700;
      color: #1f2328;
    }
    .gh-d-sec-sub {
      margin-top: 2px;
      font-size: 12.5px;
      color: #656d76;
    }
    .gh-ann-list {
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .gh-ann-item {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid #eaeef2;
      background: #ffffff;
    }
    .gh-ann-body { min-width: 0; flex: 1 1 auto; }
    .gh-ann-job { font-size: 13px; font-weight: 600; color: #1f2328; }
    .gh-ann-msg {
      margin-top: 2px;
      font-size: 12.5px;
      line-height: 1.45;
      color: #57606a;
      word-break: break-word;
    }
    .gh-ann-msg.clamped {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .gh-link-btn {
      margin-top: 4px;
      padding: 0;
      border: none;
      background: none;
      color: #0969da;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .gh-link-btn:hover { text-decoration: underline; }

    .gh-art-table-head {
      margin-top: 14px;
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) 68px minmax(0, 1fr);
      gap: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid #d8dee4;
      font-size: 12.5px;
      font-weight: 600;
      color: #1f2328;
    }
    .gh-art-row {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) 68px minmax(0, 1fr);
      gap: 8px;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #eaeef2;
      font-size: 12.5px;
    }
    .gh-art-row:last-child { border-bottom: none; }
    .gh-art-name {
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      font-weight: 600;
      color: #1f2328;
    }
    .gh-art-name span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-art-digest {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 0;
    }
    .gh-art-digest code {
      font-size: 11.5px;
      color: #57606a;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .gh-art-btns {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }
    .gh-art-act {
      width: 26px;
      height: 26px;
      border-radius: 6px;
      border: none;
      background: transparent;
      color: #0969da;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      text-decoration: none;
    }
    .gh-art-act:hover { background: #ddf4ff; }
    .gh-d-note {
      font-size: 12.5px;
      color: #57606a;
      line-height: 1.45;
      padding: 10px 12px;
      border-radius: 8px;
      background: #f6f8fa;
      border: 1px dashed #cbd5e1;
      margin-top: 10px;
    }
    .gh-d-btn-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 10px;
      padding: 7px 12px;
      border-radius: 8px;
      border: 1px solid #d0d7de;
      background: #ffffff;
      color: #0969da;
      font-size: 12.5px;
      font-weight: 600;
      text-decoration: none;
    }
    .gh-d-btn-link:hover { background: #f3f4f6; }

    @media (prefers-reduced-motion: reduce) {
      .gh-icon-btn.is-spinning svg,
      .gh-ghost-icon.is-spinning svg,
      .gh-spin-svg,
      .gh-live-dot {
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

function bytesToBase64(bytes) {
  const chunkSize = 0x2000;
  let bin = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(bin);
}

function decodeBase64Utf8(b64) {
  const clean = String(b64 || "").replace(/\s+/g, "");
  if (!clean) return "";
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function normalizeGhFile(raw, fallbackPath = "") {
  const obj = raw?.file || raw?.data || raw || {};
  const path = String(obj.path || fallbackPath || "").replace(/^\/+/, "");
  let content = "";
  if (typeof obj.content === "string") {
    content = obj.encoding === "base64" ? decodeBase64Utf8(obj.content) : obj.content;
  }
  return {
    path,
    name: obj.name || path.split("/").pop() || "",
    sha: obj.sha || "",
    size: Number(obj.size || 0),
    content,
  };
}

function joinRepoPath(baseDir, name) {
  const cleanDir = String(baseDir || "").trim().replace(/^\/+|\/+$/g, "");
  const cleanName = String(name || "").trim().replace(/^\/+|\/+$/g, "");
  return cleanDir ? `${cleanDir}/${cleanName}` : cleanName;
}

function formatBytes(size) {
  if (size === null || size === undefined || size === "") return "File";
  const n = Number(size);
  if (!Number.isFinite(n) || n < 0) return "File";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  const sec = Math.max(0, Math.round(ms / 1000));
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s ? `${m}m ${s}s` : `${m}m`;
  }
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${h}h ${m}m`;
}

function safeHttpUrl(url) {
  const s = String(url || "").trim();
  if (!s) return "";
  try {
    const parsed = new URL(s);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
  } catch {}
  return "";
}

function sortRepoItems(items) {
  return [...items].sort((a, b) => {
    const aDir = a?.type === "dir" ? 0 : 1;
    const bDir = b?.type === "dir" ? 0 : 1;
    if (aDir !== bDir) return aDir - bDir;
    return String(a?.name || "").localeCompare(String(b?.name || ""), "id", { sensitivity: "base" });
  });
}

function isRunActive(run) {
  if (!run) return false;
  const st = String(run.status || "").toLowerCase();
  return ACTIVE_RUN_STATUSES.has(st) || (st !== "completed" && !run.conclusion);
}

function hasActiveRuns(runs) {
  return Array.isArray(runs) && runs.some(isRunActive);
}

function getRunStatusMeta(status, conclusion) {
  const st = String(status || "").toLowerCase();
  const conc = String(conclusion || "").toLowerCase();

  if (conc === "success") {
    return { label: "Success", badge: "success", pillClass: "gh-pill-success", icon: "success", active: false };
  }
  if (conc === "failure") {
    return { label: "Failed", badge: "failure", pillClass: "gh-pill-failure", icon: "failure", active: false };
  }
  if (conc === "timed_out") {
    return { label: "Timed out", badge: "timed_out", pillClass: "gh-pill-failure", icon: "failure", active: false };
  }
  if (conc === "cancelled") {
    return { label: "Cancelled", badge: "cancelled", pillClass: "gh-pill-neutral", icon: "cancelled", active: false };
  }
  if (conc === "skipped") {
    return { label: "Skipped", badge: "skipped", pillClass: "gh-pill-neutral", icon: "cancelled", active: false };
  }
  if (conc === "action_required") {
    return { label: "Action req.", badge: "action_required", pillClass: "gh-pill-running", icon: "warn", active: false };
  }
  if (st === "in_progress") {
    return { label: "In Progress", badge: "in_progress", pillClass: "gh-pill-running", icon: "running", active: true };
  }
  if (st === "queued" || st === "waiting" || st === "requested" || st === "pending") {
    return { label: "Queued", badge: st, pillClass: "gh-pill-queued", icon: "queued", active: true };
  }
  return {
    label: conc || st || "Unknown",
    badge: conc || st || "unknown",
    pillClass: "gh-pill-neutral",
    icon: "queued",
    active: false,
  };
}

function statusIconSvg(kind, large = false) {
  const cls = `gh-st-ico${large ? " lg" : ""}`;
  if (kind === "success") {
    return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#1a7f37"/><path d="m7.7 12.2 2.9 2.9 5.7-6" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (kind === "failure") {
    return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#cf222e"/><path d="m8.8 8.8 6.4 6.4M15.2 8.8l-6.4 6.4" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round"/></svg>`;
  }
  if (kind === "running") {
    return `<svg class="${cls} gh-spin-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#fde68a" stroke-width="3"/><path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke="#d97706" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  if (kind === "queued") {
    return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/><path d="M12 7v5l3.2 2" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (kind === "warn") {
    return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#d97706"/><line x1="12" y1="7" x2="12" y2="13" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="16.8" r="1.2" fill="#fff"/></svg>`;
  }
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#f1f5f9" stroke="#64748b" stroke-width="1.8"/><line x1="8" y1="12" x2="16" y2="12" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/></svg>`;
}

function extractWorkflowFilename(run) {
  const path = String(run?.path || "");
  if (path) return path.split("/").pop() || path;
  return run?.name || "workflow.yml";
}

function getEventVerb(event) {
  const e = String(event || "").toLowerCase();
  if (e === "push") return "pushed";
  if (e === "workflow_dispatch") return "manually triggered";
  if (e === "pull_request") return "opened PR";
  if (e === "schedule") return "scheduled";
  return `triggered (${e || "manual"})`;
}

function calcTimestampDurationMs(startStr, endStr, active = false) {
  if (!startStr) return NaN;
  const start = Date.parse(startStr);
  if (!Number.isFinite(start)) return NaN;
  const end = active || !endStr ? Date.now() : Date.parse(endStr);
  if (!Number.isFinite(end)) return NaN;
  return Math.max(0, end - start);
}

function normalizeRunDetail(raw, fallbackRun, commits = []) {
  const runObj = raw?.run || raw?.workflow_run || fallbackRun || {};
  const mergedRun = { ...(fallbackRun || {}), ...runObj };
  const headSha = mergedRun.head_sha || "";
  const matchedCommit = commits.find((c) => c?.sha && headSha && c.sha.startsWith(headSha.slice(0, 7)));

  const rawJobs = Array.isArray(raw?.jobs)
    ? raw.jobs
    : Array.isArray(raw?.data?.jobs)
      ? raw.data.jobs
      : [];

  const jobs = rawJobs.map((j) => {
    const jActive = isRunActive(j);
    const durMs = calcTimestampDurationMs(j.started_at, j.completed_at, jActive);
    const steps = Array.isArray(j.steps)
      ? j.steps.map((s) => ({
          name: s.name || "-",
          status: s.status || "",
          conclusion: s.conclusion || "",
          durationMs: calcTimestampDurationMs(s.started_at, s.completed_at, isRunActive(s)),
        }))
      : [];
    return {
      id: j.id || j.name,
      name: j.name || "job",
      status: j.status || "",
      conclusion: j.conclusion || "",
      htmlUrl: safeHttpUrl(j.html_url || ""),
      deploymentUrl: safeHttpUrl(j.environment_url || j.page_url || j.deployment_url || ""),
      durationMs: durMs,
      steps,
      annotations: Array.isArray(j.annotations) ? j.annotations : [],
    };
  });

  const rawAnn = Array.isArray(raw?.annotations)
    ? raw.annotations
    : Array.isArray(raw?.data?.annotations)
      ? raw.data.annotations
      : [];
  const annSeen = new Set();
  const annotations = [];
  const pushAnn = (a, jobFallback = "") => {
    const msg = String(a?.message || "").trim();
    if (!msg) return;
    const jobName = String(a?.job_name || a?.job || jobFallback || mergedRun.name || "workflow");
    const level = String(a?.annotation_level || a?.level || "notice").toLowerCase();
    const key = `${jobName}|${level}|${msg}`;
    if (annSeen.has(key)) return;
    annSeen.add(key);
    annotations.push({ key, jobName, level, message: msg, path: a?.path || "", line: a?.start_line || "" });
  };
  rawAnn.forEach((a) => pushAnn(a));
  jobs.forEach((j) => j.annotations.forEach((a) => pushAnn(a, j.name)));

  const rawArts = Array.isArray(raw?.artifacts)
    ? raw.artifacts
    : Array.isArray(raw?.data?.artifacts)
      ? raw.data.artifacts
      : [];
  const artifacts = rawArts.map((art) => ({
    id: art.id || "",
    name: art.name || "artifact",
    sizeBytes: art.size_in_bytes ?? art.size ?? null,
    digest: art.digest || "",
    expired: Boolean(art.expired),
    downloadUrl: safeHttpUrl(art.download_url || ""),
  }));

  const runActive = isRunActive(mergedRun);
  let totalDurationMs = Number(raw?.duration_ms ?? mergedRun.run_duration_ms ?? NaN);
  if (!Number.isFinite(totalDurationMs)) {
    totalDurationMs = calcTimestampDurationMs(
      mergedRun.run_started_at || mergedRun.created_at,
      mergedRun.updated_at,
      runActive
    );
  }
  if (!Number.isFinite(totalDurationMs) && jobs.length) {
    totalDurationMs = jobs.reduce((acc, j) => acc + (Number.isFinite(j.durationMs) ? j.durationMs : 0), 0);
  }

  const displayTitle =
    mergedRun.display_title ||
    mergedRun.head_commit?.message?.split("\n")[0] ||
    matchedCommit?.commit?.message?.split("\n")[0] ||
    `${mergedRun.name || "Workflow"} #${mergedRun.run_number || ""}`.trim();

  const actorLogin =
    mergedRun.triggering_actor?.login ||
    mergedRun.actor?.login ||
    matchedCommit?.author?.login ||
    matchedCommit?.commit?.author?.name ||
    "y4nnluweh-prog";

  const actorAvatar = safeHttpUrl(
    mergedRun.triggering_actor?.avatar_url ||
      mergedRun.actor?.avatar_url ||
      matchedCommit?.author?.avatar_url ||
      ""
  );

  const partial = Boolean(raw?.__partial);
  const artifactsTotal = partial
    ? null
    : Number.isFinite(Number(raw?.total_artifacts))
      ? Number(raw.total_artifacts)
      : artifacts.length;

  return {
    run: mergedRun,
    displayTitle,
    actorLogin,
    actorAvatar,
    headSha,
    shortSha: headSha ? headSha.slice(0, 7) : "",
    branch: mergedRun.head_branch || "main",
    event: mergedRun.event || "push",
    workflowFile: extractWorkflowFilename(mergedRun),
    htmlUrl: safeHttpUrl(mergedRun.html_url || ""),
    commitUrl: safeHttpUrl(
      headSha ? `https://github.com/${REPO_SLUG}/commit/${headSha}` : ""
    ),
    deploymentUrl: safeHttpUrl(raw?.deployment_url || raw?.pages_url || ""),
    totalDurationMs,
    jobs,
    annotations,
    artifacts,
    artifactsTotal,
    partial,
    partialReason: raw?.__reason || "",
  };
}

async function copyText(text, okMsg = "Disalin ke clipboard.") {
  try {
    await navigator.clipboard.writeText(text);
    toast(okMsg, "ok");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      toast(okMsg, "ok");
    } catch {
      toast("Gagal menyalin otomatis.", "warn");
    }
    ta.remove();
  }
}

function stopGhPolling() {
  if (ghPollTimer) {
    clearTimeout(ghPollTimer);
    ghPollTimer = null;
  }
}

function closeRunDetailOverlay() {
  ghDetailMenuOpen = false;
  if (ghActiveState) {
    ghActiveState.ghSelectedRunId = null;
    ghActiveState.ghRunDetail = null;
    ghActiveState.ghDetailLoading = false;
  }
  const el = document.getElementById(GH_OVERLAY_ID);
  if (el) el.remove();
  document.body.classList.remove("gh-modal-open");
}

function bindGlobalHooksOnce() {
  if (ghGlobalHooksBound) return;
  ghGlobalHooksBound = true;

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.getElementById(GH_OVERLAY_ID)) {
      closeRunDetailOverlay();
    }
  });

  document.addEventListener("click", (e) => {
    const navTrigger = e.target?.closest?.("[data-nav], [data-qnav]");
    if (navTrigger && document.getElementById(GH_OVERLAY_ID)) {
      closeRunDetailOverlay();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopGhPolling();
    } else if (ghActiveContainer && document.body.contains(ghActiveContainer) && ghActiveContainer.querySelector("#gh-wf-list")) {
      scheduleGhPollIfNeeded();
    }
  });
}

function buildWorkflowListHtml(runs) {
  if (!runs || runs.length === 0) {
    return `<div class="empty-state">Belum ada riwayat workflow. Klik tombol refresh atau “Muat Repo &amp; Runs”.</div>`;
  }
  return runs
    .slice(0, 12)
    .map((r) => {
      const meta = getRunStatusMeta(r.status, r.conclusion);
      const branch = r.head_branch || "main";
      const sub = meta.active
        ? `${timeAgo(r.created_at)} • ${branch} • Memantau status...`
        : `${timeAgo(r.created_at)} • ${branch}`;
      return `
        <button type="button" class="gh-wf-row" data-gh-run-id="${esc(r.id)}">
          <div class="gh-wf-left">
            ${statusIconSvg(meta.icon)}
            <div class="gh-wf-text">
              <span class="gh-wf-name">${esc(r.name || "Workflow")} #${esc(r.run_number ?? "-")}</span>
              <div class="gh-wf-sub">${esc(sub)}</div>
            </div>
          </div>
          <div class="gh-wf-right">
            <span class="gh-status-pill ${meta.pillClass}">${esc(meta.badge)}</span>
            <span class="gh-wf-chev">${GH_SVG.chevron}</span>
          </div>
        </button>`;
    })
    .join("");
}

function buildLiveBadgeHtml(runs, state) {
  const expecting = Number(state?.ghExpectRunUntil || 0) > Date.now();
  if (hasActiveRuns(runs) || expecting) {
    return `<span class="gh-live-badge"><i class="gh-live-dot" aria-hidden="true"></i>Live</span>`;
  }
  return "";
}

function buildRunDetailBodyHtml(detail) {
  const meta = getRunStatusMeta(detail.run?.status, detail.run?.conclusion);
  const warningsCount = detail.annotations.filter((a) => a.level === "warning").length;
  const errorsCount = detail.annotations.filter((a) => a.level === "failure" || a.level === "error").length;
  const annSummaryParts = [];
  if (errorsCount) annSummaryParts.push(`${errorsCount} error`);
  if (warningsCount) annSummaryParts.push(`${warningsCount} warning`);
  if (!annSummaryParts.length && detail.annotations.length) {
    annSummaryParts.push(`${detail.annotations.length} catatan`);
  }

  const fallbackJobUrl = detail.deploymentUrl || detail.htmlUrl;

  return `
    <section class="gh-d-section">
      <div class="gh-d-headline">
        ${statusIconSvg(meta.icon, true)}
        <h2>${esc(detail.displayTitle)} <span class="gh-d-run-num">#${esc(detail.run?.run_number ?? "-")}</span></h2>
      </div>
      <div class="gh-d-summary-lbl">Summary</div>
    </section>

    <section class="gh-d-section">
      <div class="gh-d-triggered">Triggered via ${esc(detail.event)} ${esc(timeAgo(detail.run?.created_at))}</div>
      <div class="gh-d-actor-row">
        ${detail.actorAvatar
          ? `<img class="gh-d-avatar" src="${esc(detail.actorAvatar)}" alt="${esc(detail.actorLogin)}" loading="lazy" />`
          : `<span class="gh-d-avatar">${esc((detail.actorLogin || "U").slice(0, 1).toUpperCase())}</span>`}
        <strong>${esc(detail.actorLogin)}</strong>
        <span>${esc(getEventVerb(detail.event))}</span>
        ${detail.shortSha
          ? detail.commitUrl
            ? `<a class="gh-d-sha" href="${esc(detail.commitUrl)}" target="_blank" rel="noopener noreferrer">${GH_SVG.commit}${esc(detail.shortSha)}</a>`
            : `<span class="gh-d-sha">${GH_SVG.commit}${esc(detail.shortSha)}</span>`
          : ""}
        <span class="gh-d-branch">${esc(detail.branch)}</span>
      </div>

      <div class="gh-d-metrics">
        <div>
          <div class="gh-d-metric-lbl">Status</div>
          <div class="gh-d-metric-val">${esc(meta.label)}</div>
        </div>
        <div>
          <div class="gh-d-metric-lbl">Total duration</div>
          <div class="gh-d-metric-val underline">${esc(formatDuration(detail.totalDurationMs))}</div>
        </div>
        <div>
          <div class="gh-d-metric-lbl">Artifacts</div>
          <div class="gh-d-metric-val underline">${detail.artifactsTotal === null ? "—" : esc(detail.artifactsTotal)}</div>
        </div>
      </div>
    </section>

    <section class="gh-d-section canvas">
      <h3 class="gh-d-wf-file">${esc(detail.workflowFile)}</h3>
      <div class="gh-d-wf-event">on: ${esc(detail.event)}</div>

      <div class="gh-d-jobs-grid">
        ${detail.jobs.length > 0
          ? detail.jobs
              .map((job) => {
                const jMeta = getRunStatusMeta(job.status, job.conclusion);
                const expanded = ghExpandedJobIds.has(String(job.id));
                const jobLink = job.deploymentUrl || (detail.jobs.length === 1 ? detail.deploymentUrl : "") || "";
                return `
                  <div class="gh-job-card">
                    <button type="button" class="gh-job-head" data-gh-toggle-job="${esc(job.id)}">
                      <span class="gh-job-left">
                        ${statusIconSvg(jMeta.icon)}
                        <span class="gh-job-name">${esc(job.name)}</span>
                      </span>
                      <span class="gh-job-dur">${esc(formatDuration(job.durationMs))}</span>
                    </button>
                    ${jobLink ? `<a class="gh-job-url" href="${esc(jobLink)}" target="_blank" rel="noopener noreferrer">${esc(jobLink)}</a>` : ""}
                    ${expanded
                      ? `<div class="gh-job-steps">
                          ${job.steps.length
                            ? job.steps
                                .map((s) => {
                                  const sm = getRunStatusMeta(s.status, s.conclusion);
                                  return `
                                    <div class="gh-step-row">
                                      <span class="gh-step-left">
                                        ${statusIconSvg(sm.icon)}
                                        <span class="gh-step-name">${esc(s.name)}</span>
                                      </span>
                                      <span class="gh-job-dur">${esc(formatDuration(s.durationMs))}</span>
                                    </div>`;
                                })
                                .join("")
                            : `<div class="gh-d-sec-sub">Belum ada detail step.</div>`}
                          ${job.htmlUrl
                            ? `<a class="gh-d-btn-link" href="${esc(job.htmlUrl)}" target="_blank" rel="noopener noreferrer">Lihat log job di GitHub ${GH_SVG.external}</a>`
                            : ""}
                        </div>`
                      : ""}
                  </div>`;
              })
              .join("")
          : `
            <div class="gh-job-card">
              <div class="gh-job-head" style="cursor:default;">
                <span class="gh-job-left">
                  ${statusIconSvg(meta.icon)}
                  <span class="gh-job-name">${esc(detail.run?.name || "deploy")}</span>
                </span>
                <span class="gh-job-dur">${esc(formatDuration(detail.totalDurationMs))}</span>
              </div>
              ${fallbackJobUrl
                ? `<a class="gh-job-url" href="${esc(fallbackJobUrl)}" target="_blank" rel="noopener noreferrer">${esc(fallbackJobUrl)}</a>`
                : ""}
            </div>
            ${detail.partial
              ? `<div class="gh-d-note">Detail job, steps, annotations, dan artifacts lengkap akan tampil otomatis setelah endpoint detail workflow aktif di <code>worker.js</code>. Saat ini menampilkan ringkasan langsung dari data workflow run.</div>`
              : ""}`}
      </div>
    </section>

    <section class="gh-d-section">
      <h3 class="gh-d-sec-title">Annotations</h3>
      <div class="gh-d-sec-sub">${detail.partial ? "Menunggu endpoint detail di Worker" : annSummaryParts.length ? esc(annSummaryParts.join(", ")) : "Tidak ada warning atau error"}</div>
      ${detail.annotations.length > 0
        ? `<div class="gh-ann-list">
            ${detail.annotations
              .map((a) => {
                const isExp = ghExpandedAnnKeys.has(a.key);
                const isLong = a.message.length > 105;
                const ico =
                  a.level === "failure" || a.level === "error"
                    ? GH_SVG.errAnn
                    : a.level === "warning"
                      ? GH_SVG.warn
                      : GH_SVG.infoAnn;
                return `
                  <div class="gh-ann-item">
                    ${ico}
                    <div class="gh-ann-body">
                      <div class="gh-ann-job">${esc(a.jobName)}</div>
                      <div class="gh-ann-msg ${isLong && !isExp ? "clamped" : ""}">${esc(a.message)}</div>
                      ${isLong
                        ? `<button type="button" class="gh-link-btn" data-gh-toggle-ann="${esc(a.key)}">${isExp ? "Show less" : "Show more"}</button>`
                        : ""}
                    </div>
                  </div>`;
              })
              .join("")}
          </div>`
        : detail.partial && detail.htmlUrl
          ? `<a class="gh-d-btn-link" href="${esc(detail.htmlUrl)}" target="_blank" rel="noopener noreferrer">Lihat annotations di GitHub ${GH_SVG.external}</a>`
          : ""}
    </section>

    <section class="gh-d-section" style="border-bottom:none;">
      <h3 class="gh-d-sec-title">Artifacts</h3>
      <div class="gh-d-sec-sub">Produced during runtime</div>
      ${detail.artifacts.length > 0
        ? `
          <div class="gh-art-table-head">
            <span>Name</span>
            <span>Size</span>
            <span>Digest</span>
          </div>
          ${detail.artifacts
            .map((art) => {
              const dlHref = art.downloadUrl || detail.htmlUrl;
              return `
                <div class="gh-art-row">
                  <div class="gh-art-name">${GH_SVG.cube}<span>${esc(art.name)}</span></div>
                  <span style="font-variant-numeric:tabular-nums;color:#57606a;">${esc(formatBytes(art.sizeBytes))}</span>
                  <div class="gh-art-digest">
                    <code>${esc(art.digest || "—")}</code>
                    <span class="gh-art-btns">
                      ${art.digest
                        ? `<button type="button" class="gh-art-act" data-gh-copy-digest="${esc(art.digest)}" title="Salin digest">${GH_SVG.copy}</button>`
                        : ""}
                      ${dlHref
                        ? `<a class="gh-art-act" href="${esc(dlHref)}" target="_blank" rel="noopener noreferrer" title="Unduh / buka artifact">${GH_SVG.download}</a>`
                        : ""}
                    </span>
                  </div>
                </div>`;
            })
            .join("")}`
        : detail.partial
          ? `
            <div class="gh-d-note">Daftar artifacts belum tersedia dari respons Worker.</div>
            ${detail.htmlUrl
              ? `<a class="gh-d-btn-link" href="${esc(detail.htmlUrl)}" target="_blank" rel="noopener noreferrer">Buka artifacts di GitHub ${GH_SVG.external}</a>`
              : ""}`
          : `<div class="gh-d-sec-sub" style="margin-top:10px;">Tidak ada artifacts pada run ini.</div>`}
    </section>
  `;
}

function renderRunDetailOverlay() {
  const state = ghActiveState;
  if (!state?.ghSelectedRunId) return closeRunDetailOverlay();

  const detail = state.ghRunDetail;
  if (!detail) return;

  let overlay = document.getElementById(GH_OVERLAY_ID);
  let prevScroll = 0;
  if (overlay) {
    prevScroll = overlay.querySelector(".gh-detail-scroll")?.scrollTop || 0;
  } else {
    overlay = document.createElement("div");
    overlay.id = GH_OVERLAY_ID;
    overlay.className = "gh-detail-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Detail Workflow GitHub Actions");
    document.body.appendChild(overlay);
    document.body.classList.add("gh-modal-open");
  }

  overlay.innerHTML = `
    <div class="gh-detail-sheet" id="gh-detail-sheet">
      <header class="gh-detail-topbar">
        <div class="gh-detail-top-left">
          <button type="button" class="gh-ghost-icon" id="btn-gh-detail-close" aria-label="Kembali">${GH_SVG.back}</button>
          <span class="gh-detail-wf-label">${esc(detail.run?.name || "Workflow Actions")}</span>
        </div>
        <div class="gh-detail-top-right">
          <button type="button" class="gh-ghost-icon ${state.ghDetailLoading ? "is-spinning" : ""}" id="btn-gh-detail-refresh" aria-label="Refresh status workflow">${GH_SVG.refresh}</button>
          <button type="button" class="gh-ghost-icon bordered" id="btn-gh-detail-menu" aria-label="Opsi lainnya">${GH_SVG.dots}</button>
          ${ghDetailMenuOpen
            ? `<div class="gh-detail-menu" role="menu">
                <button type="button" id="btn-gh-menu-refresh">Refresh Status ${GH_SVG.refresh}</button>
                ${detail.htmlUrl
                  ? `<a href="${esc(detail.htmlUrl)}" target="_blank" rel="noopener noreferrer">Buka di GitHub ${GH_SVG.external}</a>`
                  : ""}
                ${detail.htmlUrl
                  ? `<button type="button" id="btn-gh-menu-copy">Salin Link Run ${GH_SVG.copy}</button>`
                  : ""}
                <button type="button" id="btn-gh-menu-close">Tutup Ringkasan</button>
              </div>`
            : ""}
        </div>
      </header>
      <div class="gh-detail-scroll">${buildRunDetailBodyHtml(detail)}</div>
    </div>
  `;

  const scrollEl = overlay.querySelector(".gh-detail-scroll");
  if (scrollEl && prevScroll) scrollEl.scrollTop = prevScroll;

  overlay.onclick = (e) => {
    if (e.target === overlay) closeRunDetailOverlay();
  };
  overlay.querySelector("#btn-gh-detail-close")?.addEventListener("click", closeRunDetailOverlay);
  overlay.querySelector("#btn-gh-detail-refresh")?.addEventListener("click", () => {
    ghDetailMenuOpen = false;
    fetchWorkflowDetail(state.ghSelectedRunId, true);
  });
  overlay.querySelector("#btn-gh-detail-menu")?.addEventListener("click", (e) => {
    e.stopPropagation();
    ghDetailMenuOpen = !ghDetailMenuOpen;
    renderRunDetailOverlay();
  });
  overlay.querySelector("#btn-gh-menu-refresh")?.addEventListener("click", () => {
    ghDetailMenuOpen = false;
    fetchWorkflowDetail(state.ghSelectedRunId, true);
  });
  overlay.querySelector("#btn-gh-menu-copy")?.addEventListener("click", () => {
    ghDetailMenuOpen = false;
    copyText(detail.htmlUrl, "Link workflow disalin!");
    renderRunDetailOverlay();
  });
  overlay.querySelector("#btn-gh-menu-close")?.addEventListener("click", closeRunDetailOverlay);

  overlay.querySelectorAll("[data-gh-toggle-job]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-gh-toggle-job");
      if (ghExpandedJobIds.has(id)) ghExpandedJobIds.delete(id);
      else ghExpandedJobIds.add(id);
      renderRunDetailOverlay();
    });
  });

  overlay.querySelectorAll("[data-gh-toggle-ann]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-gh-toggle-ann");
      if (ghExpandedAnnKeys.has(key)) ghExpandedAnnKeys.delete(key);
      else ghExpandedAnnKeys.add(key);
      renderRunDetailOverlay();
    });
  });

  overlay.querySelectorAll("[data-gh-copy-digest]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.getAttribute("data-gh-copy-digest") || "", "Digest artifact disalin!");
    });
  });
}

function patchWorkflowsUI() {
  if (!ghActiveContainer || !ghActiveState) return;
  const listEl = ghActiveContainer.querySelector("#gh-wf-list");
  if (!listEl) return;

  listEl.innerHTML = buildWorkflowListHtml(ghActiveState.ghRuns || []);
  const liveSlot = ghActiveContainer.querySelector("#gh-wf-live-slot");
  if (liveSlot) liveSlot.innerHTML = buildLiveBadgeHtml(ghActiveState.ghRuns || [], ghActiveState);
  const btnRefresh = ghActiveContainer.querySelector("#btn-gh-runs-refresh");
  if (btnRefresh) btnRefresh.classList.toggle("is-spinning", Boolean(ghActiveState.ghRunsLoading));

  listEl.querySelectorAll("[data-gh-run-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openWorkflowDetail(btn.getAttribute("data-gh-run-id"));
    });
  });
}

async function fetchWorkflowDetail(runId, silent = false) {
  const state = ghActiveState;
  if (!state || !runId) return;

  const fallbackRun = (state.ghRuns || []).find((r) => String(r.id) === String(runId)) || state.ghRunDetail?.run || null;
  state.ghDetailLoading = true;
  if (!state.ghRunDetail || String(state.ghRunDetail.run?.id) !== String(runId)) {
    state.ghRunDetail = normalizeRunDetail({ __partial: true }, fallbackRun, state.ghCommits || []);
  }
  renderRunDetailOverlay();

  try {
    const raw =
      typeof API.ghWorkflowDetail === "function"
        ? await API.ghWorkflowDetail(runId)
        : await apiRequest(`/api/admin/github/workflows/${encodeURIComponent(runId)}`);

    if (String(state.ghSelectedRunId) !== String(runId)) return;
    state.ghRunDetail = normalizeRunDetail(raw, fallbackRun, state.ghCommits || []);

    // Sinkronkan juga status run terbaru ke list utama
    if (state.ghRunDetail.run?.id) {
      const idx = (state.ghRuns || []).findIndex((r) => String(r.id) === String(state.ghRunDetail.run.id));
      if (idx >= 0) {
        state.ghRuns[idx] = { ...state.ghRuns[idx], ...state.ghRunDetail.run };
        patchWorkflowsUI();
      }
    }
  } catch (err) {
    if (String(state.ghSelectedRunId) !== String(runId)) return;
    state.ghRunDetail = normalizeRunDetail(
      { __partial: true, __reason: err?.message || "Endpoint detail belum tersedia" },
      fallbackRun,
      state.ghCommits || []
    );
    if (!silent && err?.status && err.status !== 404) {
      toast(err.message, "warn");
    }
  } finally {
    state.ghDetailLoading = false;
    if (String(state.ghSelectedRunId) === String(runId)) {
      renderRunDetailOverlay();
    }
  }
}

function openWorkflowDetail(runId) {
  if (!ghActiveState || !runId) return;
  ghDetailMenuOpen = false;
  ghActiveState.ghSelectedRunId = runId;
  fetchWorkflowDetail(runId, true);
}

async function refreshWorkflowsSilent() {
  if (!ghActiveState || !ghActiveContainer || ghPollInFlight) return;
  ghPollInFlight = true;
  ghActiveState.ghRunsLoading = true;
  patchWorkflowsUI();
  try {
    const wf = await API.ghWorkflows();
    ghActiveState.ghRuns = wf.runs || [];
    if (hasActiveRuns(ghActiveState.ghRuns)) {
      ghActiveState.ghExpectRunUntil = 0;
    }
    if (ghActiveState.ghSelectedRunId) {
      const selRun = ghActiveState.ghRuns.find(
        (r) => String(r.id) === String(ghActiveState.ghSelectedRunId)
      );
      if (selRun && (isRunActive(selRun) || isRunActive(ghActiveState.ghRunDetail?.run))) {
        await fetchWorkflowDetail(ghActiveState.ghSelectedRunId, true);
      }
    }
  } catch {
    // Abaikan error sementara saat polling background
  } finally {
    ghActiveState.ghRunsLoading = false;
    ghPollInFlight = false;
    patchWorkflowsUI();
    scheduleGhPollIfNeeded();
  }
}

function scheduleGhPollIfNeeded() {
  stopGhPolling();
  if (!ghActiveContainer || !ghActiveState || document.hidden) return;
  if (!document.body.contains(ghActiveContainer) || !ghActiveContainer.querySelector("#gh-wf-list")) return;

  const active = hasActiveRuns(ghActiveState.ghRuns || []);
  const expecting = Number(ghActiveState.ghExpectRunUntil || 0) > Date.now();
  if (!active && !expecting) return;

  ghPollTimer = setTimeout(() => {
    refreshWorkflowsSilent();
  }, POLL_INTERVAL_MS);
}

export function renderGithubOps(container, state, ctx) {
  ensureGithubOpsStyles();
  bindGlobalHooksOnce();

  ghActiveContainer = container;
  ghActiveState = state;
  ghActiveCtx = ctx;

  const canWrite = hasRole(state.user, "super_admin");
  const curPath = (state.ghPath || "").replace(/^\/+|\/+$/g, "");
  const items = sortRepoItems(state.ghItems || []);
  const file = state.ghFile || null;
  const runs = state.ghRuns || [];
  const commits = state.ghCommits || [];
  const composerMode = state.ghComposerMode || null; // "create" | "upload" | null
  const wrapLines = state.ghWrapLines !== false;
  const breadcrumbs = curPath ? curPath.split("/").filter(Boolean) : [];

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">GitHub Control &amp; Deploy Actions</h2>
          <p class="card-desc">Kelola file repo <code>${REPO_SLUG}</code>, edit &amp; commit langsung, buat/upload file, &amp; trigger <code>deploy.yml</code>.</p>
        </div>
        <div class="row">
          <button class="btn btn-sm btn-blue" id="btn-gh-load">Muat Repo &amp; Runs</button>
          <button class="btn btn-sm btn-mint" id="btn-gh-new-file" ${!canWrite ? "disabled" : ""}>+ Buat File</button>
          <button class="btn btn-sm btn-lavender" id="btn-gh-upload-file" ${!canWrite ? "disabled" : ""}>⬆ Upload File</button>
          <button class="btn btn-sm btn-butter" id="btn-gh-deploy" ${!canWrite ? "disabled" : ""}>▶ Trigger Deploy</button>
        </div>
      </div>
    </div>

    ${composerMode === "create" ? `
    <div class="glass card mt-12" id="gh-panel-composer">
      <div class="between">
        <h3 class="card-title">Buat File Baru ${curPath ? `di <code>${esc(curPath)}/</code>` : "di Root"}</h3>
        <button class="btn btn-sm btn-ghost" id="btn-gh-close-composer">Batal</button>
      </div>
      <div class="grid-2 mt-8">
        <div class="field" style="margin-bottom:0;">
          <label>Nama / Path File</label>
          <input class="input" id="inp-gh-new-path" placeholder="${curPath ? `${esc(curPath)}/catatan.md` : "public-sync/catatan.md"}" />
        </div>
        <div class="field" style="margin-bottom:0;">
          <label>Pesan Commit</label>
          <input class="input" id="inp-gh-new-msg" value="feat: tambah file baru dari IAN Fintech Panel" />
        </div>
      </div>
      <textarea class="code-box mt-8" id="inp-gh-new-content" style="min-height:220px;white-space:${wrapLines ? "pre-wrap" : "pre"};" placeholder="Tulis isi kode atau teks file di sini..."></textarea>
      <div class="row mt-8">
        <button class="btn btn-mint" id="btn-gh-create-commit" ${!canWrite ? "disabled" : ""}>Commit File Baru</button>
        <button class="btn btn-sm btn-ghost" id="btn-gh-toggle-wrap">${wrapLines ? "Matikan Wrap" : "Aktifkan Wrap"}</button>
      </div>
    </div>` : ""}

    ${composerMode === "upload" ? `
    <div class="glass card mt-12" id="gh-panel-composer">
      <div class="between">
        <h3 class="card-title">Upload File ke GitHub ${curPath ? `(/ <code>${esc(curPath)}</code>)` : "(Root)"}</h3>
        <button class="btn btn-sm btn-ghost" id="btn-gh-close-composer">Batal</button>
      </div>
      <div class="grid-2 mt-8">
        <div class="field" style="margin-bottom:0;">
          <label>Pilih File dari Perangkat</label>
          <input class="input" type="file" id="inp-gh-upload-file" />
        </div>
        <div class="field" style="margin-bottom:0;">
          <label>Target Path di Repo</label>
          <input class="input" id="inp-gh-upload-path" placeholder="${curPath ? `${esc(curPath)}/nama-file.png` : "assets/nama-file.png"}" />
        </div>
      </div>
      <div class="field mt-8" style="margin-bottom:0;">
        <label>Pesan Commit</label>
        <input class="input" id="inp-gh-upload-msg" value="chore: upload file dari IAN Fintech Panel" />
      </div>
      <div class="muted mt-8" id="gh-upload-meta">Belum ada file dipilih.</div>
      <div class="row mt-8">
        <button class="btn btn-mint" id="btn-gh-upload-commit" ${!canWrite ? "disabled" : ""}>Upload &amp; Commit</button>
      </div>
    </div>` : ""}

    ${file ? `
    <div class="glass card mt-12" id="gh-panel-editor">
      <div class="between">
        <div>
          <h3 class="card-title">Edit File: <code>${esc(file.path)}</code></h3>
          <div class="muted">SHA: <code>${esc((file.sha || "-").slice(0, 10))}</code> • ${formatBytes(file.size)}</div>
        </div>
        <div class="row">
          <button class="btn btn-sm btn-ghost" id="btn-gh-copy-file">Salin</button>
          <button class="btn btn-sm btn-ghost" id="btn-gh-toggle-wrap">${wrapLines ? "Matikan Wrap" : "Aktifkan Wrap"}</button>
          <button class="btn btn-sm btn-danger" id="btn-gh-delete-file" ${!canWrite ? "disabled" : ""}>Hapus</button>
          <button class="btn btn-sm btn-ghost" id="btn-gh-close-file">Tutup</button>
        </div>
      </div>
      <textarea class="code-box mt-8" id="inp-gh-content" style="min-height:320px;white-space:${wrapLines ? "pre-wrap" : "pre"};" ${!canWrite ? "readonly" : ""}>${esc(file.content)}</textarea>
      <div class="grid-2 mt-8">
        <input class="input" id="inp-gh-msg" value="Update ${esc(file.path)} dari IAN Fintech Panel" />
        <button class="btn btn-mint" id="btn-gh-commit" ${!canWrite ? "disabled" : ""}>Commit ke Branch main</button>
      </div>
    </div>` : ""}

    <div class="grid-2 mt-12">
      <!-- File Repository (gaya gambar ke-2) -->
      <div class="glass card">
        <h3 class="card-title" style="margin:0;">File Repository</h3>
        <div class="gh-repo-head">
          <div class="gh-repo-path">
            <button type="button" class="gh-repo-crumb" data-gh-crumb="">${REPO_SLUG}</button>
            <span> • </span>
            <button type="button" class="gh-repo-crumb" data-gh-crumb="">/</button>${breadcrumbs
              .map((seg, i) => {
                const p = breadcrumbs.slice(0, i + 1).join("/");
                return `<button type="button" class="gh-repo-crumb" data-gh-crumb="${esc(p)}">${esc(seg)}</button>${i < breadcrumbs.length - 1 ? `<span>/</span>` : ""}`;
              })
              .join("")}
          </div>
          <div class="gh-repo-actions">
            <button type="button" class="gh-up-btn" id="btn-gh-up" ${!curPath ? "disabled" : ""}>← Naik</button>
            <button type="button" class="gh-icon-btn ${state.ghTreeLoading ? "is-spinning" : ""}" id="btn-gh-tree-refresh" aria-label="Refresh repository" title="Refresh File Repository">
              ${GH_SVG.refresh}
            </button>
          </div>
        </div>

        <div class="gh-repo-list" id="gh-repo-list">
          ${items.length === 0
            ? `<div class="empty-state">Klik tombol refresh atau “Muat Repo &amp; Runs” untuk mengambil daftar file dari GitHub API.</div>`
            : items
                .map((it) => {
                  const isDir = it.type === "dir";
                  const rightMeta = isDir ? "Folder" : formatBytes(it.size);
                  return `
                    <button type="button" class="gh-repo-row" data-gh-open="${esc(it.path)}" data-gh-type="${esc(it.type)}">
                      <span class="gh-repo-left">
                        ${isDir ? GH_SVG.folder : GH_SVG.file}
                        <span class="gh-repo-name">${esc(it.name)}</span>
                      </span>
                      <span class="gh-repo-meta">${esc(rightMeta)}</span>
                    </button>`;
                })
                .join("")}
        </div>
      </div>

      <!-- Riwayat Workflow GitHub Actions (gaya gambar ke-3 + live status + clickable summary) -->
      <div class="glass card">
        <div class="gh-wf-header">
          <div class="gh-wf-title-wrap">
            <h3 class="card-title">Riwayat Workflow GitHub Actions</h3>
            <span id="gh-wf-live-slot">${buildLiveBadgeHtml(runs, state)}</span>
          </div>
          <button type="button" class="gh-icon-btn ${state.ghRunsLoading ? "is-spinning" : ""}" id="btn-gh-runs-refresh" aria-label="Refresh riwayat workflow" title="Refresh Riwayat Workflow">
            ${GH_SVG.refresh}
          </button>
        </div>

        <div class="gh-wf-list" id="gh-wf-list">
          ${buildWorkflowListHtml(runs)}
        </div>
      </div>
    </div>

    <div class="glass card mt-12">
      <h3 class="card-title">Commit Terbaru</h3>
      ${commits.length === 0
        ? `<div class="empty-state">Belum dimuat.</div>`
        : commits
            .slice(0, 8)
            .map(
              (c) => `
          <div class="item-row" style="padding:9px 12px;margin-bottom:6px;">
            <div class="between"><strong style="font-size:12.5px;">${esc(c.commit?.message?.split("\n")[0] || "-")}</strong><code>${esc((c.sha || "").slice(0, 7))}</code></div>
            <div class="muted">${esc(c.commit?.author?.name || "-")} • ${timeAgo(c.commit?.author?.date)}</div>
          </div>`
            )
            .join("")}
    </div>
  `;

  const loadTreeOnly = async (path = state.ghPath || "") => {
    const cleanPath = String(path || "").replace(/^\/+|\/+$/g, "");
    state.ghTreeLoading = true;
    container.querySelector("#btn-gh-tree-refresh")?.classList.add("is-spinning");
    try {
      const tree = await API.ghTree(cleanPath);
      state.ghPath = cleanPath;
      state.ghItems = Array.isArray(tree.items)
        ? tree.items
        : Array.isArray(tree.data)
          ? tree.data
          : [];
    } catch (err) {
      toast(err.message, "err");
    } finally {
      state.ghTreeLoading = false;
      renderGithubOps(container, state, ctx);
    }
  };

  const loadRunsOnly = async (showToast = false) => {
    state.ghRunsLoading = true;
    container.querySelector("#btn-gh-runs-refresh")?.classList.add("is-spinning");
    try {
      const wf = await API.ghWorkflows();
      state.ghRuns = wf.runs || [];
      if (hasActiveRuns(state.ghRuns)) state.ghExpectRunUntil = 0;
      if (showToast) toast("Status workflow diperbarui!", "ok");
    } catch (err) {
      if (showToast) toast(err.message, "err");
    } finally {
      state.ghRunsLoading = false;
      patchWorkflowsUI();
      scheduleGhPollIfNeeded();
    }
  };

  const loadAll = async (path = state.ghPath || "") => {
    const cleanPath = String(path || "").replace(/^\/+|\/+$/g, "");
    state.ghTreeLoading = true;
    state.ghRunsLoading = true;
    container.querySelector("#btn-gh-tree-refresh")?.classList.add("is-spinning");
    container.querySelector("#btn-gh-runs-refresh")?.classList.add("is-spinning");
    try {
      const [tree, wf, cm] = await Promise.all([
        API.ghTree(cleanPath),
        API.ghWorkflows().catch(() => ({ runs: [] })),
        API.ghCommits().catch(() => ({ commits: [] })),
      ]);
      state.ghPath = cleanPath;
      state.ghItems = Array.isArray(tree.items)
        ? tree.items
        : Array.isArray(tree.data)
          ? tree.data
          : [];
      state.ghRuns = wf.runs || [];
      state.ghCommits = cm.commits || [];
      if (hasActiveRuns(state.ghRuns)) state.ghExpectRunUntil = 0;
    } catch (err) {
      toast(err.message, "err");
    } finally {
      state.ghTreeLoading = false;
      state.ghRunsLoading = false;
      renderGithubOps(container, state, ctx);
    }
  };

  const triggerRealtimeWatch = () => {
    state.ghExpectRunUntil = Date.now() + EXPECT_RUN_WINDOW_MS;
    patchWorkflowsUI();
    scheduleGhPollIfNeeded();
    setTimeout(() => loadRunsOnly(false), 1800);
  };

  const commitPathContent = async (targetPath, content, message, sha = "") => {
    const cleanPath = String(targetPath || "").trim().replace(/^\/+|\/+$/g, "");
    if (!cleanPath) throw new Error("Path file wajib diisi.");
    let resolvedSha = sha;
    if (!resolvedSha) {
      try {
        const existing = await API.ghFile(cleanPath);
        const norm = normalizeGhFile(existing, cleanPath);
        if (norm.sha) resolvedSha = norm.sha;
      } catch (err) {
        if (err?.status !== 404) throw err;
      }
    }
    return API.ghSaveFile(cleanPath, content, resolvedSha, message);
  };

  // Auto-muat satu kali saat pertama membuka tab jika kosong
  if (!state.ghAutoLoaded && items.length === 0 && runs.length === 0) {
    state.ghAutoLoaded = true;
    queueMicrotask(() => loadAll(curPath));
  }

  // Bind workflow item clicks + nyalakan auto-polling bila ada run aktif
  container.querySelectorAll("[data-gh-run-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openWorkflowDetail(btn.getAttribute("data-gh-run-id"));
    });
  });
  scheduleGhPollIfNeeded();

  // Header & composer bindings
  container.querySelector("#btn-gh-load")?.addEventListener("click", () => loadAll(curPath));
  container.querySelector("#btn-gh-tree-refresh")?.addEventListener("click", () => loadTreeOnly(curPath));
  container.querySelector("#btn-gh-runs-refresh")?.addEventListener("click", () => loadRunsOnly(true));

  container.querySelector("#btn-gh-new-file")?.addEventListener("click", () => {
    state.ghComposerMode = "create";
    state.ghFile = null;
    renderGithubOps(container, state, ctx);
    container.querySelector("#gh-panel-composer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  container.querySelector("#btn-gh-upload-file")?.addEventListener("click", () => {
    state.ghComposerMode = "upload";
    state.ghFile = null;
    renderGithubOps(container, state, ctx);
    container.querySelector("#gh-panel-composer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  container.querySelector("#btn-gh-close-composer")?.addEventListener("click", () => {
    state.ghComposerMode = null;
    renderGithubOps(container, state, ctx);
  });

  container.querySelectorAll("#btn-gh-toggle-wrap").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ghWrapLines = !wrapLines;
      renderGithubOps(container, state, ctx);
    });
  });

  container.querySelector("#btn-gh-up")?.addEventListener("click", () => {
    if (!curPath) return;
    loadTreeOnly(curPath.split("/").slice(0, -1).join("/"));
  });

  container.querySelectorAll("[data-gh-crumb]").forEach((btn) => {
    btn.addEventListener("click", () => loadTreeOnly(btn.getAttribute("data-gh-crumb") || ""));
  });

  container.querySelector("#btn-gh-deploy")?.addEventListener("click", async () => {
    try {
      await API.ghDeploy("Trigger deploy manual dari Master Control Panel");
      toast("Workflow deploy.yml berhasil dipicu! Memantau status...", "ok");
      triggerRealtimeWatch();
    } catch (err) {
      toast(err.message, "err");
    }
  });

  container.querySelectorAll("[data-gh-open]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const p = btn.getAttribute("data-gh-open");
      const tp = btn.getAttribute("data-gh-type");
      if (tp === "dir") return loadTreeOnly(p);
      try {
        const res = await API.ghFile(p);
        state.ghFile = normalizeGhFile(res, p);
        state.ghComposerMode = null;
        renderGithubOps(container, state, ctx);
        container.querySelector("#gh-panel-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });

  container.querySelector("#btn-gh-close-file")?.addEventListener("click", () => {
    state.ghFile = null;
    renderGithubOps(container, state, ctx);
  });

  container.querySelector("#btn-gh-copy-file")?.addEventListener("click", () => {
    const val = container.querySelector("#inp-gh-content")?.value ?? state.ghFile?.content ?? "";
    copyText(val, "Isi file disalin ke clipboard.");
  });

  container.querySelector("#btn-gh-commit")?.addEventListener("click", async () => {
    try {
      const content = container.querySelector("#inp-gh-content").value;
      const msg = container.querySelector("#inp-gh-msg").value.trim() || `Update ${state.ghFile.path}`;
      const res = await commitPathContent(state.ghFile.path, content, msg, state.ghFile.sha);
      state.ghFile.sha = res.content?.sha || state.ghFile.sha;
      state.ghFile.content = content;
      toast(`Berhasil commit (${(res.commit?.sha || "").slice(0, 7)})! Memantau workflow...`, "ok");
      state.ghExpectRunUntil = Date.now() + EXPECT_RUN_WINDOW_MS;
      loadAll(curPath);
    } catch (err) {
      toast(err.message, "err");
    }
  });

  container.querySelector("#btn-gh-create-commit")?.addEventListener("click", async () => {
    try {
      const targetPath = container.querySelector("#inp-gh-new-path").value.trim();
      const content = container.querySelector("#inp-gh-new-content").value;
      const msg = container.querySelector("#inp-gh-new-msg").value.trim() || `feat: tambah ${targetPath}`;
      const res = await commitPathContent(targetPath, content, msg, "");
      state.ghComposerMode = null;
      toast(`File ${targetPath} berhasil di-commit (${(res.commit?.sha || "").slice(0, 7)})!`, "ok");
      state.ghExpectRunUntil = Date.now() + EXPECT_RUN_WINDOW_MS;
      loadAll(curPath);
    } catch (err) {
      toast(err.message, "err");
    }
  });

  const fileInput = container.querySelector("#inp-gh-upload-file");
  let uploadedBytes = null;
  if (fileInput) {
    fileInput.addEventListener("change", async () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      uploadedBytes = new Uint8Array(await f.arrayBuffer());
      const pathInput = container.querySelector("#inp-gh-upload-path");
      if (pathInput && !pathInput.value.trim()) {
        pathInput.value = joinRepoPath(curPath, f.name);
      }
      const meta = container.querySelector("#gh-upload-meta");
      if (meta) {
        meta.textContent = `File: ${f.name} (${formatBytes(f.size)})`;
      }
    });
  }

  container.querySelector("#btn-gh-upload-commit")?.addEventListener("click", async () => {
    try {
      const f = fileInput?.files?.[0];
      if (!f) throw new Error("Pilih file terlebih dahulu.");
      const bytes = uploadedBytes || new Uint8Array(await f.arrayBuffer());
      const targetPath = container.querySelector("#inp-gh-upload-path").value.trim() || joinRepoPath(curPath, f.name);
      const msg = container.querySelector("#inp-gh-upload-msg").value.trim() || `chore: upload ${targetPath}`;
      const base64 = bytesToBase64(bytes);

      let resolvedSha = "";
      try {
        const existing = await API.ghFile(targetPath);
        const norm = normalizeGhFile(existing, targetPath);
        if (norm.sha) resolvedSha = norm.sha;
      } catch (err) {
        if (err?.status !== 404) throw err;
      }

      const res = await apiRequest("/api/admin/github/file", {
        method: "PUT",
        body: {
          path: targetPath.replace(/^\/+/, ""),
          contentBase64: base64,
          encoding: "base64",
          ...(resolvedSha ? { sha: resolvedSha } : {}),
          message: msg,
        },
      });
      state.ghComposerMode = null;
      toast(`Upload ${targetPath} berhasil (${(res.commit?.sha || "").slice(0, 7)})!`, "ok");
      state.ghExpectRunUntil = Date.now() + EXPECT_RUN_WINDOW_MS;
      loadAll(curPath);
    } catch (err) {
      toast(err.message, "err");
    }
  });

  const deleteFile = async (targetPath, sha = "") => {
    if (!confirm(`Hapus file "${targetPath}" dari repo GitHub?`)) return;
    try {
      await apiRequest(`/api/admin/github/file?path=${encodeURIComponent(targetPath)}`, {
        method: "DELETE",
        body: { path: targetPath, sha, message: `chore: hapus ${targetPath} dari IAN Fintech Panel` },
      });
      if (state.ghFile?.path === targetPath) state.ghFile = null;
      toast(`File ${targetPath} dihapus.`, "ok");
      state.ghExpectRunUntil = Date.now() + EXPECT_RUN_WINDOW_MS;
      loadAll(curPath);
    } catch (err) {
      toast(err.message, "err");
    }
  };

  container.querySelector("#btn-gh-delete-file")?.addEventListener("click", () => {
    if (state.ghFile?.path) deleteFile(state.ghFile.path, state.ghFile.sha);
  });
}

export function renderIntegrations(container, state, ctx) {
  const rep = state.integrations || null;
  const bindings = rep?.bindings || [
    { key: "admin_secret", type: "secret", required: true, desc: "Kunci bootstrap Owner" },
    { key: "allowed_origins", type: "var", required: true, desc: "Whitelist CORS domain" },
    { key: "github_token", type: "secret", required: false, desc: "GitHub PAT" },
    { key: "owner_chat_id", type: "secret", required: false, desc: "Telegram Chat ID Owner" },
    { key: "supabase_anon_key", type: "secret", required: false, desc: "Supabase anon key" },
    { key: "supabase_service_role_key", type: "secret", required: true, desc: "Supabase service role key" },
    { key: "supabase_url", type: "secret", required: true, desc: "Supabase URL" },
    { key: "telegram_bot_token", type: "secret", required: false, desc: "Token @IANFintechNotifyBot" },
    { key: "media_bucket", type: "r2", required: false, desc: "Cloudflare R2 Bucket" },
  ];

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Pusat Integrasi &amp; Diagnostik Binding</h2>
          <p class="card-desc">Status real semua 9 binding Cloudflare Worker (nilai secret tidak pernah dikirim ke browser).</p>
        </div>
        <button class="btn btn-sm btn-mint" id="btn-int-check">Tes Semua Koneksi</button>
      </div>
      <div class="grid-2 mt-12">
        <div class="field" style="margin-bottom:0;"><label>URL Cloudflare Worker API</label><input class="input" id="inp-api-base" value="${esc(getApiBase())}" /></div>
        <div class="row" style="align-items:end;"><button class="btn btn-blue" id="btn-save-api-base">Simpan Endpoint</button></div>
      </div>
    </div>

    <div class="glass card mt-12">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Binding</th><th>Tipe</th><th>Status</th><th>Fungsi</th></tr></thead>
          <tbody>
            ${bindings.map((b) => `
              <tr>
                <td><code>${esc(b.key)}</code>${b.required ? ` <span class="pill pill-butter">Wajib</span>` : ""}</td>
                <td>${esc(b.type)}</td>
                <td><span class="pill ${b.configured === true ? "sync-ok" : b.configured === false ? "sync-err" : ""}">${b.configured === true ? "Terpasang" : b.configured === false ? "Belum diset" : "Cek dulu"}</span></td>
                <td>${esc(b.desc)}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <p class="muted mt-12">Snippet integrasi live untuk <code>index.html</code> website-ianfinance:</p>
      <pre class="code-box">&lt;script src="./public-sync/brand-sync.js" data-api="${esc(getApiBase())}" defer&gt;&lt;/script&gt;</pre>
    </div>
  `;

  container.querySelector("#btn-save-api-base").addEventListener("click", () => {
    setApiBase(container.querySelector("#inp-api-base").value);
    toast("Endpoint Worker disimpan!", "ok");
  });

  container.querySelector("#btn-int-check").addEventListener("click", async () => {
    try {
      state.integrations = await API.integrations();
      toast("Diagnostik binding selesai!", "ok");
      renderIntegrations(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  });
}

export function renderTeamAndAudit(container, state, ctx) {
  const canAccounts = hasRole(state.user, "owner");
  const canSessions = hasRole(state.user, "super_admin");
  const accounts = state.accounts || [];
  const sessions = state.sessions || [];
  const logs = state.auditLogs || [];

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Tim Admin, RBAC &amp; Audit Log</h2>
          <p class="card-desc">Akses berjenjang: Owner → Super Admin → Admin → Staff.</p>
        </div>
        <button class="btn btn-sm btn-mint" id="btn-team-refresh">Muat Ulang</button>
      </div>
    </div>

    <div class="glass card mt-12">
      <h3 class="card-title">Matrix Izin Role</h3>
      <div class="table-wrap mt-8">
        <table class="data-table">
          <thead><tr><th>Fitur</th><th>Staff</th><th>Admin</th><th>Super Admin</th><th>Owner</th></tr></thead>
          <tbody>
            ${RBAC_MATRIX.map((r) => `<tr><td>${esc(r.feature)}</td><td>${r.staff ? "✅" : "—"}</td><td>${r.admin ? "✅" : "—"}</td><td>${r.super_admin ? "✅" : "—"}</td><td>${r.owner ? "✅" : "—"}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>

    ${canAccounts ? `
    <div class="glass card mt-12">
      <h3 class="card-title">Tambah Akun Admin Baru</h3>
      <div class="grid-4 mt-8">
        <input class="input" id="acc-user" placeholder="username" />
        <input class="input" id="acc-name" placeholder="Nama tampil" />
        <select class="select" id="acc-role"><option value="staff">staff</option><option value="admin">admin</option><option value="super_admin">super_admin</option><option value="owner">owner</option></select>
        <input class="input" type="password" id="acc-pass" placeholder="Password min 8 karakter" />
      </div>
      <button class="btn btn-mint mt-8" id="btn-acc-create">Buat Akun</button>
      <div class="table-wrap mt-12">
        <table class="data-table">
          <thead><tr><th>Username</th><th>Role</th><th>Status</th><th>Login Terakhir</th></tr></thead>
          <tbody>${accounts.map((a) => `<tr><td><strong>${esc(a.username)}</strong><div class="muted">${esc(a.display_name)}</div></td><td><span class="pill pill-blue">${esc(a.role)}</span></td><td>${a.is_active ? "Aktif" : "Nonaktif"}</td><td>${timeAgo(a.last_login_at)}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">Belum ada akun DB (login awal pakai admin_secret).</td></tr>`}</tbody>
        </table>
      </div>
    </div>` : ""}

    ${canSessions ? `
    <div class="glass card mt-12">
      <h3 class="card-title">Sesi Aktif (${sessions.filter((s) => !s.is_revoked).length})</h3>
      <div class="table-wrap mt-8">
        <table class="data-table">
          <thead><tr><th>User</th><th>IP</th><th>Aktivitas</th><th>Aksi</th></tr></thead>
          <tbody>${sessions.slice(0, 12).map((s) => `<tr><td><strong>${esc(s.subject_username)}</strong> (${esc(s.subject_role)})</td><td><code>${esc(s.ip_address || "-")}</code></td><td>${timeAgo(s.last_seen_at)}</td><td>${s.is_revoked ? `<span class="muted">Dicabut</span>` : `<button class="btn btn-sm btn-danger" data-revoke="${esc(s.id)}">Cabut</button>`}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    </div>` : ""}

    <div class="glass card mt-12">
      <h3 class="card-title">Audit Log Terbaru</h3>
      <div class="table-wrap mt-8">
        <table class="data-table">
          <thead><tr><th>Waktu</th><th>Aktor</th><th>Aksi</th><th>Ringkasan</th></tr></thead>
          <tbody>${logs.slice(0, 25).map((l) => `<tr><td>${timeAgo(l.created_at)}</td><td><strong>${esc(l.actor_username)}</strong><div class="muted">${esc(l.actor_role)}</div></td><td><code>${esc(l.action)}</code></td><td>${esc(l.summary)}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">Belum ada log.</td></tr>`}</tbody>
        </table>
      </div>
    </div>
  `;

  const reload = async () => {
    try {
      const [a, s, l] = await Promise.all([
        canAccounts ? API.accounts().catch(() => ({ accounts: [] })) : { accounts: [] },
        canSessions ? API.sessions().catch(() => ({ sessions: [] })) : { sessions: [] },
        hasRole(state.user, "admin") ? API.auditLogs().catch(() => ({ logs: [] })) : { logs: [] },
      ]);
      state.accounts = a.accounts || [];
      state.sessions = s.sessions || [];
      state.auditLogs = l.logs || [];
      renderTeamAndAudit(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  };

  container.querySelector("#btn-team-refresh").addEventListener("click", reload);
  const createBtn = container.querySelector("#btn-acc-create");
  if (createBtn) {
    createBtn.addEventListener("click", async () => {
      try {
        await API.createAccount({
          username: container.querySelector("#acc-user").value.trim(),
          display_name: container.querySelector("#acc-name").value.trim(),
          role: container.querySelector("#acc-role").value,
          password: container.querySelector("#acc-pass").value,
        });
        toast("Akun baru berhasil dibuat!", "ok");
        reload();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }
  container.querySelectorAll("[data-revoke]").forEach((b) =>
    b.addEventListener("click", async () => {
      try {
        await API.revokeSession(b.getAttribute("data-revoke"));
        toast("Sesi dicabut.", "ok");
        reload();
      } catch (err) {
        toast(err.message, "err");
      }
    })
  );
}
