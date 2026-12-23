import { MODULES, escapeHtml, showToast, badgeHtml } from './modules/core.js';
import { apiRequest, checkExistingTelegramHealth } from './modules/api.js';

const cfg = window.IAN_ADMIN_CONFIG || {};
const SESSION_KEY = 'ian_admin_session_v2';

const state = {
  session: null,
  activeView: 'dashboard',
  notifyHealth: null,
};

const $ = (id) => document.getElementById(id);

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(data, remember) {
  state.session = data;
  if (remember) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  }
}

function clearSession() {
  state.session = null;
  sessionStorage.removeItem(SESSION_KEY);
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

async function loadTelegramHealth() {
  const url = cfg.existingNotifyHealthUrl || 'https://ian-fintech-notify.y4nnluweh.workers.dev/health';
  try {
    state.notifyHealth = await checkExistingTelegramHealth(url);
  } catch (err) {
    state.notifyHealth = { ok: false, status: 0, latencyMs: 0, error: err.message };
  }
}

function renderDashboard() {
  const h = state.notifyHealth;
  const tgStatus = h ? (h.ok ? 'CONNECTED' : 'ERROR') : 'UNKNOWN';
  return `
    <div class="view-head">
      <div>
        <h2>Dashboard Administrator</h2>
        <p>Ringkasan real-time berdasarkan endpoint yang benar-benar terhubung. Tidak ada angka fiktif.</p>
      </div>
      ${badgeHtml(tgStatus)}
    </div>
    <div class="grid-4">
      <div class="glass-panel kpi-card">
        <small>Existing Notify Worker</small>
        <strong>${tgStatus}</strong>
        <small>${h && h.latencyMs ? `${h.latencyMs} ms` : 'Belum diuji'}</small>
      </div>
      <div class="glass-panel kpi-card">
        <small>Owner Telegram ID</small>
        <strong>${escapeHtml(cfg.ownerTelegramId || '7334836777')}</strong>
        <small>Routing existing dipertahankan</small>
      </div>
      <div class="glass-panel kpi-card">
        <small>Analytics Provider</small>
        <strong>N/A</strong>
        <small>NOT CONFIGURED</small>
      </div>
      <div class="glass-panel kpi-card">
        <small>Versi Admin Panel</small>
        <strong>v${escapeHtml(cfg.appVersion || '2.0.0')}</strong>
        <small>${escapeHtml(cfg.githubBranch || 'main')}</small>
      </div>
    </div>
    <div class="grid-2">
      <div class="glass-panel card-pad">
        <h3>Integrasi Produksi Existing</h3>
        <p>Kotak Saran &amp; bot <code>@IANFintechNotifyBot</code> tetap berjalan pada Worker existing tanpa diubah:</p>
        <p><code>${escapeHtml(cfg.existingNotifyWorkerUrl || 'https://ian-fintech-notify.y4nnluweh.workers.dev')}</code></p>
        <button type="button" class="btn btn-soft btn-sm" id="btnQuickCheckTg">Tes Ulang /health Worker</button>
      </div>
      <div class="glass-panel card-pad">
        <h3>Status Modul Enterprise</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Modul</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>Telegram Notify Health</td><td>${badgeHtml(tgStatus)}</td></tr>
              <tr><td>Admin Auth &amp; RBAC API</td><td>${badgeHtml(state.session ? 'CONNECTED' : 'NOT CONFIGURED')}</td></tr>
              <tr><td>Supabase PostgreSQL Schema</td><td>${badgeHtml('CONFIGURATION REQUIRED')}</td></tr>
              <tr><td>Cloudflare R2 Media Storage</td><td>${badgeHtml('NOT CONFIGURED')}</td></tr>
              <tr><td>GitHub Actions Trigger</td><td>${badgeHtml('NOT CONFIGURED')}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderTelegramView() {
  const h = state.notifyHealth;
  const tgStatus = h ? (h.ok ? 'CONNECTED' : 'ERROR') : 'UNKNOWN';
  return `
    <div class="view-head">
      <div>
        <h2>Telegram Bot Integration Manager</h2>
        <p>Monitoring read-only untuk integrasi existing tanpa mengganti webhook, token, atau handler <code>/start</code>.</p>
      </div>
      ${badgeHtml(tgStatus)}
    </div>
    <div class="grid-2">
      <div class="glass-panel card-pad">
        <h3>Konfigurasi Existing</h3>
        <p><strong>Bot:</strong> @IANFintechBot &amp; @IANFintechNotifyBot</p>
        <p><strong>Worker:</strong> <code>${escapeHtml(cfg.existingNotifyWorkerUrl)}</code></p>
        <p><strong>Health:</strong> <code>${escapeHtml(cfg.existingNotifyHealthUrl)}</code></p>
        <p><strong>Owner ID:</strong> <code>${escapeHtml(cfg.ownerTelegramId)}</code></p>
        <button type="button" class="btn btn-primary btn-sm" id="btnRetestTelegram">Test Connection (/health)</button>
      </div>
      <div class="glass-panel card-pad">
        <h3>Respon Mentah Health Endpoint</h3>
        <pre class="empty-state" style="text-align:left;overflow:auto;">${escapeHtml(JSON.stringify(h || { status: 'Belum dicek' }, null, 2))}</pre>
      </div>
    </div>
  `;
}

function renderGenericModule(mod) {
  return `
    <div class="view-head">
      <div>
        <h2>${escapeHtml(mod.label)}</h2>
        <p>${escapeHtml(mod.desc)}</p>
      </div>
      ${badgeHtml('BACKEND REQUIRED')}
    </div>
    <div class="glass-panel card-pad">
      <div class="empty-state">
        Modul <strong>${escapeHtml(mod.label)}</strong> terhubung ke Admin Backend API (<code>/api/admin/${escapeHtml(mod.id)}</code>).<br />
        Deploy <code>backend/worker/admin-api-worker.js</code> dan jalankan migrasi SQL <code>backend/migrations/001_initial_schema.sql</code> pada Supabase PostgreSQL untuk mengaktifkan penyimpanan nyata.
      </div>
    </div>
  `;
}

async function renderView(viewId) {
  state.activeView = viewId;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewId);
  });

  const ws = $('workspace');
  if (!ws) return;

  if (viewId === 'dashboard') {
    ws.innerHTML = renderDashboard();
    $('btnQuickCheckTg')?.addEventListener('click', async () => {
      await loadTelegramHealth();
      renderView('dashboard');
      showToast('Status /health Telegram Worker diperbarui.', state.notifyHealth?.ok ? 'ok' : 'err');
    });
  } else if (viewId === 'telegram') {
    ws.innerHTML = renderTelegramView();
    $('btnRetestTelegram')?.addEventListener('click', async () => {
      await loadTelegramHealth();
      renderView('telegram');
      showToast(state.notifyHealth?.ok ? 'Worker Telegram CONNECTED.' : 'Gagal menghubungi /health.', state.notifyHealth?.ok ? 'ok' : 'err');
    });
  } else {
    const mod = MODULES.find((m) => m.id === viewId) || MODULES[0];
    ws.innerHTML = renderGenericModule(mod);
  }
  refreshIcons();
}

function openAdminApp() {
  $('authScreen').hidden = true;
  $('adminShell').hidden = false;
  if (state.session?.user) {
    $('adminName').textContent = state.session.user.email || 'Administrator';
    $('adminRole').textContent = state.session.user.role || 'Super Admin';
  }
  loadTelegramHealth().then(() => renderView(state.activeView));
}

function initEvents() {
  $('loginApiUrl').value = cfg.adminApiBaseUrl || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev';

  $('togglePasswordBtn')?.addEventListener('click', () => {
    const inp = $('loginPassword');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  $('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const apiUrl = $('loginApiUrl').value.trim();
    const email = $('loginEmail').value.trim();
    const password = $('loginPassword').value;
    const remember = $('rememberSession').checked;
    const alertEl = $('loginAlert');
    alertEl.textContent = '';

    try {
      const data = await apiRequest({ apiUrl }, '/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      saveSession({ apiUrl, token: data.accessToken, user: data.user }, remember);
      openAdminApp();
      showToast('Login administrator berhasil.', 'ok');
    } catch (err) {
      alertEl.textContent = `Gagal login: ${err.message}. Pastikan backend admin-api-worker.js sudah di-deploy dan dikonfigurasi.`;
    }
  });

  $('logoutBtn')?.addEventListener('click', () => {
    clearSession();
    $('adminShell').hidden = true;
    $('authScreen').hidden = false;
    $('loginPassword').value = '';
    showToast('Sesi ditutup.');
  });

  $('sidebarNav')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-item');
    if (!btn) return;
    $('adminSidebar')?.classList.remove('is-open');
    renderView(btn.dataset.view);
  });

  $('openSidebarBtn')?.addEventListener('click', () => $('adminSidebar')?.classList.add('is-open'));
  $('closeSidebarBtn')?.addEventListener('click', () => $('adminSidebar')?.classList.remove('is-open'));

  $('themeToggleBtn')?.addEventListener('click', () => {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  });

  $('refreshAllBtn')?.addEventListener('click', async () => {
    await loadTelegramHealth();
    renderView(state.activeView);
    showToast('Data monitoring diperbarui.', 'ok');
  });

  const openCmd = () => {
    $('commandModal').hidden = false;
    $('commandSearch').value = '';
    renderCommands('');
    $('commandSearch').focus();
  };
  const renderCommands = (q) => {
    const list = MODULES.filter((m) => m.label.toLowerCase().includes(q.toLowerCase()));
    $('commandList').innerHTML = list
      .map((m) => `<button type="button" class="nav-item" data-cmd="${m.id}"><span>${escapeHtml(m.label)}</span></button>`)
      .join('');
  };
  $('commandPaletteBtn')?.addEventListener('click', openCmd);
  $('closeCommandModal')?.addEventListener('click', () => { $('commandModal').hidden = true; });
  $('commandSearch')?.addEventListener('input', (e) => renderCommands(e.target.value));
  $('commandList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cmd]');
    if (!btn) return;
    $('commandModal').hidden = true;
    renderView(btn.dataset.cmd);
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!$('adminShell').hidden) openCmd();
    }
  });
}

initEvents();
const existing = loadSession();
if (existing && existing.token) {
  state.session = existing;
  openAdminApp();
}
refreshIcons();
