/**
 * =====================================================================
 * IAN FINTECH MASTER CONTROL PANEL — MAIN CONTROLLER (`admin-app.js`)
 * Version: 5.0.0 | Vanilla ES2022 | Mobile-First Android & Desktop
 * ZERO secrets stored in frontend code. Semua kredensial dijaga Worker.
 * =====================================================================
 */
(function () {
  'use strict';

  if (window.__IAN_ADMIN_APP_LOADED__) return;
  window.__IAN_ADMIN_APP_LOADED__ = true;

  const STORAGE_KEYS = {
    apiBase: 'ian_panel_api_base_v5',
    session: 'ian_panel_session_v5',
    localDraft: 'ian_panel_local_draft_v5',
    theme: 'ian_panel_theme_v5'
  };

  const VIEW_META = {
    dashboard: { title: 'Ringkasan', subtitle: 'Status website, sinkronisasi draft, dan koneksi backend.' },
    visual: { title: 'Visual Editor', subtitle: 'Klik section langsung, geser urutan, dan lihat hasil di layar HP/Desktop.' },
    forms: { title: 'Form Editor', subtitle: 'Satu sumber data dengan Visual Editor — edit rapi per kategori.' },
    versions: { title: 'Draft & Versi', subtitle: 'Cek perbedaan, publish ke live, atau rollback ke snapshot lama.' },
    media: { title: 'Media R2', subtitle: 'Kelola logo, banner, dan gambar di Cloudflare R2 (`media_bucket`).' },
    feedback: { title: 'Kotak Saran', subtitle: 'Pesan, laporan bug, dan masukan pengunjung via @IANFintechNotifyBot.' },
    bots: { title: 'Telegram Bots', subtitle: 'Kontrol terpisah untuk @IANFintechBot & @IANFintechNotifyBot.' },
    github: { title: 'GitHub & Deploy', subtitle: 'Lihat/edit file repo & jalankan workflow GitHub Pages deploy.yml.' },
    integrations: { title: 'Pusat Integrasi', subtitle: 'Diagnostik live Worker, Supabase, R2, GitHub, dan Telegram.' },
    roles: { title: 'Role & Audit', subtitle: 'Atur hak akses tim (Owner, Super Admin, Admin, Staff) & log aktivitas.' }
  };

  const REQUIRED_BINDINGS = [
    'admin_secret',
    'allowed_origins',
    'github_token',
    'owner_chat_id',
    'supabase_anon_key',
    'supabase_service_role_key',
    'supabase_url',
    'telegram_bot_token',
    'media_bucket'
  ];

  const FALLBACK_DEFAULT_CONFIG = {
    schemaVersion: '5.0.0',
    meta: { siteId: 'website-ianfinance', version: 1, status: 'draft', updatedAt: new Date().toISOString(), updatedBy: 'Ian' },
    brand: {
      name: 'IAN Fintech',
      shortName: 'IAN Finance',
      tagline: 'Catat duit harian jadi ringan, rapi, dan nggak bikin pusing.',
      description: 'Aplikasi keuangan pribadi web & Android APK dengan scan struk Gemini AI dan sync Telegram Bot.',
      logoUrl: '../assets/icons/logo-ian-fintech.svg',
      faviconUrl: '../assets/icons/favicon.svg',
      badgeText: 'v5.0 • Liquid Glass Edition',
      ownerHandle: '@ianabcd',
      supportEmail: '',
      copyrightText: '© 2026 IAN Fintech.'
    },
    theme: {
      modeDefault: 'light',
      aesthetic: 'liquid-glass-neo-brutal',
      colors: {
        mint: '#6CE5B1',
        babyBlue: '#7CD4FF',
        butterYellow: '#FFE680',
        creamWhite: '#FDFBF7',
        softLavender: '#B8A9FF',
        darkNavy: '#132238',
        accentPrimary: '#132238'
      },
      radius: { card: 24, button: 16, badge: 999 },
      blurStrength: 22,
      borderWidth: 1.5,
      motionEnabled: true,
      glareEnabled: true,
      iosBubbleStyle: true
    },
    navigation: {
      sticky: true,
      showThemeToggle: true,
      ctaLabel: 'Coba Live Demo',
      ctaUrl: 'https://y4nnluweh-prog.github.io/IAN-Finance-apk/',
      items: [
        { id: 'nav-fitur', label: 'Fitur', href: '#fitur', visible: true, order: 1 },
        { id: 'nav-demo', label: 'Live Demo', href: '#demo', visible: true, order: 2 },
        { id: 'nav-faq', label: 'FAQ', href: '#faq', visible: true, order: 3 },
        { id: 'nav-saran', label: 'Kotak Saran', href: '#kotak-saran', visible: true, order: 4 }
      ]
    },
    sections: [
      { id: 'hero', type: 'hero', label: 'Hero Utama', visible: true, order: 1 },
      { id: 'stats', type: 'stats', label: 'Statistik Ringkas', visible: true, order: 2 },
      { id: 'features', type: 'features', label: 'Fitur Unggulan', visible: true, order: 3 },
      { id: 'demo', type: 'demo', label: 'iPhone Live Demo', visible: true, order: 4 },
      { id: 'gallery', type: 'gallery', label: 'Galeri Layar', visible: true, order: 5 },
      { id: 'telegram', type: 'telegram', label: 'Integrasi Telegram Bot', visible: true, order: 6 },
      { id: 'faq', type: 'faq', label: 'Tanya Jawab (FAQ)', visible: true, order: 7 },
      { id: 'feedback', type: 'feedback', label: 'Kotak Saran', visible: true, order: 8 },
      { id: 'footer', type: 'footer', label: 'Footer', visible: true, order: 9 }
    ],
    hero: {
      pillText: 'Gratis • Tanpa ribet • Lokal-first',
      title: 'Atur uang harian serasa ngobrol santai, nggak perlu jago akuntansi.',
      subtitle: 'Foto struk biar dibaca Gemini AI, catat kilat lewat Telegram, dan pantau saldo langsung dari HP.',
      primaryCtaText: 'Buka Live Demo',
      primaryCtaUrl: 'https://y4nnluweh-prog.github.io/IAN-Finance-apk/',
      secondaryCtaText: 'Download APK Android',
      secondaryCtaUrl: 'https://github.com/y4nnluweh-prog/IAN-Finance-apk/releases',
      heroImageUrl: '../assets/icons/mascot-notebook.svg',
      showAnnouncement: false,
      announcementText: 'Update v5.0 udah jalan!'
    },
    stats: [
      { id: 'stat-1', value: '100%', label: 'Kontrol Data di Kamu', color: 'mint' },
      { id: 'stat-2', value: '2 Bot', label: 'Catat & Notif Terpisah', color: 'babyBlue' },
      { id: 'stat-3', value: 'AI Scan', label: 'Struk Auto-Kategori', color: 'butterYellow' },
      { id: 'stat-4', value: '6-Digit', label: 'PIN + Biometrik', color: 'softLavender' }
    ],
    features: [
      { id: 'feat-ai', icon: 'sparkles', title: 'Scan Struk Otomatis (Gemini AI)', description: 'Cukup jepret nota belanja, nominal & kategori langsung rapi.', badge: 'AI', accent: 'mint', visible: true },
      { id: 'feat-tg', icon: 'send', title: 'Telegram Ai Sync', description: 'Chat singkat ke @IANFintechBot, transaksi langsung sinkron.', badge: 'Bot', accent: 'babyBlue', visible: true }
    ],
    demo: { heading: 'Cobain langsung dari browser', subheading: 'Mode read-only sebelum pasang APK.', iframeUrl: 'https://y4nnluweh-prog.github.io/IAN-Finance-apk/', fullscreenEnabled: true, frameLabel: 'iPhone Preview' },
    gallery: [
      { id: 'gal-1', title: 'Ringkasan Saldo', caption: 'Progres budget harian yang bersih.', imageUrl: '', accent: 'mint' }
    ],
    telegram: { mainBotUsername: '@IANFintechBot', mainBotUrl: 'https://t.me/IANFintechBot', notifyBotUsername: '@IANFintechNotifyBot', ctaText: 'Buka Telegram Bot', sectionTitle: 'Dua bot terpisah biar nggak tabrakan', sectionDesc: 'Bot utama untuk transaksi, bot notifikasi untuk Kotak Saran website.' },
    faq: [
      { id: 'faq-1', question: 'Apakah IAN Fintech gratis dipakai?', answer: 'Iya, versi web & APK bisa dipakai gratis.', visible: true }
    ],
    feedbackForm: { enabled: true, title: 'Ada ide, bug, atau masukan?', subtitle: 'Tulis santai aja, langsung masuk ke Kotak Saran.', categories: ['Saran Fitur', 'Laporan Bug', 'Kritik & Masukan', 'Tanya Umum'], submitLabel: 'Kirim Masukan', successMessage: 'Makasih ya! Pesanmu udah masuk.' },
    links: { apkDownload: 'https://github.com/y4nnluweh-prog/IAN-Finance-apk/releases', githubRepo: 'https://github.com/y4nnluweh-prog/website-ianfinance', liveDemo: 'https://y4nnluweh-prog.github.io/IAN-Finance-apk/', telegramMain: 'https://t.me/IANFintechBot', ownerTelegram: 'https://t.me/ianabcd' },
    seo: { pageTitle: 'IAN Fintech — Aplikasi Keuangan Pribadi & Scan Struk AI', metaDescription: 'Kelola keuangan pribadi dengan Gemini AI & Telegram Bot.', ogImageUrl: '../assets/icons/mascot-notebook.svg', robots: 'index, follow' },
    behavior: { maintenanceMode: false, maintenanceMessage: 'Lagi beres-beres bentar ya.', enableAutoSync: true, syncCacheMinutes: 5, enableFloatingCta: false, enableFloatingFeedback: false, enableAnimations: true, showBetaBadges: true, dateFormat: 'DD/MM/YYYY', timezone: 'Asia/Jakarta', currency: 'IDR' }
  };

  const state = {
    apiBase: '',
    token: '',
    mode: 'offline', // 'online' | 'offline'
    user: { name: 'Ian (Owner)', role: 'owner' },
    activeView: 'dashboard',
    formTab: 'brand',
    selectedSection: 'hero',
    dirty: false,
    defaultConfig: deepClone(FALLBACK_DEFAULT_CONFIG),
    config: deepClone(FALLBACK_DEFAULT_CONFIG),
    publishedConfig: deepClone(FALLBACK_DEFAULT_CONFIG),
    publishedVersion: 1,
    bindings: {},
    feedback: [],
    media: [],
    versions: [],
    ghPath: '',
    ghEditingFile: null,
    pickedMediaFile: null
  };

  // ---------------- HELPERS ----------------
  function $(sel, root = document) { return root.querySelector(sel); }
  function $$(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function fmtBytes(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }

  function safeUrl(u) {
    const s = String(u || '').trim();
    if (!s) return '';
    if (/^(https?:\/\/|\.\/|\.\.\/|\/|#)/i.test(s)) return s;
    return '';
  }

  function resolvePreviewAsset(u) {
    const s = String(u || '').trim();
    if (!s) return '';
    if (s.startsWith('./assets/')) return '.' + s; // ./assets/... -> ../assets/... from /private-acces/
    return safeUrl(s);
  }

  function toast(msg, type = 'ok') {
    const container = $('#toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  function setStatusBanner(el, msg, type = '') {
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.className = `status-banner ${type}`.trim();
    el.textContent = msg;
  }

  function setDirty(flag) {
    state.dirty = Boolean(flag);
    const ind = $('#ve-dirty-indicator');
    const navBadge = $('#badge-unpublished');
    const pubBadge = $('#pub-status-badge');
    if (ind) ind.classList.toggle('hidden', !state.dirty);
    if (navBadge) navBadge.classList.toggle('hidden', !state.dirty);
    if (pubBadge) {
      pubBadge.textContent = state.dirty ? 'Ada Draft Baru' : 'Sinkron';
      pubBadge.className = `pill-badge ${state.dirty ? 'badge-yellow' : 'badge-mint'}`;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.localDraft, JSON.stringify(state.config));
    } catch (_) {}
    renderDiffPreview();
  }

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, k) => (acc == null ? undefined : acc[k]), obj);
  }

  function setByPath(obj, path, val) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
  }

  // ---------------- THEME ----------------
  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(STORAGE_KEYS.theme, t); } catch (_) {}
    const btn = $('#theme-toggle-btn');
    if (btn) btn.textContent = t === 'dark' ? '☀️ Terang' : '🌙 Gelap';
  }

  // ---------------- API CLIENT ----------------
  async function api(path, opts = {}) {
    if (!state.apiBase) {
      throw new Error('NOT_CONFIGURED: URL Cloudflare Worker belum diisi.');
    }
    const url = state.apiBase.replace(/\/$/, '') + path;
    const headers = { ...(opts.headers || {}) };
    if (state.token && !opts.noAuth) {
      headers.Authorization = `Bearer ${state.token}`;
    }
    if (opts.json !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    const res = await fetch(url, {
      method: opts.method || 'GET',
      headers,
      body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.body
    });
    const text = await res.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      if (res.status === 401 && !opts.noAuth) {
        updateConnectionBadge('error', 'Token Expired');
      }
      throw err;
    }
    return data;
  }

  function updateConnectionBadge(status, label) {
    const pill = $('#conn-pill');
    if (!pill) return;
    pill.className = `mini-status status-${status}`;
    pill.textContent = label;
  }

  // ---------------- CONFIG LOADING ----------------
  async function loadDefaultConfigFile() {
    const path = (window.IAN_PANEL_CONFIG && window.IAN_PANEL_CONFIG.defaultConfigPath) || '../public-sync/site-config.default.json';
    try {
      const res = await fetch(path);
      if (res.ok) {
        const json = await res.json();
        if (json && json.brand && json.sections) {
          state.defaultConfig = deepClone(json);
        }
      }
    } catch (_) {}
  }

  function mergeConfigShape(incoming) {
    const base = deepClone(state.defaultConfig);
    if (!incoming || typeof incoming !== 'object') return base;
    const out = { ...base, ...incoming };
    ['meta', 'brand', 'theme', 'navigation', 'hero', 'demo', 'telegram', 'feedbackForm', 'links', 'seo', 'behavior'].forEach((k) => {
      out[k] = { ...base[k], ...(incoming[k] || {}) };
    });
    out.theme.colors = { ...base.theme.colors, ...(incoming.theme?.colors || {}) };
    out.theme.radius = { ...base.theme.radius, ...(incoming.theme?.radius || {}) };
    ['sections', 'stats', 'features', 'gallery', 'faq'].forEach((k) => {
      out[k] = Array.isArray(incoming[k]) && incoming[k].length ? deepClone(incoming[k]) : deepClone(base[k]);
    });
    if (!Array.isArray(out.navigation.items)) out.navigation.items = deepClone(base.navigation.items);
    if (!Array.isArray(out.feedbackForm.categories)) out.feedbackForm.categories = deepClone(base.feedbackForm.categories);
    return out;
  }

  // ---------------- NAVIGATION ----------------
  function switchView(viewName) {
    if (!VIEW_META[viewName]) return;
    state.activeView = viewName;
    $$('[data-view-panel]').forEach((sec) => {
      sec.classList.toggle('active', sec.getAttribute('data-view-panel') === viewName);
    });
    $$('#sidebar-nav .nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
    });
    $$('.mobile-bottom-nav .mnav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === viewName);
    });
    $('#view-title').textContent = VIEW_META[viewName].title;
    $('#view-subtitle').textContent = VIEW_META[viewName].subtitle;
    closeDrawer();

    if (viewName === 'visual') renderVisualEditor();
    if (viewName === 'forms') renderFormEditor();
    if (viewName === 'versions') { renderDiffPreview(); loadVersions(); }
    if (viewName === 'media') loadMedia();
    if (viewName === 'feedback') loadFeedback();
    if (viewName === 'bots') loadBots();
    if (viewName === 'github') { loadGithubFiles(state.ghPath); loadGithubRuns(); }
    if (viewName === 'integrations') renderIntegrationsView();
    if (viewName === 'roles') { loadUsers(); loadAudit(); }
  }

  function openDrawer() {
    $('#sidebar')?.classList.add('open');
    $('#drawer-backdrop')?.classList.remove('hidden');
  }
  function closeDrawer() {
    $('#sidebar')?.classList.remove('open');
    $('#drawer-backdrop')?.classList.add('hidden');
  }

  // ---------------- LOGIN / SESSION ----------------
  function showAppShell() {
    $('#login-screen').classList.add('hidden');
    $('#app-shell').classList.remove('hidden');
    $('#user-name-label').textContent = state.user.name;
    $('#user-role-label').textContent = state.user.role;
    const initials = state.user.name.split(/\s+/).slice(0, 2).map((s) => s[0] || '').join('').toUpperCase() || 'IA';
    $('#user-avatar').textContent = initials;
    $('#settings-api-base').value = state.apiBase;
  }

  function showLoginScreen() {
    $('#app-shell').classList.add('hidden');
    $('#login-screen').classList.remove('hidden');
  }

  async function enterWorkspace({ online }) {
    showAppShell();
    if (online) {
      updateConnectionBadge('online', 'Worker Terhubung');
      await Promise.allSettled([loadOverview(), loadSiteConfigFromServer()]);
    } else {
      updateConnectionBadge('offline', 'Mode Lokal');
      let localRaw = null;
      try { localRaw = localStorage.getItem(STORAGE_KEYS.localDraft); } catch (_) {}
      state.config = localRaw ? mergeConfigShape(JSON.parse(localRaw)) : deepClone(state.defaultConfig);
      state.publishedConfig = deepClone(state.defaultConfig);
      renderBindingsList({});
      setStatusBanner($('#global-alert'), 'Kamu lagi di Mode Lokal (offline/setup awal). Edit tetap tersimpan di browser dan bisa diekspor JSON atau dipublish begitu Worker aktif.', '');
    }
    switchView(state.activeView || 'dashboard');
  }

  // ---------------- 1. OVERVIEW ----------------
  async function loadOverview() {
    if (state.mode !== 'online') return;
    try {
      const data = await api('/api/admin/overview');
      state.bindings = data.bindings || {};
      const s = data.summary || {};
      state.publishedVersion = s.publishedVersion || 1;
      $('#stat-version').textContent = `v${state.publishedVersion}`;
      $('#stat-sync-state').textContent = s.hasUnpublished ? 'Ada draft belum dipublish' : 'Live & sinkron';
      $('#stat-feedback-new').textContent = s.feedbackNew ?? 0;
      $('#stat-feedback-total').textContent = `Total ${s.feedbackTotal ?? 0} pesan`;
      $('#stat-media-count').textContent = s.mediaCount ?? 0;
      $('#stat-versions-count').textContent = s.versionsCount ?? 0;

      const fbBadge = $('#badge-feedback');
      if (fbBadge) {
        fbBadge.textContent = String(s.feedbackNew || 0);
        fbBadge.classList.toggle('hidden', !(s.feedbackNew > 0));
      }

      if (!data.supabaseConnected) {
        setStatusBanner($('#global-alert'), `Worker nyambung, tapi Supabase belum siap: ${s.supabaseError || 'jalankan 002_v5_master_control_schema.sql dulu'}.`, 'warn');
      } else {
        setStatusBanner($('#global-alert'), '');
      }
      renderBindingsList(state.bindings);
      updateConnectionBadge('online', 'Worker Terhubung');
    } catch (err) {
      updateConnectionBadge('error', 'Koneksi Gagal');
      setStatusBanner($('#global-alert'), `Gagal memuat overview: ${err.message}`, 'err');
    }
  }

  function renderBindingsList(bindings) {
    const el = $('#dashboard-bindings');
    if (!el) return;
    el.innerHTML = REQUIRED_BINDINGS.map((key) => {
      const ok = Boolean(bindings && bindings[key]);
      return `<div class="binding-chip">
        <code>${esc(key)}</code>
        <span class="pill-badge ${ok ? 'badge-mint' : 'badge-yellow'}">${ok ? 'OK' : 'Belum'}</span>
      </div>`;
    }).join('');
  }

  async function loadSiteConfigFromServer() {
    if (state.mode !== 'online') return;
    try {
      const data = await api('/api/admin/site-config');
      if (data.state) {
        const draft = data.state.draft_json || data.state.published_json;
        const pub = data.state.published_json || data.state.draft_json;
        state.config = mergeConfigShape(draft);
        state.publishedConfig = mergeConfigShape(pub);
        state.publishedVersion = data.state.published_version || 1;
        setDirty(Boolean(data.state.has_unpublished_changes));
      } else {
        state.config = deepClone(state.defaultConfig);
        state.publishedConfig = deepClone(state.defaultConfig);
      }
    } catch (err) {
      toast('Config remote belum siap, pakai template default dulu.', 'warn');
      state.config = deepClone(state.defaultConfig);
    }
  }

  async function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEYS.localDraft, JSON.stringify(state.config));
    } catch (_) {}
    if (state.mode !== 'online') {
      setDirty(true);
      toast('Draft tersimpan di penyimpanan lokal browser.', 'ok');
      return;
    }
    try {
      await api('/api/admin/site-config/draft', { method: 'PUT', json: { config: state.config } });
      setDirty(true);
      toast('Draft berhasil disimpan ke Supabase!', 'ok');
      loadOverview();
    } catch (err) {
      toast(`Gagal simpan draft: ${err.message}`, 'err');
    }
  }

  async function publishNow() {
    const note = ($('#publish-note')?.value || '').trim() || 'Publish dari Master Control Panel v5.0';
    const commitToGithub = Boolean($('#publish-commit-gh')?.checked);
    if (state.mode !== 'online') {
      toast('Mode Lokal aktif — export JSON atau hubungkan Worker dulu untuk publish live.', 'warn');
      return;
    }
    const btn = $('#btn-publish-now');
    if (btn) btn.disabled = true;
    try {
      const res = await api('/api/admin/site-config/publish', {
        method: 'POST',
        json: { config: state.config, note, commitToGithub }
      });
      state.publishedConfig = deepClone(res.config || state.config);
      state.publishedVersion = res.version || state.publishedVersion + 1;
      setDirty(false);
      toast(`Mantap! v${state.publishedVersion} udah live${res.githubSynced ? ' & ke-commit ke GitHub' : ''}.`, 'ok');
      loadOverview();
      if (state.activeView === 'versions') loadVersions();
    } catch (err) {
      toast(`Publish gagal: ${err.message}`, 'err');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  // ---------------- 2. VISUAL EDITOR ----------------
  function renderVisualEditor() {
    const sections = (state.config.sections || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    state.config.sections = sections;

    // Layers sidebar
    const layersEl = $('#ve-sections-list');
    layersEl.innerHTML = sections.map((sec, idx) => `
      <div class="layer-item ${state.selectedSection === sec.id ? 'active' : ''}" data-select-sec="${esc(sec.id)}">
        <span>${sec.visible === false ? '🙈' : '👁'}</span>
        <span>${esc(sec.label || sec.id)}</span>
        <span class="layer-actions">
          <button type="button" class="mini-btn" data-move-sec="${esc(sec.id)}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="mini-btn" data-move-sec="${esc(sec.id)}" data-dir="1" ${idx === sections.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="mini-btn" data-toggle-sec="${esc(sec.id)}">${sec.visible === false ? 'On' : 'Off'}</button>
        </span>
      </div>
    `).join('');

    layersEl.querySelectorAll('[data-select-sec]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        state.selectedSection = row.getAttribute('data-select-sec');
        renderVisualEditor();
      });
    });
    layersEl.querySelectorAll('[data-move-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-move-sec');
        const dir = Number(btn.getAttribute('data-dir'));
        const list = state.config.sections;
        const i = list.findIndex((s) => s.id === id);
        const ni = i + dir;
        if (i < 0 || ni < 0 || ni >= list.length) return;
        const tmp = list[i]; list[i] = list[ni]; list[ni] = tmp;
        list.forEach((s, idx2) => { s.order = idx2 + 1; });
        setDirty(true);
        renderVisualEditor();
      });
    });
    layersEl.querySelectorAll('[data-toggle-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-sec');
        const s = state.config.sections.find((x) => x.id === id);
        if (s) s.visible = s.visible === false ? true : false;
        setDirty(true);
        renderVisualEditor();
      });
    });

    // Live Preview Canvas
    const c = state.config;
    const col = c.theme.colors || {};
    const canvas = $('#ve-canvas');
    canvas.style.background = col.creamWhite || '#FDFBF7';
    canvas.style.color = col.darkNavy || '#132238';

    const navBarHtml = `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:rgba(253,251,247,0.88);border-bottom:1.5px solid ${esc(col.darkNavy || '#132238')};">
        <div style="display:flex;align-items:center;gap:8px;font-weight:800;">
          ${resolvePreviewAsset(c.brand.logoUrl) ? `<img src="${esc(resolvePreviewAsset(c.brand.logoUrl))}" alt="" style="width:28px;height:28px;border-radius:8px;">` : ''}
          <span>${esc(c.brand.name)}</span>
        </div>
        <div style="display:flex;gap:10px;align-items:center;font-size:0.78rem;font-weight:700;">
          ${(c.navigation.items || []).filter((n) => n.visible !== false).slice(0, 4).map((n) => `<span>${esc(n.label)}</span>`).join('')}
          <span style="padding:5px 10px;border-radius:999px;background:${esc(col.mint || '#6CE5B1')};border:1.5px solid ${esc(col.darkNavy || '#132238')};">${esc(c.navigation.ctaLabel)}</span>
        </div>
      </div>
    `;

    const secHtml = sections.map((sec) => {
      const cls = `ve-section ${state.selectedSection === sec.id ? 'selected' : ''} ${sec.visible === false ? 'hidden-sec' : ''}`;
      let inner = '';
      if (sec.id === 'hero') {
        inner = `
          ${c.hero.showAnnouncement ? `<div style="margin-bottom:10px;padding:7px 12px;border-radius:12px;background:${esc(col.butterYellow)};border:1.5px solid ${esc(col.darkNavy)};font-size:0.78rem;font-weight:700;">${esc(c.hero.announcementText)}</div>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;">
            <div style="flex:1;min-width:200px;">
              <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${esc(col.babyBlue)};border:1.5px solid ${esc(col.darkNavy)};font-size:0.72rem;font-weight:800;">${esc(c.hero.pillText)}</span>
              <h2 style="margin:10px 0 8px;font-size:1.35rem;line-height:1.2;">${esc(c.hero.title)}</h2>
              <p style="margin:0 0 12px;font-size:0.86rem;opacity:0.84;line-height:1.45;">${esc(c.hero.subtitle)}</p>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <span style="padding:8px 14px;border-radius:12px;background:${esc(col.darkNavy)};color:#FDFBF7;font-size:0.8rem;font-weight:700;">${esc(c.hero.primaryCtaText)}</span>
                <span style="padding:8px 14px;border-radius:12px;background:${esc(col.mint)};color:${esc(col.darkNavy)};border:1.5px solid ${esc(col.darkNavy)};font-size:0.8rem;font-weight:700;">${esc(c.hero.secondaryCtaText)}</span>
              </div>
            </div>
            ${resolvePreviewAsset(c.hero.heroImageUrl) ? `<img src="${esc(resolvePreviewAsset(c.hero.heroImageUrl))}" alt="Mascot" style="width:116px;height:116px;object-fit:contain;">` : ''}
          </div>
        `;
      } else if (sec.id === 'stats') {
        inner = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;">
          ${(c.stats || []).map((st) => `<div style="padding:12px;border-radius:14px;background:${esc(col[st.color] || col.mint)};border:1.5px solid ${esc(col.darkNavy)};text-align:center;">
            <strong style="display:block;font-size:1.05rem;">${esc(st.value)}</strong>
            <small style="font-size:0.72rem;font-weight:600;">${esc(st.label)}</small>
          </div>`).join('')}
        </div>`;
      } else if (sec.id === 'features') {
        inner = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          ${(c.features || []).filter((f) => f.visible !== false).map((f) => `<div style="padding:12px;border-radius:14px;background:#fff;border:1.5px solid ${esc(col.darkNavy)};">
            <span style="font-size:0.68rem;font-weight:800;padding:2px 7px;border-radius:999px;background:${esc(col[f.accent] || col.babyBlue)};border:1px solid ${esc(col.darkNavy)};">${esc(f.badge)}</span>
            <h4 style="margin:6px 0 4px;font-size:0.88rem;">${esc(f.title)}</h4>
            <p style="margin:0;font-size:0.76rem;opacity:0.8;">${esc(f.description)}</p>
          </div>`).join('')}
        </div>`;
      } else if (sec.id === 'demo') {
        inner = `<div style="padding:14px;border-radius:18px;background:${esc(col.softLavender)};border:1.5px solid ${esc(col.darkNavy)};">
          <strong>${esc(c.demo.heading)}</strong>
          <p style="margin:4px 0 8px;font-size:0.8rem;">${esc(c.demo.subheading)}</p>
          <div style="padding:10px;border-radius:12px;background:#FDFBF7;border:1.5px solid ${esc(col.darkNavy)};font-size:0.75rem;">📱 Preview Frame: <code>${esc(c.demo.iframeUrl)}</code></div>
        </div>`;
      } else if (sec.id === 'gallery') {
        inner = `<div style="display:flex;gap:10px;overflow-x:auto;">
          ${(c.gallery || []).map((g) => `<div style="min-width:150px;padding:10px;border-radius:14px;background:${esc(col[g.accent] || col.butterYellow)};border:1.5px solid ${esc(col.darkNavy)};">
            <strong style="font-size:0.82rem;">${esc(g.title)}</strong>
            <p style="margin:4px 0 0;font-size:0.74rem;">${esc(g.caption)}</p>
          </div>`).join('')}
        </div>`;
      } else if (sec.id === 'telegram') {
        inner = `<div style="padding:14px;border-radius:16px;background:${esc(col.babyBlue)};border:1.5px solid ${esc(col.darkNavy)};">
          <strong>${esc(c.telegram.sectionTitle)}</strong>
          <p style="margin:4px 0;font-size:0.8rem;">${esc(c.telegram.sectionDesc)}</p>
          <span style="font-size:0.75rem;font-weight:800;">${esc(c.telegram.mainBotUsername)} • ${esc(c.telegram.notifyBotUsername)}</span>
        </div>`;
      } else if (sec.id === 'faq') {
        inner = (c.faq || []).filter((q) => q.visible !== false).map((q) => `<div style="padding:9px 12px;margin-bottom:6px;border-radius:12px;background:#fff;border:1px solid ${esc(col.darkNavy)};">
          <strong style="font-size:0.82rem;">${esc(q.question)}</strong>
          <p style="margin:3px 0 0;font-size:0.75rem;opacity:0.8;">${esc(q.answer)}</p>
        </div>`).join('');
      } else if (sec.id === 'feedback') {
        inner = `<div style="padding:14px;border-radius:16px;background:${esc(col.mint)};border:1.5px solid ${esc(col.darkNavy)};">
          <strong>${esc(c.feedbackForm.title)}</strong>
          <p style="margin:4px 0 8px;font-size:0.8rem;">${esc(c.feedbackForm.subtitle)}</p>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">${(c.feedbackForm.categories || []).map((cat) => `<span style="padding:3px 8px;border-radius:999px;background:#FDFBF7;border:1px solid #132238;font-size:0.7rem;font-weight:700;">${esc(cat)}</span>`).join('')}</div>
        </div>`;
      } else {
        inner = `<div style="text-align:center;font-size:0.78rem;opacity:0.78;">${esc(c.brand.copyrightText)}</div>`;
      }
      return `<div class="${cls}" data-canvas-sec="${esc(sec.id)}"><span class="ve-sec-tag">${esc(sec.label)}</span>${inner}</div>`;
    }).join('');

    canvas.innerHTML = navBarHtml + secHtml;
    canvas.querySelectorAll('[data-canvas-sec]').forEach((el) => {
      el.addEventListener('click', () => {
        state.selectedSection = el.getAttribute('data-canvas-sec');
        renderVisualEditor();
      });
    });

    renderVisualInspector();
  }

  function renderVisualInspector() {
    const id = state.selectedSection || 'hero';
    const labelEl = $('#ve-selected-label');
    const body = $('#ve-inspector-body');
    const sec = state.config.sections.find((s) => s.id === id);
    labelEl.textContent = sec ? sec.label : id;

    const field = (label, path, type = 'text') => {
      const val = getByPath(state.config, path) ?? '';
      if (type === 'textarea') {
        return `<div class="field-group"><label>${esc(label)}</label><textarea rows="3" data-bind-path="${esc(path)}">${esc(val)}</textarea></div>`;
      }
      if (type === 'checkbox') {
        return `<label class="switch-row"><input type="checkbox" data-bind-path="${esc(path)}" ${val ? 'checked' : ''}><span>${esc(label)}</span></label>`;
      }
      return `<div class="field-group"><label>${esc(label)}</label><input type="${esc(type)}" value="${esc(val)}" data-bind-path="${esc(path)}"></div>`;
    };

    let html = '';
    if (id === 'hero') {
      html = [
        field('Badge / Pill Atas', 'hero.pillText'),
        field('Headline Utama', 'hero.title', 'textarea'),
        field('Subheadline', 'hero.subtitle', 'textarea'),
        field('Teks Tombol Utama', 'hero.primaryCtaText'),
        field('URL Tombol Utama', 'hero.primaryCtaUrl', 'url'),
        field('Teks Tombol Sekunder', 'hero.secondaryCtaText'),
        field('URL Gambar Maskot', 'hero.heroImageUrl'),
        field('Tampilkan Pengumuman', 'hero.showAnnouncement', 'checkbox'),
        field('Teks Pengumuman', 'hero.announcementText')
      ].join('');
    } else if (id === 'demo') {
      html = [
        field('Judul Demo', 'demo.heading'),
        field('Subjudul Demo', 'demo.subheading', 'textarea'),
        field('URL Live Demo Iframe', 'demo.iframeUrl', 'url'),
        field('Label Frame', 'demo.frameLabel')
      ].join('');
    } else if (id === 'telegram') {
      html = [
        field('Judul Section Telegram', 'telegram.sectionTitle'),
        field('Deskripsi', 'telegram.sectionDesc', 'textarea'),
        field('Username Bot Utama', 'telegram.mainBotUsername'),
        field('Username Bot Notif', 'telegram.notifyBotUsername'),
        field('Teks Tombol CTA', 'telegram.ctaText')
      ].join('');
    } else if (id === 'feedback') {
      html = [
        field('Aktifkan Form Saran', 'feedbackForm.enabled', 'checkbox'),
        field('Judul Form', 'feedbackForm.title'),
        field('Subjudul Form', 'feedbackForm.subtitle', 'textarea'),
        field('Label Tombol Kirim', 'feedbackForm.submitLabel'),
        field('Pesan Sukses', 'feedbackForm.successMessage', 'textarea')
      ].join('');
    } else if (id === 'footer') {
      html = [
        field('Nama Brand', 'brand.name'),
        field('Copyright Footer', 'brand.copyrightText', 'textarea'),
        field('Handle Owner', 'brand.ownerHandle')
      ].join('');
    } else {
      html = `<p class="muted sm-txt">Daftar item untuk section <strong>${esc(id)}</strong> bisa ditambah/hapus dengan lega lewat <strong>Form Editor</strong>.</p>
      <button type="button" class="btn btn-primary btn-sm" id="ve-jump-form">Buka di Form Editor →</button>`;
    }

    body.innerHTML = html;
    bindLiveInputs(body, () => renderVisualEditor());
    $('#ve-jump-form')?.addEventListener('click', () => {
      state.formTab = (id === 'stats' || id === 'features') ? 'features' : (id === 'gallery' ? 'demo' : (id === 'faq' ? 'faq' : 'brand'));
      switchView('forms');
    });
  }

  function bindLiveInputs(root, afterChange) {
    root.querySelectorAll('[data-bind-path]').forEach((input) => {
      const evt = input.type === 'checkbox' ? 'change' : 'input';
      input.addEventListener(evt, () => {
        const path = input.getAttribute('data-bind-path');
        let val = input.type === 'checkbox' ? input.checked : input.value;
        if (input.type === 'number') val = Number(val);
        setByPath(state.config, path, val);
        setDirty(true);
        if (typeof afterChange === 'function' && (input.type === 'checkbox' || input.type === 'color')) {
          afterChange();
        }
      });
    });
  }

  // ---------------- 3. FORM EDITOR ----------------
  function renderFormEditor() {
    $$('#form-category-tabs .tab-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-form-tab') === state.formTab);
    });
    const body = $('#form-editor-body');
    const c = state.config;
    const t = state.formTab;

    const inp = (label, path, type = 'text', hint = '') => {
      const val = getByPath(c, path) ?? '';
      if (type === 'textarea') {
        return `<div class="field-group"><label>${esc(label)}</label><textarea rows="3" data-bind-path="${esc(path)}">${esc(val)}</textarea>${hint ? `<small class="hint">${esc(hint)}</small>` : ''}</div>`;
      }
      if (type === 'checkbox') {
        return `<label class="switch-row"><input type="checkbox" data-bind-path="${esc(path)}" ${val ? 'checked' : ''}><span>${esc(label)}</span></label>`;
      }
      if (type === 'color') {
        return `<div class="field-group"><label>${esc(label)}</label><div class="color-input-row"><input type="color" value="${esc(val || '#6CE5B1')}" data-bind-path="${esc(path)}"><code>${esc(val)}</code></div></div>`;
      }
      return `<div class="field-group"><label>${esc(label)}</label><input type="${esc(type)}" value="${esc(val)}" data-bind-path="${esc(path)}">${hint ? `<small class="hint">${esc(hint)}</small>` : ''}</div>`;
    };

    if (t === 'brand') {
      body.innerHTML = `<div class="grid-2">
        ${inp('Nama Brand', 'brand.name')}
        ${inp('Nama Singkat', 'brand.shortName')}
        ${inp('Badge Versi', 'brand.badgeText')}
        ${inp('Handle Owner', 'brand.ownerHandle')}
        ${inp('URL Logo', 'brand.logoUrl', 'text', 'Bisa pakai URL hasil upload Media R2.')}
        ${inp('URL Favicon', 'brand.faviconUrl')}
      </div>
      ${inp('Tagline Utama', 'brand.tagline')}
      ${inp('Deskripsi Brand', 'brand.description', 'textarea')}
      ${inp('Teks Copyright Footer', 'brand.copyrightText')}`;
      bindLiveInputs(body);
    } else if (t === 'theme') {
      body.innerHTML = `<p class="muted sm-txt">Palet utama IAN Fintech (Mint, Baby Blue, Butter Yellow, Cream White, Soft Lavender, Dark Navy — tanpa warna pink).</p>
      <div class="grid-2">
        ${inp('Mint', 'theme.colors.mint', 'color')}
        ${inp('Baby Blue', 'theme.colors.babyBlue', 'color')}
        ${inp('Butter Yellow', 'theme.colors.butterYellow', 'color')}
        ${inp('Cream White', 'theme.colors.creamWhite', 'color')}
        ${inp('Soft Lavender', 'theme.colors.softLavender', 'color')}
        ${inp('Dark Navy (Outline & Teks)', 'theme.colors.darkNavy', 'color')}
        ${inp('Radius Kartu (px)', 'theme.radius.card', 'number')}
        ${inp('Kekuatan Blur Glass (px)', 'theme.blurStrength', 'number')}
      </div>
      <div class="grid-2">
        ${inp('Aktifkan Motion & Animasi', 'theme.motionEnabled', 'checkbox')}
        ${inp('Efek Kilau (Glare)', 'theme.glareEnabled', 'checkbox')}
        ${inp('Gaya Chat Bubble ala iOS', 'theme.iosBubbleStyle', 'checkbox')}
      </div>`;
      bindLiveInputs(body, () => renderFormEditor());
    } else if (t === 'hero') {
      body.innerHTML = `<div class="grid-2">
        ${inp('Teks Pill Atas', 'hero.pillText')}
        ${inp('URL Gambar Maskot', 'hero.heroImageUrl')}
      </div>
      ${inp('Headline Utama', 'hero.title', 'textarea')}
      ${inp('Subheadline', 'hero.subtitle', 'textarea')}
      <div class="grid-2">
        ${inp('Teks Tombol Utama', 'hero.primaryCtaText')}
        ${inp('URL Tombol Utama', 'hero.primaryCtaUrl', 'url')}
        ${inp('Teks Tombol Sekunder', 'hero.secondaryCtaText')}
        ${inp('URL Tombol Sekunder', 'hero.secondaryCtaUrl', 'url')}
      </div>
      ${inp('Tampilkan Banner Pengumuman', 'hero.showAnnouncement', 'checkbox')}
      ${inp('Isi Banner Pengumuman', 'hero.announcementText')}`;
      bindLiveInputs(body);
    } else if (t === 'navigation') {
      body.innerHTML = `<div class="grid-2">
        ${inp('Label CTA Header', 'navigation.ctaLabel')}
        ${inp('URL CTA Header', 'navigation.ctaUrl', 'url')}
        ${inp('Header Sticky', 'navigation.sticky', 'checkbox')}
        ${inp('Tombol Ganti Tema', 'navigation.showThemeToggle', 'checkbox')}
      </div>
      <div class="panel-head"><h4>Item Menu Navigasi</h4><button type="button" class="btn btn-soft btn-sm" id="add-nav-btn">+ Tambah Menu</button></div>
      <div class="stack-sm">
        ${(c.navigation.items || []).map((it, idx) => `<div class="sub-box grid-2">
          <input type="text" value="${esc(it.label)}" data-arr="navigation.items" data-idx="${idx}" data-key="label" placeholder="Label">
          <div class="input-with-btn">
            <input type="text" value="${esc(it.href)}" data-arr="navigation.items" data-idx="${idx}" data-key="href" placeholder="#anchor">
            <button type="button" class="btn btn-danger-soft btn-sm" data-del-arr="navigation.items" data-idx="${idx}">Hapus</button>
          </div>
        </div>`).join('')}
      </div>`;
      bindLiveInputs(body);
      bindArrayControls(body, 'navigation.items', () => ({ id: 'nav-' + Date.now(), label: 'Menu Baru', href: '#', visible: true, order: (c.navigation.items.length + 1) }), '#add-nav-btn');
    } else if (t === 'features') {
      body.innerHTML = `<div class="panel-head"><h4>Statistik Ringkas</h4><button type="button" class="btn btn-soft btn-sm" id="add-stat-btn">+ Statistik</button></div>
      <div class="grid-2">${(c.stats || []).map((st, idx) => `<div class="sub-box stack-xs">
        <div class="row-gap-xs">
          <input type="text" value="${esc(st.value)}" data-arr="stats" data-idx="${idx}" data-key="value" placeholder="100%">
          <button type="button" class="btn btn-danger-soft btn-sm" data-del-arr="stats" data-idx="${idx}">✕</button>
        </div>
        <input type="text" value="${esc(st.label)}" data-arr="stats" data-idx="${idx}" data-key="label" placeholder="Label">
      </div>`).join('')}</div>
      <div class="divider"></div>
      <div class="panel-head"><h4>Fitur Unggulan</h4><button type="button" class="btn btn-soft btn-sm" id="add-feat-btn">+ Fitur</button></div>
      <div class="stack-sm">${(c.features || []).map((ft, idx) => `<div class="sub-box stack-xs">
        <div class="row-gap-sm wrap">
          <input class="flex-1" type="text" value="${esc(ft.title)}" data-arr="features" data-idx="${idx}" data-key="title" placeholder="Judul fitur">
          <input style="width:90px" type="text" value="${esc(ft.badge)}" data-arr="features" data-idx="${idx}" data-key="badge" placeholder="Badge">
          <button type="button" class="btn btn-danger-soft btn-sm" data-del-arr="features" data-idx="${idx}">Hapus</button>
        </div>
        <textarea rows="2" data-arr="features" data-idx="${idx}" data-key="description">${esc(ft.description)}</textarea>
      </div>`).join('')}</div>`;
      bindArrayControls(body, 'stats', () => ({ id: 'stat-' + Date.now(), value: 'Baru', label: 'Keterangan', color: 'mint' }), '#add-stat-btn');
      bindArrayControls(body, 'features', () => ({ id: 'feat-' + Date.now(), icon: 'sparkles', title: 'Fitur Baru', description: 'Deskripsi singkat fitur.', badge: 'Baru', accent: 'babyBlue', visible: true }), '#add-feat-btn');
    } else if (t === 'demo') {
      body.innerHTML = `<div class="grid-2">
        ${inp('Judul Live Demo', 'demo.heading')}
        ${inp('URL Iframe Live Demo', 'demo.iframeUrl', 'url')}
      </div>
      ${inp('Subjudul Demo', 'demo.subheading', 'textarea')}
      <div class="divider"></div>
      <div class="panel-head"><h4>Galeri Layar</h4><button type="button" class="btn btn-soft btn-sm" id="add-gal-btn">+ Kartu Galeri</button></div>
      <div class="stack-sm">${(c.gallery || []).map((g, idx) => `<div class="sub-box stack-xs">
        <div class="row-gap-sm">
          <input class="flex-1" type="text" value="${esc(g.title)}" data-arr="gallery" data-idx="${idx}" data-key="title" placeholder="Judul">
          <button type="button" class="btn btn-danger-soft btn-sm" data-del-arr="gallery" data-idx="${idx}">Hapus</button>
        </div>
        <input type="text" value="${esc(g.caption)}" data-arr="gallery" data-idx="${idx}" data-key="caption" placeholder="Caption">
        <input type="text" value="${esc(g.imageUrl || '')}" data-arr="gallery" data-idx="${idx}" data-key="imageUrl" placeholder="URL gambar (R2 / lokal)">
      </div>`).join('')}</div>`;
      bindLiveInputs(body);
      bindArrayControls(body, 'gallery', () => ({ id: 'gal-' + Date.now(), title: 'Layar Baru', caption: 'Keterangan layar', imageUrl: '', accent: 'mint' }), '#add-gal-btn');
    } else if (t === 'faq') {
      body.innerHTML = `<div class="panel-head"><h4>Daftar FAQ</h4><button type="button" class="btn btn-soft btn-sm" id="add-faq-btn">+ FAQ</button></div>
      <div class="stack-sm">${(c.faq || []).map((q, idx) => `<div class="sub-box stack-xs">
        <div class="row-gap-sm">
          <input class="flex-1" type="text" value="${esc(q.question)}" data-arr="faq" data-idx="${idx}" data-key="question" placeholder="Pertanyaan">
          <button type="button" class="btn btn-danger-soft btn-sm" data-del-arr="faq" data-idx="${idx}">Hapus</button>
        </div>
        <textarea rows="2" data-arr="faq" data-idx="${idx}" data-key="answer">${esc(q.answer)}</textarea>
      </div>`).join('')}</div>
      <div class="divider"></div>
      <h4>Pengaturan Kotak Saran</h4>
      ${inp('Aktifkan Form Kotak Saran', 'feedbackForm.enabled', 'checkbox')}
      ${inp('Judul Form', 'feedbackForm.title')}
      ${inp('Subjudul Form', 'feedbackForm.subtitle', 'textarea')}
      ${inp('Pesan Sukses', 'feedbackForm.successMessage', 'textarea')}`;
      bindLiveInputs(body);
      bindArrayControls(body, 'faq', () => ({ id: 'faq-' + Date.now(), question: 'Pertanyaan baru?', answer: 'Jawabannya di sini.', visible: true }), '#add-faq-btn');
    } else if (t === 'seo') {
      body.innerHTML = `<div class="grid-2">
        ${inp('Judul Halaman (SEO)', 'seo.pageTitle')}
        ${inp('Robots Meta', 'seo.robots')}
      </div>
      ${inp('Meta Description', 'seo.metaDescription', 'textarea')}
      <div class="grid-2">
        ${inp('Link Download APK', 'links.apkDownload', 'url')}
        ${inp('Link Live Demo', 'links.liveDemo', 'url')}
        ${inp('Link Repo GitHub', 'links.githubRepo', 'url')}
        ${inp('Link Telegram Utama', 'links.telegramMain', 'url')}
      </div>
      <div class="divider"></div>
      <h4>Perilaku Website & Feature Flags</h4>
      <div class="grid-2">
        ${inp('Mode Maintenance', 'behavior.maintenanceMode', 'checkbox')}
        ${inp('Auto Sync dari Worker', 'behavior.enableAutoSync', 'checkbox')}
        ${inp('Tombol Melayang CTA (Matikan jika ingin bersih)', 'behavior.enableFloatingCta', 'checkbox')}
        ${inp('Tombol Melayang Saran', 'behavior.enableFloatingFeedback', 'checkbox')}
      </div>
      ${inp('Pesan Maintenance', 'behavior.maintenanceMessage')}`;
      bindLiveInputs(body);
    }
  }

  function bindArrayControls(root, arrPath, factory, addBtnSel) {
    root.querySelectorAll(`[data-arr="${arrPath}"]`).forEach((el) => {
      el.addEventListener('input', () => {
        const list = getByPath(state.config, arrPath);
        const idx = Number(el.getAttribute('data-idx'));
        const key = el.getAttribute('data-key');
        if (list && list[idx]) {
          list[idx][key] = el.value;
          setDirty(true);
        }
      });
    });
    root.querySelectorAll(`[data-del-arr="${arrPath}"]`).forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = getByPath(state.config, arrPath);
        const idx = Number(btn.getAttribute('data-idx'));
        if (list) {
          list.splice(idx, 1);
          setDirty(true);
          renderFormEditor();
        }
      });
    });
    const addBtn = $(addBtnSel, root);
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const list = getByPath(state.config, arrPath);
        if (Array.isArray(list)) {
          list.push(factory());
          setDirty(true);
          renderFormEditor();
        }
      });
    }
  }

  // ---------------- 4. VERSIONS & DIFF ----------------
  function computeDiff(a, b, prefix = '', out = []) {
    const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    for (const k of keys) {
      if (k === 'meta') continue;
      const p = prefix ? `${prefix}.${k}` : k;
      const va = a ? a[k] : undefined;
      const vb = b ? b[k] : undefined;
      if (typeof va === 'object' && va !== null && typeof vb === 'object' && vb !== null && !Array.isArray(va) && !Array.isArray(vb)) {
        computeDiff(va, vb, p, out);
      } else if (JSON.stringify(va) !== JSON.stringify(vb)) {
        out.push(`${p}: ${JSON.stringify(vb)} → ${JSON.stringify(va)}`);
      }
    }
    return out;
  }

  function renderDiffPreview() {
    const pre = $('#diff-preview');
    const cnt = $('#diff-count');
    if (!pre || !cnt) return;
    const diffs = computeDiff(state.config, state.publishedConfig);
    cnt.textContent = `${diffs.length} perbedaan`;
    pre.textContent = diffs.length ? diffs.join('\n') : 'Tidak ada perbedaan — draft sama persis dengan versi published.';
  }

  async function loadVersions() {
    const el = $('#versions-list');
    if (!el) return;
    if (state.mode !== 'online') {
      el.innerHTML = `<div class="empty-state">Mode Lokal aktif. Riwayat snapshot Supabase tersedia saat terhubung ke Worker.</div>`;
      return;
    }
    try {
      const data = await api('/api/admin/versions');
      const items = data.versions || [];
      if (!items.length) {
        el.innerHTML = `<div class="empty-state">Belum ada snapshot tersimpan. Klik "Publish Sekarang" untuk membuat v1.</div>`;
        return;
      }
      el.innerHTML = items.map((v) => `
        <div class="item-row">
          <div>
            <strong>${esc(v.label || `v${v.version_number}`)}</strong>
            <div class="muted sm-txt">${esc(v.note || '')} • ${fmtDate(v.created_at)} • oleh ${esc(v.created_by)}</div>
          </div>
          <button type="button" class="btn btn-soft btn-sm" data-rollback="${v.version_number}">Rollback</button>
        </div>
      `).join('');
      el.querySelectorAll('[data-rollback]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const ver = Number(btn.getAttribute('data-rollback'));
          if (!confirm(`Balikin website live ke snapshot v${ver}?`)) return;
          try {
            const res = await api('/api/admin/versions/rollback', { method: 'POST', json: { versionNumber: ver } });
            state.config = mergeConfigShape(res.config);
            state.publishedConfig = mergeConfigShape(res.config);
            setDirty(false);
            toast(`Berhasil rollback ke v${ver} (versi baru v${res.version}).`, 'ok');
            loadVersions();
            loadOverview();
          } catch (err) {
            toast(`Rollback gagal: ${err.message}`, 'err');
          }
        });
      });
    } catch (err) {
      el.innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    }
  }

  // ---------------- 5. MEDIA R2 ----------------
  async function loadMedia() {
    const grid = $('#media-grid');
    if (!grid) return;
    if (state.mode !== 'online') {
      grid.innerHTML = `<div class="empty-state">Hubungkan Cloudflare Worker + R2 binding <code>media_bucket</code> untuk mengelola aset media.</div>`;
      return;
    }
    try {
      const data = await api('/api/admin/media');
      state.media = data.items || [];
      if (!state.media.length) {
        grid.innerHTML = `<div class="empty-state">${data.r2Available ? 'R2 siap! Belum ada file yang diupload.' : 'Binding R2 media_bucket belum terhubung.'}</div>`;
        return;
      }
      grid.innerHTML = state.media.map((m) => `
        <article class="media-card">
          <div class="media-thumb">
            ${String(m.mime_type || '').startsWith('image/') ? `<img src="${esc(safeUrl(m.public_url))}" alt="${esc(m.alt_text || m.original_name)}">` : '<span>📄 JSON</span>'}
          </div>
          <div class="media-meta">
            <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(m.original_name)}</strong>
            <span class="muted">${fmtBytes(m.size_bytes)} • ${esc(m.folder || 'uploads')}</span>
            <div class="row-gap-xs wrap">
              <button type="button" class="mini-btn" data-copy-url="${esc(m.public_url)}">Copy URL</button>
              <button type="button" class="mini-btn" data-use-logo="${esc(m.public_url)}">Jadi Logo</button>
              <button type="button" class="mini-btn" data-del-media="${esc(m.object_key)}">Hapus</button>
            </div>
          </div>
        </article>
      `).join('');

      grid.querySelectorAll('[data-copy-url]').forEach((b) => b.addEventListener('click', () => {
        navigator.clipboard?.writeText(b.getAttribute('data-copy-url'));
        toast('URL media disalin!');
      }));
      grid.querySelectorAll('[data-use-logo]').forEach((b) => b.addEventListener('click', () => {
        state.config.brand.logoUrl = b.getAttribute('data-use-logo');
        setDirty(true);
        toast('Logo diupdate di draft! Jangan lupa Publish.', 'ok');
      }));
      grid.querySelectorAll('[data-del-media]').forEach((b) => b.addEventListener('click', async () => {
        const key = b.getAttribute('data-del-media');
        if (!confirm(`Hapus file ${key} dari R2?`)) return;
        try {
          await api(`/api/admin/media/${encodeURIComponent(key)}`, { method: 'DELETE' });
          toast('File dihapus dari R2.');
          loadMedia();
        } catch (err) {
          toast(`Gagal hapus: ${err.message}`, 'err');
        }
      }));
    } catch (err) {
      grid.innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    }
  }

  // ---------------- 6. KOTAK SARAN INBOX ----------------
  async function loadFeedback() {
    const listEl = $('#feedback-list');
    if (!listEl) return;
    if (state.mode !== 'online') {
      listEl.innerHTML = `<div class="empty-state">Hubungkan Worker untuk membaca pesan masuk Kotak Saran dari Supabase & @IANFintechNotifyBot.</div>`;
      return;
    }
    const cat = $('#fb-filter-category')?.value || 'all';
    const st = $('#fb-filter-status')?.value || 'all';
    const qs = new URLSearchParams({ category: cat, status: st }).toString();
    try {
      const data = await api(`/api/admin/feedback?${qs}`);
      state.feedback = data.items || [];
      renderFilteredFeedback();
    } catch (err) {
      listEl.innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    }
  }

  function renderFilteredFeedback() {
    const listEl = $('#feedback-list');
    const q = ($('#fb-search')?.value || '').trim().toLowerCase();
    const filtered = state.feedback.filter((item) => {
      if (!q) return true;
      return `${item.name} ${item.message} ${item.contact} ${item.category}`.toLowerCase().includes(q);
    });
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state">Belum ada pesan yang cocok dengan filter ini.</div>`;
      return;
    }
    const catBadge = (c) => c === 'Laporan Bug' ? 'badge-yellow' : (c === 'Saran Fitur' ? 'badge-mint' : (c === 'Kritik & Masukan' ? 'badge-lavender' : 'badge-blue'));
    listEl.innerHTML = filtered.map((f) => `
      <article class="fb-card">
        <div class="row-between wrap">
          <div class="row-gap-sm wrap">
            <span class="pill-badge ${catBadge(f.category)}">${esc(f.category)}</span>
            <strong>${esc(f.name || 'Anonim')}</strong>
            ${f.contact ? `<span class="muted sm-txt">${esc(f.contact)}</span>` : ''}
          </div>
          <span class="muted sm-txt">${fmtDate(f.created_at)} ${f.telegram_notified ? '• ✈️ TG OK' : ''}</span>
        </div>
        <p class="fb-msg">${esc(f.message)}</p>
        <div class="row-between wrap">
          <div class="row-gap-sm wrap">
            <select class="input-compact" data-fb-status="${esc(f.id)}">
              ${['baru', 'dibaca', 'diproses', 'selesai', 'arsip'].map((s) => `<option value="${s}" ${f.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <input type="text" class="input-compact" style="min-width:220px;" placeholder="Catatan internal admin..." value="${esc(f.admin_note || '')}" data-fb-note="${esc(f.id)}">
            <button type="button" class="btn btn-soft btn-sm" data-fb-save="${esc(f.id)}">Simpan</button>
          </div>
          <button type="button" class="btn btn-danger-soft btn-sm" data-fb-del="${esc(f.id)}">Hapus</button>
        </div>
      </article>
    `).join('');

    listEl.querySelectorAll('[data-fb-save]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-fb-save');
        const status = listEl.querySelector(`[data-fb-status="${CSS.escape(id)}"]`)?.value;
        const admin_note = listEl.querySelector(`[data-fb-note="${CSS.escape(id)}"]`)?.value || '';
        try {
          await api(`/api/admin/feedback/${encodeURIComponent(id)}`, { method: 'PATCH', json: { status, admin_note } });
          toast('Status pesan diperbarui!');
          loadOverview();
        } catch (err) {
          toast(`Gagal update: ${err.message}`, 'err');
        }
      });
    });

    listEl.querySelectorAll('[data-fb-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-fb-del');
        if (!confirm('Hapus pesan ini dari Kotak Saran?')) return;
        try {
          await api(`/api/admin/feedback/${encodeURIComponent(id)}`, { method: 'DELETE' });
          toast('Pesan dihapus.');
          loadFeedback();
          loadOverview();
        } catch (err) {
          toast(`Gagal hapus: ${err.message}`, 'err');
        }
      });
    });
  }

  // ---------------- 7. DUAL TELEGRAM BOTS ----------------
  async function loadBots() {
    if (state.mode !== 'online') return;
    try {
      const data = await api('/api/admin/bots');
      ['main', 'notify'].forEach((k) => {
        const st = data.live?.[k] || {};
        const badge = $(`#bot-${k}-badge`);
        const meta = $(`#bot-${k}-meta`);
        const ok = Boolean(st.configured && st.info && !st.error);
        if (badge) {
          badge.textContent = ok ? 'Online' : (st.configured ? 'Error' : 'Belum Diset');
          badge.className = `pill-badge ${ok ? 'badge-mint' : 'badge-yellow'}`;
        }
        if (meta) {
          meta.innerHTML = `
            <span>Secret</span><strong>${st.configured ? 'Terpasang di Worker' : 'Belum dipasang'}</strong>
            <span>Username</span><strong>${esc(st.info ? '@' + st.info.username : '-')}</strong>
            <span>Webhook</span><strong style="word-break:break-all;">${esc(st.webhook?.url || 'Kosong (polling / nonaktif)')}</strong>
            <span>Pending</span><strong>${st.webhook?.pending_update_count ?? 0}</strong>
          `;
        }
        if (st.webhook?.url) {
          const inp = $(`#bot-${k}-webhook`);
          if (inp && !inp.value) inp.value = st.webhook.url;
        }
      });
    } catch (err) {
      toast(`Gagal cek bot Telegram: ${err.message}`, 'err');
    }
  }

  // ---------------- 8. GITHUB & DEPLOY ----------------
  async function loadGithubFiles(path = '') {
    state.ghPath = path;
    $('#gh-repo-path').textContent = `y4nnluweh-prog/website-ianfinance • /${path}`;
    const listEl = $('#gh-files-list');
    if (state.mode !== 'online') {
      listEl.innerHTML = `<div class="empty-state">Hubungkan Worker + <code>github_token</code> untuk menjelajahi repo & commit langsung.</div>`;
      return;
    }
    try {
      const res = await api(`/api/admin/github/files?path=${encodeURIComponent(path)}`);
      const items = Array.isArray(res.data) ? res.data : [res.data];
      items.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1));
      listEl.innerHTML = items.map((it) => `
        <button type="button" class="file-row" data-gh-path="${esc(it.path)}" data-gh-type="${esc(it.type)}">
          <span>${it.type === 'dir' ? '📁' : '📄'} ${esc(it.name)}</span>
          <span class="muted sm-txt">${it.type === 'file' ? fmtBytes(it.size) : 'Folder'}</span>
        </button>
      `).join('');
      listEl.querySelectorAll('[data-gh-path]').forEach((row) => {
        row.addEventListener('click', () => {
          const p = row.getAttribute('data-gh-path');
          const tp = row.getAttribute('data-gh-type');
          if (tp === 'dir') loadGithubFiles(p);
          else openGithubFile(p);
        });
      });
    } catch (err) {
      listEl.innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    }
  }

  async function openGithubFile(path) {
    try {
      const res = await api(`/api/admin/github/files?path=${encodeURIComponent(path)}`);
      const f = res.data;
      if (!f || !f.content) throw new Error('File biner atau terlalu besar untuk editor inline.');
      const bin = atob(f.content.replace(/\n/g, '')); const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0)); const decoded = new TextDecoder('utf-8').decode(bytes);
      state.ghEditingFile = { path: f.path, sha: f.sha };
      $('#gh-editing-path').textContent = f.path;
      $('#gh-editor-content').value = decoded;
      $('#gh-commit-msg').value = `chore: update ${f.path}`;
      $('#gh-editor-wrap').classList.remove('hidden');
    } catch (err) {
      toast(`Tidak bisa buka file: ${err.message}`, 'err');
    }
  }

  async function loadGithubRuns() {
    const el = $('#gh-runs-list');
    if (state.mode !== 'online') {
      el.innerHTML = `<div class="empty-state">Riwayat Actions akan muncul setelah Worker online.</div>`;
      return;
    }
    try {
      const data = await api('/api/admin/github/runs');
      const runs = data.runs || [];
      if (!runs.length) {
        el.innerHTML = `<div class="empty-state">Belum ada workflow run.</div>`;
        return;
      }
      el.innerHTML = runs.map((r) => {
        const badge = r.conclusion === 'success' ? 'badge-mint' : (r.conclusion === 'failure' ? 'badge-yellow' : 'badge-blue');
        return `<div class="item-row">
          <div>
            <strong>${esc(r.name || 'Workflow')} #${r.run_number}</strong>
            <div class="muted sm-txt">${esc(r.head_branch)} • ${fmtDate(r.created_at)}</div>
          </div>
          <a class="pill-badge ${badge}" href="${esc(safeUrl(r.html_url))}" target="_blank" rel="noopener">${esc(r.conclusion || r.status)}</a>
        </div>`;
      }).join('');
    } catch (err) {
      el.innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    }
  }

  // ---------------- 9. INTEGRATIONS ----------------
  function renderIntegrationsView(results = null) {
    const grid = $('#integrations-grid');
    if (!grid) return;
    const entries = results ? Object.entries(results.checks || {}) : [
      ['worker', { ok: state.mode === 'online', detail: state.mode === 'online' ? 'Terhubung' : 'Mode Lokal' }],
      ['supabase', { ok: Boolean(state.bindings.supabase_url), detail: 'Schema ian_fintech + RLS' }],
      ['r2', { ok: Boolean(state.bindings.media_bucket), detail: 'Bucket binding media_bucket' }],
      ['github', { ok: Boolean(state.bindings.github_token), detail: 'Repo website-ianfinance' }],
      ['notifyBot', { ok: Boolean(state.bindings.telegram_bot_token), detail: '@IANFintechNotifyBot' }],
      ['mainBot', { ok: Boolean(state.bindings.main_telegram_bot_token), detail: '@IANFintechBot (terpisah opsional)' }]
    ];
    const labels = { worker: 'Cloudflare Worker', supabase: 'Supabase Database', r2: 'Cloudflare R2', github: 'GitHub API & Actions', notifyBot: '@IANFintechNotifyBot', mainBot: '@IANFintechBot' };
    grid.innerHTML = entries.map(([k, v]) => `
      <div class="int-card">
        <div class="row-between">
          <strong>${esc(labels[k] || k)}</strong>
          <span class="pill-badge ${v.ok ? 'badge-mint' : 'badge-yellow'}">${v.ok ? 'Siap' : 'Cek'}</span>
        </div>
        <span class="muted sm-txt">${esc(v.detail || '')}</span>
      </div>
    `).join('');
  }

  // ---------------- 10. ROLES & AUDIT ----------------
  async function loadUsers() {
    const el = $('#users-list');
    if (state.mode !== 'online') {
      el.innerHTML = `<div class="item-row"><div><strong>Ian (Owner)</strong><div class="muted sm-txt">@ianabcd • Lokal</div></div><span class="pill-badge badge-mint">owner</span></div>`;
      return;
    }
    try {
      const data = await api('/api/admin/users');
      el.innerHTML = (data.users || []).map((u) => `
        <div class="item-row">
          <div>
            <strong>${esc(u.display_name)}</strong>
            <div class="muted sm-txt">${esc(u.telegram_handle || u.email || '-')}</div>
          </div>
          <span class="pill-badge ${u.role === 'owner' ? 'badge-mint' : 'badge-blue'}">${esc(u.role)}</span>
        </div>
      `).join('') || `<div class="empty-state">Belum ada admin di database.</div>`;
    } catch (err) {
      el.innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    }
  }

  async function loadAudit() {
    const el = $('#audit-list');
    if (state.mode !== 'online') {
      el.innerHTML = `<div class="empty-state">Audit log tersimpan otomatis di Supabase saat online.</div>`;
      return;
    }
    try {
      const data = await api('/api/admin/audit');
      el.innerHTML = (data.logs || []).map((l) => `
        <div class="item-row">
          <div>
            <strong>${esc(l.action)}</strong> <span class="muted sm-txt">• ${esc(l.target_type)} ${esc(l.target_id || '')}</span>
            <div class="muted sm-txt">${esc(l.actor_name)} (${esc(l.actor_role)}) • ${fmtDate(l.created_at)}</div>
          </div>
        </div>
      `).join('') || `<div class="empty-state">Belum ada aktivitas tercatat.</div>`;
    } catch (err) {
      el.innerHTML = `<div class="empty-state">${esc(err.message)}</div>`;
    }
  }

  // ---------------- DOWNLOAD / EXPORT JSON ----------------
  function downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  // ---------------- EVENT WIRING ----------------
  function bindEvents() {
    // Theme toggle
    $('#theme-toggle-btn')?.addEventListener('click', () => {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });

    // Secret eye toggle
    $('#toggle-secret-btn')?.addEventListener('click', () => {
      const inp = $('#login-secret');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    // Login form
    $('#login-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const apiBase = $('#login-api-url').value.trim().replace(/\/$/, '');
      const displayName = $('#login-name').value.trim() || 'Ian (Owner)';
      const role = $('#login-role').value;
      const secret = $('#login-secret').value;
      const statusEl = $('#login-status');
      const btn = $('#login-submit-btn');

      state.apiBase = apiBase;
      try { localStorage.setItem(STORAGE_KEYS.apiBase, apiBase); } catch (_) {}

      btn.disabled = true;
      setStatusBanner(statusEl, 'Mengecek autentikasi ke Cloudflare Worker...', '');
      try {
        const res = await api('/api/auth/login', {
          method: 'POST',
          noAuth: true,
          json: { secret, displayName, role }
        });
        state.token = res.token;
        state.user = res.user || { name: displayName, role };
        state.mode = 'online';
        try {
          sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ token: state.token, user: state.user, apiBase: state.apiBase }));
        } catch (_) {}
        setStatusBanner(statusEl, '');
        toast('Berhasil masuk ke Command Center!', 'ok');
        await enterWorkspace({ online: true });
      } catch (err) {
        setStatusBanner(statusEl, `Gagal masuk: ${err.message}`, 'err');
      } finally {
        btn.disabled = false;
      }
    });

    // Local workspace bypass
    $('#open-local-workspace-btn')?.addEventListener('click', async () => {
      state.mode = 'offline';
      state.apiBase = $('#login-api-url').value.trim().replace(/\/$/, '') || state.apiBase;
      state.user = { name: $('#login-name').value.trim() || 'Ian (Lokal)', role: 'owner' };
      await enterWorkspace({ online: false });
      toast('Masuk Mode Lokal. Perubahan tersimpan di perangkat ini.', 'warn');
    });

    // Logout
    $('#logout-btn')?.addEventListener('click', () => {
      state.token = '';
      state.mode = 'offline';
      try { sessionStorage.removeItem(STORAGE_KEYS.session); } catch (_) {}
      showLoginScreen();
      toast('Kamu sudah keluar dari sesi.');
    });

    // Navigation buttons
    $$('#sidebar-nav .nav-item, .mobile-bottom-nav .mnav-item[data-view], [data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-view') || btn.getAttribute('data-jump');
        if (target) switchView(target);
      });
    });

    $('#open-drawer-btn')?.addEventListener('click', openDrawer);
    $('#mnav-more-btn')?.addEventListener('click', openDrawer);
    $('#close-drawer-btn')?.addEventListener('click', closeDrawer);
    $('#drawer-backdrop')?.addEventListener('click', closeDrawer);

    // Quick topbar actions
    $('#quick-save-draft-btn')?.addEventListener('click', saveDraft);
    $('#ve-save-draft-btn')?.addEventListener('click', saveDraft);
    $('#fe-save-draft-btn')?.addEventListener('click', saveDraft);
    $('#quick-publish-btn')?.addEventListener('click', () => switchView('versions'));
    $('#btn-publish-now')?.addEventListener('click', publishNow);
    $('#btn-refresh-overview')?.addEventListener('click', loadOverview);

    // Visual editor viewport toggle
    $$('.segmented .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.segmented .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const vp = $('#ve-viewport');
        vp.className = `ve-viewport vp-${btn.getAttribute('data-vp')}`;
      });
    });
    $('#ve-reload-btn')?.addEventListener('click', renderVisualEditor);
    $('#ve-export-json-btn')?.addEventListener('click', () => downloadJson(state.config, 'site-config.default.json'));

    // Form Editor tabs & actions
    $$('#form-category-tabs .tab-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.formTab = btn.getAttribute('data-form-tab');
        renderFormEditor();
      });
    });
    $('#fe-reset-default-btn')?.addEventListener('click', () => {
      if (!confirm('Reset semua isi draft ke template default v5.0?')) return;
      state.config = deepClone(state.defaultConfig);
      setDirty(true);
      renderFormEditor();
      toast('Draft direset ke template v5.0.', 'warn');
    });
    $('#fe-import-json-btn')?.addEventListener('click', () => $('#fe-import-file').click());
    $('#fe-import-file')?.addEventListener('change', async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        state.config = mergeConfigShape(parsed);
        setDirty(true);
        renderFormEditor();
        toast('JSON berhasil diimport ke draft!', 'ok');
      } catch (_) {
        toast('File JSON tidak valid.', 'err');
      }
      ev.target.value = '';
    });

    // Versions
    $('#btn-reload-versions')?.addEventListener('click', loadVersions);
    $('#btn-copy-config-json')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(JSON.stringify(state.config, null, 2));
      toast('JSON config disalin ke clipboard!');
    });
    $('#btn-download-config-json')?.addEventListener('click', () => downloadJson(state.config, 'site-config.default.json'));

    // Media Upload
    $('#media-pick-btn')?.addEventListener('click', () => $('#media-file-input').click());
    $('#media-file-input')?.addEventListener('change', (ev) => {
      const f = ev.target.files?.[0] || null;
      state.pickedMediaFile = f;
      $('#media-selected-file').textContent = f ? `${f.name} (${fmtBytes(f.size)})` : 'Belum ada file dipilih.';
    });
    $('#media-upload-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (state.mode !== 'online') return toast('Hubungkan Worker + R2 dulu sebelum upload.', 'warn');
      if (!state.pickedMediaFile) return toast('Pilih file dulu ya.', 'warn');
      const fd = new FormData();
      fd.append('file', state.pickedMediaFile);
      fd.append('folder', $('#media-folder-select').value);
      fd.append('altText', $('#media-alt-input').value.trim());
      const btn = $('#media-upload-btn');
      btn.disabled = true;
      try {
        await api('/api/admin/media/upload', { method: 'POST', body: fd });
        state.pickedMediaFile = null;
        $('#media-file-input').value = '';
        $('#media-selected-file').textContent = 'Upload selesai!';
        toast('File berhasil diupload ke R2!', 'ok');
        loadMedia();
        loadOverview();
      } catch (err) {
        toast(`Upload gagal: ${err.message}`, 'err');
      } finally {
        btn.disabled = false;
      }
    });
    $('#btn-reload-media')?.addEventListener('click', loadMedia);

    // Feedback filters
    $('#fb-search')?.addEventListener('input', renderFilteredFeedback);
    $('#fb-filter-category')?.addEventListener('change', loadFeedback);
    $('#fb-filter-status')?.addEventListener('change', loadFeedback);
    $('#btn-reload-feedback')?.addEventListener('click', loadFeedback);

    // Bots
    $('#btn-reload-bots')?.addEventListener('click', loadBots);
    $$('[data-bot-test]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (state.mode !== 'online') return toast('Butuh koneksi Worker online.', 'warn');
        const botKey = btn.getAttribute('data-bot-test');
        const text = botKey === 'notify' ? $('#bot-notify-test-msg').value : 'Halo Ian! Tes dari @IANFintechBot via Master Control Panel.';
        try {
          await api('/api/admin/bots/test', { method: 'POST', json: { botKey, text } });
          toast(`Pesan tes berhasil dikirim lewat bot ${botKey}!`, 'ok');
        } catch (err) {
          toast(`Tes gagal: ${err.message}`, 'err');
        }
      });
    });
    $$('[data-bot-webhook]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (state.mode !== 'online') return toast('Butuh koneksi Worker online.', 'warn');
        const botKey = btn.getAttribute('data-bot-webhook');
        const url = $(`#bot-${botKey}-webhook`).value.trim();
        try {
          await api('/api/admin/bots/webhook', { method: 'POST', json: { botKey, action: 'set', url } });
          toast(`Webhook bot ${botKey} disimpan!`);
          loadBots();
        } catch (err) {
          toast(`Gagal set webhook: ${err.message}`, 'err');
        }
      });
    });
    $$('[data-bot-del-wh]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (state.mode !== 'online') return toast('Butuh koneksi Worker online.', 'warn');
        const botKey = btn.getAttribute('data-bot-del-wh');
        if (!confirm(`Hapus webhook untuk bot ${botKey}?`)) return;
        try {
          await api('/api/admin/bots/webhook', { method: 'POST', json: { botKey, action: 'delete' } });
          toast(`Webhook bot ${botKey} dihapus.`);
          loadBots();
        } catch (err) {
          toast(`Gagal hapus webhook: ${err.message}`, 'err');
        }
      });
    });

    // GitHub
    $('#gh-refresh-files')?.addEventListener('click', () => loadGithubFiles(state.ghPath));
    $('#gh-up-btn')?.addEventListener('click', () => {
      const parts = state.ghPath.split('/').filter(Boolean);
      parts.pop();
      loadGithubFiles(parts.join('/'));
    });
    $('#gh-close-editor')?.addEventListener('click', () => $('#gh-editor-wrap').classList.add('hidden'));
    $('#gh-commit-btn')?.addEventListener('click', async () => {
      if (!state.ghEditingFile) return;
      try {
        await api('/api/admin/github/file', {
          method: 'PUT',
          json: {
            path: state.ghEditingFile.path,
            sha: state.ghEditingFile.sha,
            content: $('#gh-editor-content').value,
            message: $('#gh-commit-msg').value.trim() || `update ${state.ghEditingFile.path}`
          }
        });
        toast(`Berhasil commit ${state.ghEditingFile.path} ke main!`, 'ok');
        $('#gh-editor-wrap').classList.add('hidden');
        loadGithubFiles(state.ghPath);
      } catch (err) {
        toast(`Commit gagal: ${err.message}`, 'err');
      }
    });
    $('#gh-refresh-runs')?.addEventListener('click', loadGithubRuns);
    $('#gh-deploy-btn')?.addEventListener('click', async () => {
      if (state.mode !== 'online') return toast('Butuh koneksi Worker online.', 'warn');
      try {
        await api('/api/admin/github/deploy', { method: 'POST', json: { note: $('#gh-deploy-note').value.trim() } });
        toast('Workflow deploy.yml berhasil dijalankan! Cek progresnya beberapa detik lagi.', 'ok');
        setTimeout(loadGithubRuns, 2500);
      } catch (err) {
        toast(`Deploy trigger gagal: ${err.message}`, 'err');
      }
    });

    // Integrations
    $('#btn-save-api-base')?.addEventListener('click', () => {
      const val = $('#settings-api-base').value.trim().replace(/\/$/, '');
      if (!val.startsWith('https://') && !val.startsWith('http://localhost')) {
        return toast('URL Worker harus valid (https://...).', 'warn');
      }
      state.apiBase = val;
      try { localStorage.setItem(STORAGE_KEYS.apiBase, val); } catch (_) {}
      toast('URL Worker diperbarui!');
    });
    $('#btn-run-diagnostics')?.addEventListener('click', async () => {
      if (state.mode !== 'online') return toast('Masuk dulu pakai admin_secret untuk tes koneksi live.', 'warn');
      try {
        const res = await api('/api/admin/integrations/test', { method: 'POST' });
        state.bindings = res.bindings || {};
        renderIntegrationsView(res);
        renderBindingsList(state.bindings);
        toast('Diagnostik live selesai!');
      } catch (err) {
        toast(`Diagnostik gagal: ${err.message}`, 'err');
      }
    });

    // Users & Audit
    $('#btn-reload-users')?.addEventListener('click', loadUsers);
    $('#btn-reload-audit')?.addEventListener('click', loadAudit);
    $('#add-user-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (state.mode !== 'online') return toast('Butuh koneksi Worker online.', 'warn');
      try {
        await api('/api/admin/users', {
          method: 'POST',
          json: {
            display_name: $('#new-user-name').value.trim(),
            telegram_handle: $('#new-user-tg').value.trim(),
            role: $('#new-user-role').value
          }
        });
        ev.target.reset();
        toast('Anggota tim ditambahkan!', 'ok');
        loadUsers();
      } catch (err) {
        toast(`Gagal tambah admin: ${err.message}`, 'err');
      }
    });
  }

  // ---------------- BOOT ----------------
  async function init() {
    let savedTheme = 'light';
    try { savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || 'light'; } catch (_) {}
    applyTheme(savedTheme);

    await loadDefaultConfigFile();
    state.config = deepClone(state.defaultConfig);
    state.publishedConfig = deepClone(state.defaultConfig);

    const defaultApi = (window.IAN_PANEL_CONFIG && window.IAN_PANEL_CONFIG.apiBase) || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev';
    let savedApi = defaultApi;
    try { savedApi = localStorage.getItem(STORAGE_KEYS.apiBase) || defaultApi; } catch (_) {}
    state.apiBase = savedApi;
    $('#login-api-url').value = savedApi;

    bindEvents();

    // Auto-resume active session if present
    try {
      const rawSess = sessionStorage.getItem(STORAGE_KEYS.session);
      if (rawSess) {
        const sess = JSON.parse(rawSess);
        if (sess && sess.token && sess.apiBase) {
          state.token = sess.token;
          state.user = sess.user || state.user;
          state.apiBase = sess.apiBase;
          state.mode = 'online';
          await enterWorkspace({ online: true });
          return;
        }
      }
    } catch (_) {}

    showLoginScreen();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
