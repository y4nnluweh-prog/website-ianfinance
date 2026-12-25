/**
 * Core utilities, default Single Source of Truth config, RBAC matrix,
 * sanitizer, JSON diff engine, and UI feedback helpers.
 */

export const DEFAULT_API_BASE = "https://ian-fintech-admin-api.y4nnluweh.workers.dev";
export const LIVE_WEBSITE_URL = "https://y4nnluweh-prog.github.io/website-ianfinance/";

export const STORAGE_KEYS = {
  API_BASE: "ian_mcp_api_base",
  TOKEN: "ian_mcp_session_token",
  USER: "ian_mcp_session_user",
  DRAFT: "ian_mcp_local_draft_v5",
  PUBLISHED: "ian_mcp_local_published_v5",
  DIRTY: "ian_mcp_dirty_flag",
};

export const ROLE_LEVEL = { staff: 1, admin: 2, super_admin: 3, owner: 4 };

export const RBAC_MATRIX = [
  { feature: "Lihat Dashboard & Kotak Saran", staff: true, admin: true, super_admin: true, owner: true },
  { feature: "Update status tiket Kotak Saran", staff: true, admin: true, super_admin: true, owner: true },
  { feature: "Edit Visual & Form (Simpan Draft)", staff: true, admin: true, super_admin: true, owner: true },
  { feature: "Upload & hapus media R2", staff: false, admin: true, super_admin: true, owner: true },
  { feature: "Publish Draft ke Website Live", staff: false, admin: true, super_admin: true, owner: true },
  { feature: "Test Ping Bot Telegram & Audit Log", staff: false, admin: true, super_admin: true, owner: true },
  { feature: "Rollback versi & Hapus tiket", staff: false, admin: false, super_admin: true, owner: true },
  { feature: "Edit file GitHub, Trigger Deploy & Webhook", staff: false, admin: false, super_admin: true, owner: true },
  { feature: "Kelola akun tim Admin & Role", staff: false, admin: false, super_admin: false, owner: true },
];

export const DEFAULT_SITE_CONFIG = {
  schemaVersion: "5.0.0",
  meta: { version: 1, status: "draft", updatedAt: new Date().toISOString(), updatedBy: "lokal" },
  branding: {
    name: "IAN Fintech",
    shortName: "IAN",
    tagline: "Catat duit harian jadi gampang, rapi, dan anti ribet.",
    logoUrl: "",
    faviconUrl: "",
    ogImageUrl: "",
    developerName: "Ian",
    developerHandle: "@ianabcd",
    botHandle: "@IANFintechBot",
    notifyBotHandle: "@IANFintechNotifyBot",
    websiteUrl: "https://y4nnluweh-prog.github.io/website-ianfinance/",
    apkDemoUrl: "https://y4nnluweh-prog.github.io/IAN-Finance-apk/",
    apkDownloadUrl: "https://github.com/y4nnluweh-prog/IAN-Finance-apk",
    repoUrl: "https://github.com/y4nnluweh-prog/website-ianfinance",
  },
  theme: {
    preset: "liquid-glass-mint",
    mint: "#34D399",
    babyBlue: "#7DD3FC",
    butterYellow: "#FDE68A",
    creamWhite: "#FFFDF7",
    softLavender: "#C4B5FD",
    darkNavy: "#14213D",
    glassBlurPx: 22,
    glassOpacity: 0.72,
    borderRadiusPx: 22,
    outlineWidthPx: 2,
    motionStyle: "ios-spring",
    fontScale: 1,
  },
  navigation: [
    { label: "Fitur", href: "#fitur", visible: true, badge: "" },
    { label: "Live Demo", href: "#demo", visible: true, badge: "Baru" },
    { label: "Galeri", href: "#galeri", visible: true, badge: "" },
    { label: "FAQ", href: "#faq", visible: true, badge: "" },
    { label: "Kotak Saran", href: "#saran", visible: true, badge: "" },
  ],
  hero: {
    badge: "Web App • Android APK • Bot Telegram",
    headline: "Uang keluar masuk rapi otomatis, tinggal foto struk beres.",
    subheadline:
      "IAN Fintech bantuin kamu nyatet pemasukan & pengeluaran pakai scan struk Gemini AI, terkunci aman dengan PIN + sidik jari, tetap jalan offline, dan nyambung langsung ke Telegram.",
    primaryCtaLabel: "Coba Live Demo",
    primaryCtaUrl: "https://y4nnluweh-prog.github.io/IAN-Finance-apk/",
    secondaryCtaLabel: "Chat @IANFintechBot",
    secondaryCtaUrl: "https://t.me/IANFintechBot",
  },
  stats: [
    { label: "Kategori Keuangan", value: "12", suffix: "+" },
    { label: "Mode Kunci Ganda", value: "2", suffix: "x" },
    { label: "Jalan Tanpa Sinyal", value: "100", suffix: "%" },
    { label: "Format Backup Aman", value: "JSON", suffix: "" },
  ],
  sections: [
    { id: "hero", title: "Hero Banner", visible: true, order: 1 },
    { id: "stats", title: "Statistik Ringkas", visible: true, order: 2 },
    { id: "fitur", title: "Fitur Utama", visible: true, order: 3 },
    { id: "demo", title: "Live Demo iPhone", visible: true, order: 4 },
    { id: "galeri", title: "Galeri Layar", visible: true, order: 5 },
    { id: "testimoni", title: "Kata Pengguna", visible: true, order: 6 },
    { id: "faq", title: "FAQ", visible: true, order: 7 },
    { id: "saran", title: "Kotak Saran", visible: true, order: 8 },
  ],
  features: [
    { title: "Scan Struk AI Otomatis", desc: "Foto nota belanja, Gemini AI langsung baca nominal, tanggal, dan kategorinya.", tag: "AI", visible: true },
    { title: "12 Kategori Siap Pakai", desc: "Dari makan, jajan, transport, sampai tabungan — langsung tertata rapi.", tag: "Rapi", visible: true },
    { title: "PIN 6 Digit + Sidik Jari", desc: "Catatan keuangan tetap privat meski HP dipinjam teman.", tag: "Aman", visible: true },
    { title: "Offline Mode & Backup JSON", desc: "Tetap lancar catat di mana saja, export & restore data kapan pun.", tag: "Cepat", visible: true },
    { title: "Notifikasi Real-Time", desc: "Pantau pengingat harian dan laporan transaksi tanpa ketinggalan.", tag: "Live", visible: true },
    { title: "Nyambung @IANFintechBot", desc: "Catat pemasukan atau pengeluaran langsung lewat chat Telegram.", tag: "Bot", visible: true },
  ],
  testimonials: [
    { name: "Raka", role: "Pelajar", quote: "Enak banget tinggal foto struk minimarket, langsung ke-record rapi tanpa ngetik manual." },
    { name: "Nadia", role: "Mahasiswa", quote: "Tampilannya lucu tapi tetap gampang dibaca. Fitur backup JSON bikin tenang kalau ganti HP." },
  ],
  faq: [
    { q: "Apakah IAN Fintech bisa dipakai tanpa internet?", a: "Bisa banget! Catatan lokal tetap jalan offline, lalu kamu bisa sync atau backup JSON kapan aja." },
    { q: "Aman nggak kalau HP saya dipinjam orang?", a: "Aman, ada kunci ganda PIN 6 digit dan autentikasi sidik jari biometrik." },
    { q: "Bedanya @IANFintechBot dan @IANFintechNotifyBot apa?", a: "@IANFintechBot itu bot utama buat nyatet transaksi harian. @IANFintechNotifyBot khusus kirim notifikasi Kotak Saran dan info panel admin." },
  ],
  footer: {
    copyright: "© 2026 IAN Fintech • Dibuat oleh @ianabcd",
    note: "Data tersimpan aman & bisa di-backup kapan aja.",
  },
  seo: {
    title: "IAN Fintech — Aplikasi Keuangan Pribadi Pintar & Simpel",
    description: "Catat keuangan harian lebih santai dengan scan struk Gemini AI, 12 kategori rapi, PIN & sidik jari, offline mode, backup JSON, dan bot Telegram.",
    keywords: "IAN Fintech, IAN Finance, aplikasi keuangan pribadi, scan struk AI, bot telegram keuangan",
    robots: "index, follow",
  },
  behavior: {
    maintenanceMode: false,
    maintenanceMessage: "Sebentar ya, website lagi kami rapihin dikit. Balik bentar lagi!",
    announcementEnabled: false,
    announcementText: "Update baru! Scan struk AI sekarang makin cepat dan rapi.",
    announcementUrl: "#fitur",
    enableLiveDemoFrame: true,
    enableFeedbackForm: true,
    enableScrollAnimations: true,
    autoPublishToGithub: true,
    notifyTelegramOnPublish: true,
    notifyTelegramOnTicket: true,
  },
  bots: {
    notifyBotHandle: "@IANFintechNotifyBot",
    mainBotHandle: "@IANFintechBot",
    notifyEvents: {
      feedbackTicket: true,
      publishLive: true,
      rollback: true,
      loginAlert: true,
      deployStatus: true,
    },
  },
};

export function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function esc(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function safeUrl(raw) {
  if (!raw || typeof raw !== "string") return "";
  const t = raw.trim();
  if (/^(https?:\/\/|\.\/|\.\.\/|\/|#)/i.test(t)) return t;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|x-icon);base64,/i.test(t)) return t;
  return "";
}

export function hasRole(user, minRole) {
  if (!user) return false;
  return (ROLE_LEVEL[user.role] || 0) >= (ROLE_LEVEL[minRole] || 99);
}

export function formatBytes(n) {
  const num = Number(n || 0);
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export function timeAgo(iso) {
  if (!iso) return "-";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "-";
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return "baru aja";
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`;
  return new Date(ts).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export function flattenDiff(liveObj, draftObj, prefix = "") {
  const diffs = [];
  const keys = new Set([...Object.keys(liveObj || {}), ...Object.keys(draftObj || {})]);
  for (const k of keys) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (
      path === "meta.updatedAt" ||
      path === "meta.updatedBy" ||
      path === "meta.version" ||
      path === "meta.status"
    ) continue;
    const a = liveObj ? liveObj[k] : undefined;
    const b = draftObj ? draftObj[k] : undefined;
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
      diffs.push(...flattenDiff(a, b, path));
    } else if (a === undefined) {
      diffs.push({ type: "add", path, before: undefined, after: b });
    } else if (b === undefined) {
      diffs.push({ type: "del", path, before: a, after: undefined });
    } else {
      diffs.push({ type: "mod", path, before: a, after: b });
    }
  }
  return diffs;
}

export function toast(msg, kind = "ok", ms = 3400) {
  let stack = document.getElementById("toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "toast-stack";
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(-8px)";
    el.style.transition = "all 0.2s ease";
    setTimeout(() => el.remove(), 220);
  }, ms);
}

export function downloadFile(filename, content, mime = "application/json") {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

export function readDeep(obj, dotPath) {
  return dotPath.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : undefined), obj);
}

export function writeDeep(obj, dotPath, value) {
  const keys = dotPath.split(".");
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
    cur = cur[k];
  }
  cur[keys[keys.length - 1]] = value;
}

export const MASCOT_SVG = `
<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="10" y="9" width="44" height="46" rx="12" fill="#FFFDF7" stroke="#14213D" stroke-width="3.5"/>
  <rect x="10" y="9" width="10" height="46" rx="5" fill="#7DD3FC" stroke="#14213D" stroke-width="3.5"/>
  <circle cx="33" cy="28" r="2.6" fill="#14213D"/>
  <circle cx="44" cy="28" r="2.6" fill="#14213D"/>
  <path d="M33.5 35.5C35.8 38.2 41.2 38.2 43.5 35.5" stroke="#14213D" stroke-width="3" stroke-linecap="round"/>
  <circle cx="49" cy="48" r="9.5" fill="#FDE68A" stroke="#14213D" stroke-width="3"/>
  <text x="49" y="51.5" text-anchor="middle" font-size="9" font-weight="900" fill="#14213D" font-family="sans-serif">Rp</text>
</svg>`;
