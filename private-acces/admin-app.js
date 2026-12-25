/**
 * ============================================================================
 * IAN FINTECH MASTER CONTROL PANEL v5.0.3 — Main Application Engine
 * ============================================================================
 */
import {
  DEFAULT_SITE_CONFIG,
  STORAGE_KEYS,
  MASCOT_SVG,
  clone,
  esc,
  timeAgo,
  toast,
  hasRole,
  flattenDiff,
} from "./modules/core.js";
import {
  API,
  getApiBase,
  setApiBase,
  getToken,
  setSession,
  getStoredUser,
  clearSession,
} from "./modules/api.js";
import { renderVisualEditor, renderFormEditor } from "./modules/editors.js";
import { renderSyncCenter, renderMediaLibrary } from "./modules/sync-media.js";
import { renderInbox, renderBotsManager } from "./modules/bots-inbox.js";
import { renderGithubOps, renderIntegrations, renderTeamAndAudit } from "./modules/github-ops.js";

const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  sliders: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>`,
  sync: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>`,
  inbox: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 4h16v12h-5l-3 3-3-3H4z"/></svg>`,
  bot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="4"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/></svg>`,
  git: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7M8.5 6H15a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3H8.5"/></svg>`,
  plug: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7v4M15 7v4M7 11h10v3a5 5 0 0 1-10 0v-3Z"/><path d="M12 19v3"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 19a5 5 0 0 1 5.5-4"/></svg>`,
  cog: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>`,
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>`,
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Beranda Kontrol", short: "Beranda", icon: "home", group: "Utama" },
  { id: "visual", label: "Visual Editor", short: "Visual", icon: "eye", group: "Konten & Desain" },
  { id: "editor", label: "Form Editor", short: "Editor", icon: "sliders", group: "Konten & Desain" },
  { id: "media", label: "Media R2", short: "Media", icon: "image", group: "Konten & Desain" },
  { id: "sync", label: "Sync & Versi", short: "Sync", icon: "sync", group: "Konten & Desain" },
  { id: "inbox", label: "Kotak Saran", short: "Saran", icon: "inbox", group: "Komunikasi" },
  { id: "bots", label: "Bot Telegram", short: "Bot TG", icon: "bot", group: "Komunikasi" },
  { id: "github", label: "GitHub & Deploy", short: "GitHub", icon: "git", group: "Sistem" },
  { id: "integrations", label: "Pusat Integrasi", short: "Integrasi", icon: "plug", group: "Sistem" },
  { id: "team", label: "Tim & Audit Log", short: "Tim", icon: "users", group: "Sistem" },
  { id: "settings", label: "Pengaturan", short: "Setting", icon: "cog", group: "Sistem" },
];

const HOME_RING_CIRCUMFERENCE = 2 * Math.PI * 18;
let homeClockTimer = null;
let lastHomeSecNum = -1;

function resolveIndonesianTimeZone() {
  try {
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (localTz === "Asia/Jayapura") return "Asia/Jayapura";
    if (localTz === "Asia/Makassar" || localTz === "Asia/Ujung_Pandang") return "Asia/Makassar";
    if (localTz === "Asia/Jakarta" || localTz === "Asia/Pontianak") return "Asia/Jakarta";
  } catch {}

  const offsetMin = -new Date().getTimezoneOffset();
  if (offsetMin === 540) return "Asia/Jayapura";
  if (offsetMin === 480) return "Asia/Makassar";
  if (offsetMin === 420) return "Asia/Jakarta";
  return "Asia/Jakarta";
}

function getGreetingMeta(hour) {
  if (hour >= 4 && hour < 11) return { greeting: "Selamat Pagi", phase: "Pagi", orb: "🌅" };
  if (hour >= 11 && hour < 15) return { greeting: "Selamat Siang", phase: "Siang", orb: "☀️" };
  if (hour >= 15 && hour < 18) return { greeting: "Selamat Sore", phase: "Sore", orb: "🌇" };
  return { greeting: "Selamat Malam", phase: "Malam", orb: "🌙" };
}

function cleanUsername(raw) {
  let name = String(raw || "").trim();
  if (!name) return "";
  if (name.includes("@")) name = name.split("@")[0].trim();
  name = name.replace(/\s*\((owner|super[_\s-]?admin|admin|staff)\)\s*$/i, "").trim();
  return name;
}

function getGreetingUsername() {
  const u = state.user;
  return (
    cleanUsername(u?.username) ||
    cleanUsername(u?.email) ||
    cleanUsername(u?.displayName) ||
    cleanUsername(u?.name) ||
    "Admin"
  );
}

function getRingOffset(secNum) {
  return HOME_RING_CIRCUMFERENCE * (1 - (secNum + 1) / 60);
}

const HOME_TZ = resolveIndonesianTimeZone();
const HOME_TIME_FMT = new Intl.DateTimeFormat("id-ID", {
  timeZone: HOME_TZ,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});
const HOME_WEEKDAY_FMT = new Intl.DateTimeFormat("id-ID", {
  timeZone: HOME_TZ,
  weekday: "long",
});
const HOME_DAY_FMT = new Intl.DateTimeFormat("id-ID", {
  timeZone: HOME_TZ,
  day: "numeric",
});
const HOME_MONTH_YEAR_FMT = new Intl.DateTimeFormat("id-ID", {
  timeZone: HOME_TZ,
  month: "long",
  year: "numeric",
});

function getHomeTimeSnapshot() {
  const now = new Date();
  const tParts = HOME_TIME_FMT.formatToParts(now);
  const getT = (type) => tParts.find((p) => p.type === type)?.value || "00";

  let hh = getT("hour").replace(/\D/g, "").padStart(2, "0").slice(-2);
  if (hh === "24") hh = "00";
  const mm = getT("minute").replace(/\D/g, "").padStart(2, "0").slice(-2);
  const ss = getT("second").replace(/\D/g, "").padStart(2, "0").slice(-2);
  const hourNum = Number(hh);
  const secNum = Number(ss);
  const meta = getGreetingMeta(hourNum);

  const weekday = HOME_WEEKDAY_FMT.format(now).toUpperCase();
  const day = HOME_DAY_FMT.format(now);
  const monthYear = HOME_MONTH_YEAR_FMT.format(now);

  return {
    hh,
    mm,
    ss,
    secNum,
    greeting: meta.greeting,
    phase: meta.phase,
    orb: meta.orb,
    weekday,
    day,
    monthYear,
  };
}

function animateClockDigit(el, nextChar) {
  if (!el || el.textContent === nextChar) return;
  el.textContent = nextChar;
  el.classList.remove("is-roll");
  void el.offsetWidth;
  el.classList.add("is-roll");
}

function removeStaticHomeHero() {
  const staticHero = document.getElementById("home-hero-widget");
  if (staticHero) staticHero.remove();
}

function updateHomeHeroClockDOM(container) {
  const root = container || document.getElementById("main-view") || document;
  const greetingEl = root.querySelector("#homeGreeting");
  const phaseOrbEl = root.querySelector("#homePhaseOrb");
  const phaseLabelEl = root.querySelector("#clkPhaseLabel");
  const secRingEl = root.querySelector("#clkSecRing");
  const h1 = root.querySelector("#clkH1");
  const h2 = root.querySelector("#clkH2");
  const m1 = root.querySelector("#clkM1");
  const m2 = root.querySelector("#clkM2");
  const s1 = root.querySelector("#clkS1");
  const s2 = root.querySelector("#clkS2");
  const calWeekday = root.querySelector("#calWeekday");
  const calDay = root.querySelector("#calDay");
  const calMonthYear = root.querySelector("#calMonthYear");

  if (!greetingEl || !document.body.contains(greetingEl)) {
    stopHomeClockLoop();
    return;
  }

  const snap = getHomeTimeSnapshot();
  const username = getGreetingUsername();
  const nextGreeting = `${snap.greeting}, ${username}!`;
  const nextPhase = `${snap.phase} • Live`;

  if (greetingEl.textContent !== nextGreeting) greetingEl.textContent = nextGreeting;
  if (phaseOrbEl && phaseOrbEl.textContent !== snap.orb) phaseOrbEl.textContent = snap.orb;
  if (phaseLabelEl && phaseLabelEl.textContent !== nextPhase) phaseLabelEl.textContent = nextPhase;

  animateClockDigit(h1, snap.hh[0]);
  animateClockDigit(h2, snap.hh[1]);
  animateClockDigit(m1, snap.mm[0]);
  animateClockDigit(m2, snap.mm[1]);
  animateClockDigit(s1, snap.ss[0]);
  animateClockDigit(s2, snap.ss[1]);

  if (secRingEl) {
    if (snap.secNum === 0 && lastHomeSecNum === 59) {
      secRingEl.style.transition = "none";
      secRingEl.style.strokeDashoffset = HOME_RING_CIRCUMFERENCE.toFixed(2);
      void secRingEl.getBoundingClientRect();
      secRingEl.style.transition = "";
    }
    secRingEl.style.strokeDashoffset = getRingOffset(snap.secNum).toFixed(2);
  }
  lastHomeSecNum = snap.secNum;

  if (calWeekday && calWeekday.textContent !== snap.weekday) calWeekday.textContent = snap.weekday;
  if (calDay && calDay.textContent !== snap.day) calDay.textContent = snap.day;
  if (calMonthYear && calMonthYear.textContent !== snap.monthYear) calMonthYear.textContent = snap.monthYear;
}

function stopHomeClockLoop() {
  if (homeClockTimer) {
    clearTimeout(homeClockTimer);
    homeClockTimer = null;
  }
}

function scheduleHomeClockTick() {
  stopHomeClockLoop();
  const delay = 1000 - (Date.now() % 1000) + 15;
  homeClockTimer = setTimeout(() => {
    if (state.currentTab !== "dashboard" || document.hidden) {
      stopHomeClockLoop();
      return;
    }
    updateHomeHeroClockDOM();
    scheduleHomeClockTick();
  }, delay);
}

function startHomeClockLoop() {
  stopHomeClockLoop();
  updateHomeHeroClockDOM();
  if (!document.hidden && state.currentTab === "dashboard") {
    scheduleHomeClockTick();
  }
}

const state = {
  user: getStoredUser(),
  currentTab: "dashboard",
  editorSubTab: "branding",
  previewViewport: "mobile",
  selectedEditPath: "hero.headline",
  draftConfig: loadLocalJson(STORAGE_KEYS.DRAFT) || clone(DEFAULT_SITE_CONFIG),
  publishedConfig: loadLocalJson(STORAGE_KEYS.PUBLISHED) || clone(DEFAULT_SITE_CONFIG),
  liveVersion: 1,
  dirty: localStorage.getItem(STORAGE_KEYS.DIRTY) === "1",
  overview: null,
  integrations: null,
  versions: [],
  mediaItems: [],
  mediaFolder: "",
  tickets: [],
  inboxStatus: "",
  inboxCat: "",
  botStatus: {},
  ghPath: "",
  ghItems: [],
  ghFile: null,
  ghRuns: [],
  ghCommits: [],
  accounts: [],
  sessions: [],
  auditLogs: [],
  notifications: [],
};

function loadLocalJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function normalizeBindings(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((b) => ({
        key: String(b?.key || ""),
        configured: Boolean(b?.configured),
      }))
      .filter((b) => b.key);
  }
  if (raw && typeof raw === "object") {
    return Object.entries(raw).map(([key, val]) => ({
      key,
      configured: Boolean(val),
    }));
  }
  return [];
}

function normalizeOverview(ov) {
  if (!ov || typeof ov !== "object") return null;
  const sum = ov.summary || ov.counts || {};
  const rawBindings = ov.integrations?.bindings ?? ov.bindings ?? [];
  return {
    ...ov,
    activeVersion: ov.activeVersion ?? sum.publishedVersion ?? state.liveVersion ?? 1,
    counts: {
      ticketsNew: sum.ticketsNew ?? sum.feedbackNew ?? 0,
      ticketsTotal: sum.ticketsTotal ?? sum.feedbackTotal ?? 0,
      mediaCount: sum.mediaCount ?? 0,
      versionsCount: sum.versionsCount ?? 0,
    },
    integrations: {
      ...(ov.integrations || {}),
      bindings: normalizeBindings(rawBindings),
    },
    recentAudit: Array.isArray(ov.recentAudit) ? ov.recentAudit : [],
  };
}

function updateSyncPill() {
  const pill = document.getElementById("global-sync-pill");
  const txt = document.getElementById("global-sync-text");
  if (!pill || !txt) return;
  pill.classList.remove("sync-ok", "sync-warn", "sync-err");
  if (state.dirty) {
    pill.classList.add("sync-warn");
    txt.textContent = "Draft Lokal";
  } else {
    pill.classList.add("sync-ok");
    txt.textContent = `Live v${state.liveVersion || 1}`;
  }
}

function markDirty() {
  state.dirty = true;
  localStorage.setItem(STORAGE_KEYS.DIRTY, "1");
  localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(state.draftConfig));
  updateSyncPill();
}

function clearDirty() {
  state.dirty = false;
  localStorage.removeItem(STORAGE_KEYS.DIRTY);
  localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(state.draftConfig));
  localStorage.setItem(STORAGE_KEYS.PUBLISHED, JSON.stringify(state.publishedConfig));
  updateSyncPill();
}

async function saveDraft() {
  localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(state.draftConfig));
  try {
    await API.saveDraft(state.draftConfig, "Update dari Control Panel");
    toast("Sip! Draft berhasil kesimpan ke Supabase.", "ok");
    updateSyncPill();
  } catch (err) {
    toast(`Tersimpan di draft lokal HP/browser dulu (${err.message}).`, "warn", 4600);
  }
}

async function publishLive(summary = "") {
  if (!hasRole(state.user, "admin")) {
    return toast("Akses ditolak: Publish butuh role minimal Admin.", "err");
  }
  const msg =
    summary ||
    prompt("Catatan perubahan buat riwayat versi & notif Telegram:", "Update tampilan & konten IAN Fintech");
  if (msg === null) return;
  try {
    toast("Lagi publish ke Live & sinkron GitHub...", "warn", 2500);
    const res = await API.publish(state.draftConfig, {
      changeSummary: msg,
      syncGithub: state.draftConfig.behavior?.autoPublishToGithub !== false,
      notifyTelegram: state.draftConfig.behavior?.notifyTelegramOnPublish !== false,
    });
    state.liveVersion = res.version ?? state.liveVersion + 1;
    state.publishedConfig = clone(state.draftConfig);
    clearDirty();
    const ghNote = res.githubCommitSha
      ? ` GitHub commit ${res.githubCommitSha.slice(0, 7)}.`
      : res.githubSynced
        ? " GitHub ikut tersinkron."
        : res.githubError
          ? ` (GitHub skip: ${res.githubError})`
          : "";
    toast(`🚀 Publish v${state.liveVersion} sukses!${ghNote}`, "ok", 5000);
    await refreshTabData(state.currentTab);
  } catch (err) {
    toast(`Gagal publish: ${err.message}`, "err", 5200);
  }
}

const ctx = { markDirty, clearDirty, saveDraft, publishLive, navigate };

function renderNavChrome() {
  const sideNav = document.getElementById("sidebar-nav");
  const moreGrid = document.getElementById("more-grid");
  const unreadTickets =
    (state.tickets || []).filter((t) => t.status === "baru").length ||
    state.overview?.counts?.ticketsNew ||
    0;

  let curGroup = "";
  sideNav.innerHTML = NAV_ITEMS.map((item) => {
    const grp = item.group !== curGroup ? `<div class="nav-group-label">${esc(item.group)}</div>` : "";
    curGroup = item.group;
    const badge =
      item.id === "inbox" && unreadTickets > 0
        ? `<span class="nav-pill danger">${unreadTickets}</span>`
        : "";
    return `${grp}<button class="nav-btn ${state.currentTab === item.id ? "active" : ""}" data-nav="${item.id}">${ICONS[item.icon]}<span>${esc(item.label)}</span>${badge}</button>`;
  }).join("");

  moreGrid.innerHTML = NAV_ITEMS.map((item) => `
    <button class="more-tile ${state.currentTab === item.id ? "active" : ""}" data-nav="${item.id}">
      <span style="width:20px;height:20px;display:flex;">${ICONS[item.icon]}</span>
      <span>${esc(item.short)}</span>
    </button>
  `).join("");

  document.querySelectorAll(".dock-btn[data-nav]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-nav") === state.currentTab);
  });
  const dot = document.getElementById("dock-inbox-dot");
  if (dot) dot.classList.toggle("hidden", unreadTickets === 0);

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.onclick = () => {
      document.getElementById("more-sheet").classList.add("hidden");
      navigate(btn.getAttribute("data-nav"));
    };
  });
}

function renderDashboard(container) {
  const ov = state.overview || {};
  const counts = ov.counts || {};
  const ints = normalizeBindings(ov.integrations?.bindings ?? ov.bindings ?? []);
  const configuredCount = ints.filter((b) => b.configured).length;
  const diffs = flattenDiff(state.publishedConfig || {}, state.draftConfig || {}).length;
  const audit = ov.recentAudit || [];
  const snap = getHomeTimeSnapshot();
  const username = getGreetingUsername();
  const initialRingOffset = getRingOffset(snap.secNum).toFixed(2);
  lastHomeSecNum = snap.secNum;

  // Hapus duplikat widget statis dari admin.html agar tidak bentrok ID & timer
  removeStaticHomeHero();

  container.innerHTML = `
    <section class="home-hero-glass" aria-label="Beranda Admin Panel" style="margin:0 0 16px;">
      <div class="home-hero-sheen" aria-hidden="true"></div>

      <div class="home-hero-copy">
        <div class="home-greeting-row">
          <span class="home-phase-orb" id="homePhaseOrb" aria-hidden="true">${esc(snap.orb)}</span>
          <h2 class="home-greeting" id="homeGreeting">${esc(snap.greeting)}, ${esc(username)}!</h2>
        </div>
        <p class="home-desc">
          Ini adalah <strong>Master Control Panel IAN Fintech</strong> untuk mengatur isi website,
          ganti logo dan tampilan lewat Visual Editor, kelola media R2, pantau Kotak Saran,
          sampai sinkronisasi dan publish ke <strong>y4nnluweh-prog.github.io/website-ianfinance/</strong>.
        </p>
        <div class="row mt-12">
          <button class="btn btn-mint" id="dash-go-visual">Buka Visual Editor</button>
          <button class="btn btn-blue" id="dash-refresh">Cek Server</button>
        </div>
      </div>

      <div class="home-hero-widgets">
        <div class="ios-clock-widget" aria-label="Jam saat ini">
          <div class="clk-ring-wrap" aria-hidden="true">
            <svg class="clk-sec-ring" viewBox="0 0 44 44">
              <circle class="clk-ring-track" cx="22" cy="22" r="18"></circle>
              <circle class="clk-ring-progress" id="clkSecRing" cx="22" cy="22" r="18" style="stroke-dashoffset:${initialRingOffset};"></circle>
            </svg>
            <span class="clk-live-dot"></span>
          </div>
          <div class="clk-readout">
            <div class="ios-clock-digits" id="homeClock" aria-live="off">
              <span class="clk-digit" id="clkH1">${esc(snap.hh[0])}</span>
              <span class="clk-digit" id="clkH2">${esc(snap.hh[1])}</span>
              <span class="clk-colon" aria-hidden="true">:</span>
              <span class="clk-digit" id="clkM1">${esc(snap.mm[0])}</span>
              <span class="clk-digit" id="clkM2">${esc(snap.mm[1])}</span>
              <span class="clk-colon is-sec" aria-hidden="true">:</span>
              <span class="clk-digit is-sec" id="clkS1">${esc(snap.ss[0])}</span>
              <span class="clk-digit is-sec" id="clkS2">${esc(snap.ss[1])}</span>
            </div>
            <span class="clk-sub-line" id="clkPhaseLabel">${esc(snap.phase)} • Live</span>
          </div>
        </div>

        <aside class="ios-cal-widget" aria-label="Kalender hari ini">
          <div class="ios-cal-gloss" aria-hidden="true"></div>
          <div class="ios-cal-head" id="calWeekday">${esc(snap.weekday)}</div>
          <div class="ios-cal-body">
            <div class="ios-cal-day" id="calDay">${esc(snap.day)}</div>
            <div class="ios-cal-meta" id="calMonthYear">${esc(snap.monthYear)}</div>
            <span class="ios-cal-today">
              <i class="ios-today-dot" aria-hidden="true"></i>
              Hari ini
            </span>
          </div>
        </aside>
      </div>
    </section>

    <div class="grid-4 mt-12">
      <div class="glass kpi-card"><div class="kpi-label">Tiket Saran Baru</div><div class="kpi-value">${counts.ticketsNew ?? 0}</div><div class="kpi-foot">Total ${counts.ticketsTotal ?? 0} pesan</div></div>
      <div class="glass kpi-card"><div class="kpi-label">Versi Live</div><div class="kpi-value">v${state.liveVersion || 0}</div><div class="kpi-foot">${diffs ? `${diffs} perubahan draft` : "Sudah sinkron"}</div></div>
      <div class="glass kpi-card"><div class="kpi-label">Media di R2</div><div class="kpi-value">${counts.mediaCount ?? 0}</div><div class="kpi-foot">Bucket media_bucket</div></div>
      <div class="glass kpi-card"><div class="kpi-label">Binding Siap</div><div class="kpi-value">${ints.length ? `${configuredCount}/${ints.length}` : "-"}</div><div class="kpi-foot">Cloudflare Secrets</div></div>
    </div>

    <div class="grid-2 mt-12">
      <div class="glass card">
        <h3 class="card-title">Aksi Cepat</h3>
        <div class="grid-2 mt-12">
          <button class="btn btn-mint" data-qnav="editor">✏️ Edit Konten &amp; Tema</button>
          <button class="btn btn-blue" data-qnav="media">🖼️ Upload Logo R2</button>
          <button class="btn btn-butter" data-qnav="bots">🤖 Tes Bot Telegram</button>
          <button class="btn btn-lavender" data-qnav="github">🚀 Trigger Deploy</button>
        </div>
      </div>

      <div class="glass card">
        <div class="between"><h3 class="card-title">Aktivitas Terbaru</h3><button class="btn btn-sm btn-ghost" data-qnav="team">Semua Log</button></div>
        <div class="mt-8">
          ${audit.length === 0 ? `<div class="muted">Belum ada log aktivitas dari server (cek koneksi Supabase di menu Integrasi).</div>` :
            audit.slice(0, 5).map((a) => `
              <div class="between" style="padding:7px 0;border-bottom:1px solid rgba(20,33,61,.08);font-size:12.5px;">
                <span><strong>${esc(a.actor_username || a.actor_name || "Admin")}</strong> — ${esc(a.summary || a.action || "Aktivitas")}</span>
                <span class="muted">${timeAgo(a.created_at)}</span>
              </div>`).join("")}
        </div>
      </div>
    </div>

    <div class="glass card mt-12">
      <div class="between"><h3 class="card-title">Status Koneksi Binding Inti</h3><button class="btn btn-sm btn-ghost" data-qnav="integrations">Detail Integrasi</button></div>
      <div class="row mt-12">
        ${ints.length ? ints.map((b) => `<span class="pill ${b.configured ? "sync-ok" : "sync-err"}">${b.configured ? "✅" : "⚠️"} ${esc(b.key)}</span>`).join("") :
          `<span class="muted">Klik “Cek Server” untuk memuat diagnostik real dari Worker API.</span>`}
      </div>
    </div>
  `;

  startHomeClockLoop();

  container.querySelector("#dash-go-visual")?.addEventListener("click", () => navigate("visual"));
  container.querySelector("#dash-refresh")?.addEventListener("click", async () => {
    await hydrateFromServer(true);
    renderCurrentView();
  });
  container.querySelectorAll("[data-qnav]").forEach((b) =>
    b.addEventListener("click", () => navigate(b.getAttribute("data-qnav")))
  );
}

function renderSettings(container) {
  container.innerHTML = `
    <div class="glass-neo card">
      <h2 class="card-title">Pengaturan Panel & Sesi</h2>
      <p class="card-desc">Kelola endpoint Worker, notifikasi internal, dan cache lokal browser/Android.</p>
    </div>
    <div class="grid-2 mt-12">
      <div class="glass card">
        <h3 class="card-title">Sesi Login Saat Ini</h3>
        <div class="item-row mt-12">
          <div><strong>${esc(state.user?.displayName || state.user?.name || state.user?.username)}</strong></div>
          <div class="muted">Role: <code>${esc(state.user?.role)}</code> • Mode: <code>${esc(state.user?.authMode || state.user?.via || "session")}</code></div>
        </div>
        <button class="btn btn-danger mt-8" id="set-logout">Keluar dari Perangkat Ini</button>
      </div>
      <div class="glass card">
        <h3 class="card-title">Endpoint Worker & Draft Lokal</h3>
        <div class="field mt-12"><label>Worker URL</label><input class="input" id="set-api-url" value="${esc(getApiBase())}" /></div>
        <div class="row">
          <button class="btn btn-mint" id="set-save-url">Simpan URL</button>
          <button class="btn btn-butter" id="set-reset-draft">Reset Draft Lokal</button>
        </div>
      </div>
    </div>
    <div class="glass card mt-12">
      <div class="between"><h3 class="card-title">Notifikasi Panel</h3><button class="btn btn-sm btn-ghost" id="set-read-all">Tandai Dibaca</button></div>
      <div class="mt-8">
        ${(state.notifications || []).length === 0 ? `<div class="muted">Tidak ada notifikasi.</div>` :
          state.notifications.slice(0, 12).map((n) => `<div class="item-row" style="margin-bottom:6px;padding:10px 12px;"><strong>${esc(n.title)}</strong> <span class="muted">• ${timeAgo(n.created_at)}</span><div style="font-size:12.5px;margin-top:3px;">${esc(n.body)}</div></div>`).join("")}
      </div>
    </div>
  `;

  container.querySelector("#set-logout").addEventListener("click", () => doLogout(false));
  container.querySelector("#set-save-url").addEventListener("click", () => {
    setApiBase(container.querySelector("#set-api-url").value);
    toast("Endpoint Worker disimpan!", "ok");
  });
  container.querySelector("#set-reset-draft").addEventListener("click", () => {
    if (!confirm("Kembalikan draft lokal ke template default/live?")) return;
    state.draftConfig = clone(state.publishedConfig || DEFAULT_SITE_CONFIG);
    clearDirty();
    toast("Draft lokal direset.", "ok");
  });
  container.querySelector("#set-read-all").addEventListener("click", async () => {
    await API.readAllNotifs?.().catch(() => {});
    toast("Notifikasi ditandai sudah dibaca.", "ok");
  });
}

async function refreshTabData(tab) {
  try {
    if (tab === "dashboard") {
      const ov = await API.overview();
      state.overview = normalizeOverview(ov);
      if (state.overview?.activeVersion) state.liveVersion = state.overview.activeVersion;
    } else if (tab === "sync") {
      const [cfgRes, verRes] = await Promise.all([
        API.getConfig().catch(() => null),
        API.versions().catch(() => ({ versions: [] })),
      ]);
      const published = cfgRes?.published ?? cfgRes?.state?.published_json;
      if (published) {
        state.publishedConfig = published;
        state.liveVersion = cfgRes?.version ?? cfgRes?.state?.published_version ?? state.liveVersion;
      }
      state.versions = verRes?.versions || [];
    } else if (tab === "media") {
      const res = await API.mediaList(state.mediaFolder);
      state.mediaItems = res?.media ?? res?.items ?? [];
    } else if (tab === "inbox") {
      const res = await API.tickets();
      state.tickets = res?.tickets ?? res?.items ?? [];
    } else if (tab === "integrations") {
      state.integrations = await API.integrations();
    } else if (tab === "team") {
      const [a, s, l] = await Promise.all([
        hasRole(state.user, "owner") ? API.accounts().catch(() => ({ accounts: [] })) : { accounts: [] },
        hasRole(state.user, "super_admin") ? API.sessions().catch(() => ({ sessions: [] })) : { sessions: [] },
        hasRole(state.user, "admin") ? API.auditLogs().catch(() => ({ logs: [] })) : { logs: [] },
      ]);
      state.accounts = a?.accounts ?? a?.users ?? [];
      state.sessions = s?.sessions ?? [];
      state.auditLogs = l?.logs ?? [];
    } else if (tab === "settings") {
      const n = await API.notifications?.().catch(() => ({ notifications: [] }));
      state.notifications = n?.notifications ?? [];
    }
  } catch (err) {
    if (err?.code === "UNAUTHORIZED" || err?.status === 401) {
      doLogout(true);
      toast("Sesi habis, silakan login ulang.", "warn");
    } else if (err?.message) {
      toast(err.message, "err", 4200);
    }
  }
}

function renderCurrentView() {
  const container = document.getElementById("main-view");
  const item = NAV_ITEMS.find((n) => n.id === state.currentTab) || NAV_ITEMS[0];
  document.getElementById("topbar-title").textContent = item.label;
  document.getElementById("topbar-sub").textContent = `${state.user?.username || state.user?.name || "owner"} (${state.user?.role || "owner"}) • website-ianfinance`;
  renderNavChrome();
  updateSyncPill();

  if (state.currentTab !== "dashboard") stopHomeClockLoop();

  switch (state.currentTab) {
    case "dashboard": renderDashboard(container); break;
    case "visual": renderVisualEditor(container, state, ctx); break;
    case "editor": renderFormEditor(container, state, ctx); break;
    case "media": renderMediaLibrary(container, state, ctx); break;
    case "sync": renderSyncCenter(container, state, ctx); break;
    case "inbox": renderInbox(container, state, ctx); break;
    case "bots": renderBotsManager(container, state, ctx); break;
    case "github": renderGithubOps(container, state, ctx); break;
    case "integrations": renderIntegrations(container, state, ctx); break;
    case "team": renderTeamAndAudit(container, state, ctx); break;
    case "settings": renderSettings(container); break;
    default: renderDashboard(container);
  }
}

async function navigate(tabId) {
  state.currentTab = tabId;
  renderCurrentView();
  await refreshTabData(tabId);
  if (state.currentTab === tabId) renderCurrentView();
}

async function hydrateFromServer(showToast = false) {
  try {
    const [ov, cfgRes] = await Promise.all([
      API.overview(),
      API.getConfig().catch(() => null),
    ]);
    state.overview = normalizeOverview(ov);
    if (state.overview?.activeVersion) state.liveVersion = state.overview.activeVersion;

    const published = cfgRes?.published ?? cfgRes?.state?.published_json;
    const draft = cfgRes?.draft ?? cfgRes?.state?.draft_json;
    if (published && Object.keys(published).length) {
      state.publishedConfig = published;
      localStorage.setItem(STORAGE_KEYS.PUBLISHED, JSON.stringify(published));
    }
    if (!state.dirty && draft && Object.keys(draft).length) {
      state.draftConfig = draft;
      localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
    }
    if (showToast) toast("Data server berhasil disegarkan!", "ok");
  } catch (err) {
    if (showToast) toast(err.message, "err");
  }
}

function showAppShell() {
  document.getElementById("auth-screen").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");
  const uName = state.user?.displayName || state.user?.name || state.user?.username || "Owner";
  const uRole = state.user?.role || "owner";
  document.getElementById("sidebar-user-name").textContent = uName;
  document.getElementById("sidebar-user-role").textContent = uRole;
  document.getElementById("mobile-user-name").textContent = uName;
  document.getElementById("mobile-user-role").textContent = uRole;
  renderCurrentView();
}

function showAuthScreen() {
  stopHomeClockLoop();
  lastHomeSecNum = -1;
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-screen").classList.remove("hidden");
  document.getElementById("login-api-base").value = getApiBase();
  checkAuthHealth();
}

async function checkAuthHealth() {
  const pill = document.getElementById("auth-health-pill");
  pill.className = "pill pill-blue";
  pill.textContent = "Mengecek Worker...";
  try {
    const h = await API.health();
    pill.className = "pill sync-ok";
    pill.textContent = `Worker v${h.version} Online`;
  } catch {
    pill.className = "pill sync-err";
    pill.textContent = "Worker Belum Terjangkau";
  }
}

async function doLogout(silent = false) {
  if (!silent) await API.logout?.().catch(() => {});
  clearSession();
  state.user = null;
  showAuthScreen();
}

async function init() {
  // Bersihkan hero widget statis bawaan admin.html agar tidak duplikat ID/timer
  removeStaticHomeHero();

  // Inject mascot SVGs & dock icons
  ["auth-mascot", "sidebar-mascot", "topbar-mascot"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = MASCOT_SVG;
  });
  document.querySelectorAll(".dock-ico").forEach((el) => {
    const k = el.getAttribute("data-ico");
    if (ICONS[k]) el.innerHTML = ICONS[k];
  });

  // Pause timer saat tab di background & sinkron ulang saat dibuka kembali
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopHomeClockLoop();
    } else if (state.currentTab === "dashboard" && state.user) {
      startHomeClockLoop();
    }
  });

  // Topbar & Drawer hooks
  document.getElementById("btn-topbar-save").addEventListener("click", () => saveDraft());
  document.getElementById("btn-topbar-publish").addEventListener("click", () => publishLive());
  document.getElementById("btn-logout-desktop").addEventListener("click", () => doLogout(false));
  document.getElementById("btn-logout-mobile").addEventListener("click", () => {
    document.getElementById("more-sheet").classList.add("hidden");
    doLogout(false);
  });
  document.getElementById("btn-open-more").addEventListener("click", () => {
    renderNavChrome();
    document.getElementById("more-sheet").classList.remove("hidden");
  });
  document.getElementById("btn-close-more").addEventListener("click", () => {
    document.getElementById("more-sheet").classList.add("hidden");
  });
  document.getElementById("more-sheet").addEventListener("click", (e) => {
    if (e.target.id === "more-sheet") e.target.classList.add("hidden");
  });

  // Login submit
  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = document.getElementById("login-error");
    const btn = document.getElementById("btn-login-submit");
    errEl.classList.add("hidden");
    const apiInput = document.getElementById("login-api-base").value.trim();
    if (apiInput) setApiBase(apiInput);

    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;
    btn.disabled = true;
    btn.textContent = "Lagi nyambungin...";
    try {
      const res = await API.login(username, password);
      setSession(res.token, res.user);
      state.user = res.user;
      toast(`Selamat datang, ${res.user.displayName || res.user.name || res.user.username}!`, "ok");
      showAppShell();
      await hydrateFromServer(false);
      renderCurrentView();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove("hidden");
    } finally {
      btn.disabled = false;
      btn.textContent = "Masuk ke Panel";
    }
  });

  // Auto-resume existing session
  if (getToken() && state.user) {
    try {
      const me = await API.me();
      state.user = me.user;
      setSession(getToken(), me.user);
      showAppShell();
      await hydrateFromServer(false);
      renderCurrentView();
      return;
    } catch (err) {
      if (err?.code === "UNAUTHORIZED" || err?.status === 401) clearSession();
      else {
        showAppShell();
        toast("Mode offline/Worker sementara belum terjangkau. Draft lokal tetap aman.", "warn", 4500);
        return;
      }
    }
  }
  showAuthScreen();
}

init();