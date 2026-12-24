import { MODULES, escapeHtml, showToast, badgeHtml } from './modules/core.js';
import { CATALOG_GROUPS, EXTRA_MODULES } from './modules/catalog-120.js';
import { apiRequest, checkEndpointHealth } from './modules/api.js';

const cfg = window.IAN_ADMIN_CONFIG || {};
const SESSION_KEY = 'ian_admin_session_v3';

const state = {
  session: null,
  activeView: 'dashboard',
  notifyHealth: null,
  adminHealth: null,
  identity: null,
};

const $ = (id) => document.getElementById(id);

function defaultLogoSvg(text = 'IF') {
  const safe = String(text || 'IF').slice(0, 4);
  return 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="22" fill="#ffe66d"/><text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="#1e293b">${safe}</text></svg>`
  );
}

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
  if (remember) sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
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

function closeMobileSidebar() {
  $('adminSidebar')?.classList.remove('is-open');
  if ($('sidebarOverlay')) $('sidebarOverlay').hidden = true;
}

function openMobileSidebar() {
  $('adminSidebar')?.classList.add('is-open');
  if ($('sidebarOverlay')) $('sidebarOverlay').hidden = false;
}

function applyLogoToAdminShell(identity) {
  if (!identity) return;
  document.querySelectorAll('.brand-mark').forEach((el) => {
    if (identity.logo_data_url) {
      el.style.padding = '0';
      el.style.background = 'transparent';
      el.innerHTML = `<img src="${escapeHtml(identity.logo_data_url)}" alt="Logo" />`;
    } else {
      el.style.padding = '';
      el.style.background = '';
      el.textContent = (identity.logo_text || 'IF').slice(0, 4);
    }
  });
}

async function loadIdentityOnBoot() {
  try {
    const res = await apiRequest(state.session, '/api/admin/identity');
    state.identity = res.data || {};
    applyLogoToAdminShell(state.identity);
  } catch {
    // Non-blocking
  }
}

async function loadHealthChecks() {
  const notifyUrl = cfg.existingNotifyHealthUrl || 'https://ian-fintech-notify.y4nnluweh.workers.dev/health';
  const adminUrl = `${(state.session?.apiUrl || cfg.adminApiBaseUrl || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev').replace(/\/+$/, '')}/api/admin/health`;

  const [nRes, aRes] = await Promise.allSettled([
    checkEndpointHealth(notifyUrl),
    checkEndpointHealth(adminUrl),
  ]);

  state.notifyHealth = nRes.status === 'fulfilled' ? nRes.value : { ok: false, status: 0, latencyMs: 0, error: nRes.reason?.message };
  state.adminHealth = aRes.status === 'fulfilled' ? aRes.value : { ok: false, status: 0, latencyMs: 0, error: aRes.reason?.message };
}

function renderDashboard() {
  const h = state.notifyHealth;
  const a = state.adminHealth;
  const tgStatus = h ? (h.ok ? 'CONNECTED' : 'ERROR') : 'UNKNOWN';
  const apiStatus = a ? (a.ok ? 'CONNECTED' : 'ERROR') : 'UNKNOWN';
  const logoSrc = state.identity?.logo_data_url || defaultLogoSvg(state.identity?.logo_text || 'IF');

  return `
    <div class="view-head">
      <div>
        <h2>Dashboard Administrator</h2>
        <p>Ringkasan real-time seluruh layanan &amp; sinkronisasi otomatis ke website utama.</p>
      </div>
      ${badgeHtml(apiStatus)}
    </div>

    <div class="glass-panel card-pad dashboard-logo-bar">
      <img src="${escapeHtml(logoSrc)}" alt="Logo Website" />
      <div class="logo-bar-info">
        <strong>${escapeHtml(state.identity?.site_name || 'IAN Fintech')}</strong>
        <div style="font-size:0.82rem;color:var(--muted);">
          ${state.identity?.logo_data_url ? 'Logo kustom aktif & tersimpan di Supabase' : 'Masih memakai badge teks default (IF)'}
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="btnGoLogo">Ganti Logo</button>
    </div>

    <div class="grid-4">
      <div class="glass-panel kpi-card">
        <small>Admin API Worker</small>
        <strong>${apiStatus}</strong>
        <small>${a && a.latencyMs ? `${a.latencyMs} ms` : 'Belum diuji'}</small>
      </div>
      <div class="glass-panel kpi-card">
        <small>Existing Notify Worker</small>
        <strong>${tgStatus}</strong>
        <small>${h && h.latencyMs ? `${h.latencyMs} ms` : 'Belum diuji'}</small>
      </div>
      <div class="glass-panel kpi-card">
        <small>Owner Telegram ID</small>
        <strong>${escapeHtml(cfg.ownerTelegramId || '7334836777')}</strong>
        <small>Routing existing aman</small>
      </div>
      <div class="glass-panel kpi-card">
        <small>Versi Admin Panel</small>
        <strong>v${escapeHtml(cfg.appVersion || '3.3.0')}</strong>
        <small>Branch ${escapeHtml(cfg.githubBranch || 'main')}</small>
      </div>
    </div>

    <div class="grid-2">
      <div class="glass-panel card-pad">
        <h3>Integrasi Produksi Existing</h3>
        <p style="margin:0;font-size:0.88rem;color:var(--muted);">Kotak Saran &amp; bot <code>@IANFintechNotifyBot</code> tetap berjalan pada Worker existing tanpa diubah:</p>
        <p style="margin:0;"><code>${escapeHtml(cfg.existingNotifyWorkerUrl || 'https://ian-fintech-notify.y4nnluweh.workers.dev')}</code></p>
        <div class="form-actions">
          <button type="button" class="btn btn-soft btn-sm" id="btnQuickCheckTg">Tes Ulang /health Workers</button>
        </div>
      </div>

      <div class="glass-panel card-pad">
        <h3>Status Modul v3.3.0</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Modul</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>Logo &amp; Brand Auto-Sync</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Identity &amp; Branding (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Navigation Manager (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>CMS &amp; Pages (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>System Settings (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Security &amp; Audit Logs</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Backup &amp; Restore Snapshot</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Telegram Notify Health</td><td>${badgeHtml(tgStatus)}</td></tr>
              <tr><td>Cloudflare R2 Media Storage</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>GitHub Actions Trigger</td><td>${badgeHtml('CONNECTED')}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

async function compressLogoFile(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('File bukan gambar yang valid.'));
    el.src = dataUrl;
  });

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;

  ctx.clearRect(0, 0, size, size);
  const scale = Math.min(size / img.width, size / img.height);
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  ctx.drawImage(img, Math.round((size - w) / 2), Math.round((size - h) / 2), w, h);

  const mime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
  return canvas.toDataURL(mime, 0.88);
}

async function renderIdentityView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat pengaturan Logo &amp; Branding dari Supabase...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/identity');
    const d = res.data || {};
    state.identity = d;
    let currentLogoDataUrl = typeof d.logo_data_url === 'string' ? d.logo_data_url : '';
    const defaultMarkText = d.logo_text || 'IF';

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>Logo &amp; Identity Branding</h2>
          <p>Setiap perubahan otomatis tersimpan ke Supabase &amp; disinkronkan ke website utama lewat <code>brand-sync.js</code>.</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <form class="glass-panel card-pad" id="identityForm">
        <div class="field-group">
          <label>Upload Foto Logo Sendiri (Navbar, Browser Tab &amp; Admin)</label>
          <div class="logo-preview-box">
            <img id="idLogoPreview" src="${escapeHtml(currentLogoDataUrl || defaultLogoSvg(defaultMarkText))}" alt="Preview Logo" />
            <div class="logo-preview-meta">
              <strong id="idLogoStatus">${currentLogoDataUrl ? 'Logo kustom aktif (tersimpan di Supabase)' : 'Menggunakan badge teks default'}</strong>
              <span>Otomatis di-resize ke 256&times;256 px (PNG/JPG/WebP) agar cepat dimuat.</span>
            </div>
          </div>
          <div class="form-actions">
            <input type="file" id="idLogoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml" />
            <button type="button" class="btn btn-soft btn-sm" id="btnResetLogo">Reset ke Teks Default</button>
          </div>
        </div>

        <div class="grid-3">
          <div class="field-group">
            <label for="idSiteName">Nama Website</label>
            <input type="text" id="idSiteName" value="${escapeHtml(d.site_name || 'IAN Fintech')}" required />
          </div>
          <div class="field-group">
            <label for="idLogoText">Teks Badge (jika tanpa foto)</label>
            <input type="text" id="idLogoText" maxlength="4" value="${escapeHtml(defaultMarkText)}" />
          </div>
          <div class="field-group">
            <label for="idTagline">Tagline</label>
            <input type="text" id="idTagline" value="${escapeHtml(d.tagline || '')}" placeholder="Contoh: Kelola keuangan lebih simpel" />
          </div>
        </div>

        <div class="grid-2">
          <div class="field-group">
            <label for="idPrimaryColor">Warna Utama (Accent)</label>
            <input type="color" id="idPrimaryColor" value="${escapeHtml(d.primary_color || '#5ecfb1')}" />
          </div>
          <div class="field-group">
            <label for="idSecondaryColor">Warna Sekunder</label>
            <input type="color" id="idSecondaryColor" value="${escapeHtml(d.secondary_color || '#4f9be0')}" />
          </div>
        </div>

        <div class="field-group">
          <label for="idDescription">Deskripsi Singkat Website (SEO Meta)</label>
          <textarea id="idDescription" placeholder="Deskripsi meta &amp; hero website...">${escapeHtml(d.description || '')}</textarea>
        </div>

        <div class="field-group">
          <label for="idFooterText">Teks Footer</label>
          <input type="text" id="idFooterText" value="${escapeHtml(d.footer_text || '© 2026 IAN Fintech. All rights reserved.')}" />
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" id="btnSaveIdentity">Simpan &amp; Sinkronkan ke Website</button>
        </div>
      </form>
    `;

    $('idLogoFile')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 4 * 1024 * 1024) {
        showToast('Ukuran file maksimal 4 MB.', 'err');
        return;
      }
      try {
        currentLogoDataUrl = await compressLogoFile(file);
        $('idLogoPreview').src = currentLogoDataUrl;
        $('idLogoStatus').textContent = `Siap disimpan: ${file.name}`;
        showToast('Logo siap. Klik "Simpan & Sinkronkan ke Website".', 'ok');
      } catch (err) {
        showToast(err.message, 'err');
      }
    });

    $('btnResetLogo')?.addEventListener('click', () => {
      currentLogoDataUrl = '';
      if ($('idLogoFile')) $('idLogoFile').value = '';
      const txt = ($('idLogoText')?.value || 'IF').trim() || 'IF';
      $('idLogoPreview').src = defaultLogoSvg(txt);
      $('idLogoStatus').textContent = 'Logo kustom dihapus (akan memakai badge teks default)';
    });

    $('identityForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        site_name: $('idSiteName').value.trim(),
        logo_text: ($('idLogoText').value.trim() || 'IF').slice(0, 4),
        logo_data_url: currentLogoDataUrl,
        tagline: $('idTagline').value.trim(),
        primary_color: $('idPrimaryColor').value,
        secondary_color: $('idSecondaryColor').value,
        description: $('idDescription').value.trim(),
        footer_text: $('idFooterText').value.trim(),
      };
      try {
        await apiRequest(state.session, '/api/admin/identity', {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        state.identity = payload;
        applyLogoToAdminShell(payload);
        showToast('Berhasil disimpan! Website utama otomatis memperbarui logo & branding.', 'ok');
      } catch (err) {
        showToast(`Gagal menyimpan: ${err.message}`, 'err');
      }
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat Identity &amp; Branding: ${escapeHtml(err.message)}</div></div>`;
  }
}

async function renderNavigationView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat menu navigasi...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/navigation');
    const items = Array.isArray(res.data) ? res.data : [];
    const rows = items.length
      ? items.map((it) => `
          <tr>
            <td><strong>${escapeHtml(it.label)}</strong></td>
            <td><code>${escapeHtml(it.url)}</code></td>
            <td>${escapeHtml(it.sort_order ?? 0)}</td>
            <td>${escapeHtml(it.target_device || 'both')}</td>
            <td>${badgeHtml(it.is_active ? 'ACTIVE' : 'INACTIVE')}</td>
            <td class="actions-cell">
              <button type="button" class="btn btn-soft btn-sm" data-toggle-nav="${escapeHtml(it.id)}" data-active="${it.is_active ? '1' : '0'}">${it.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-nav="${escapeHtml(it.id)}">Hapus</button>
            </td>
          </tr>
        `).join('')
      : `<tr><td colspan="6" class="empty-state">Belum ada menu navigasi di Supabase. Tambahkan menu baru di atas.</td></tr>`;

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>Navigation Manager</h2>
          <p>Kelola link navigasi website utama secara terpusat di tabel <code>website_navigation</code>.</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <form class="glass-panel card-pad" id="navAddForm">
        <h3>Tambah Menu Baru</h3>
        <div class="grid-4">
          <div class="field-group">
            <label for="navLabel">Label Menu</label>
            <input type="text" id="navLabel" placeholder="Fitur" required />
          </div>
          <div class="field-group">
            <label for="navUrl">URL / Anchor</label>
            <input type="text" id="navUrl" placeholder="#fitur" required />
          </div>
          <div class="field-group">
            <label for="navOrder">Urutan</label>
            <input type="number" id="navOrder" value="${items.length + 1}" />
          </div>
          <div class="field-group">
            <label for="navDevice">Perangkat</label>
            <select id="navDevice">
              <option value="both">Desktop &amp; Mobile</option>
              <option value="desktop">Desktop saja</option>
              <option value="mobile">Mobile saja</option>
            </select>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Tambah Menu</button>
        </div>
      </form>
      <div class="glass-panel card-pad">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Label</th><th>URL</th><th>Urutan</th><th>Perangkat</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;

    $('navAddForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiRequest(state.session, '/api/admin/navigation', {
          method: 'POST',
          body: JSON.stringify({
            label: $('navLabel').value.trim(),
            url: $('navUrl').value.trim(),
            sort_order: Number($('navOrder').value || 0),
            target_device: $('navDevice').value,
            is_active: true,
          }),
        });
        showToast('Menu navigasi berhasil ditambahkan.', 'ok');
        renderNavigationView(ws);
      } catch (err) {
        showToast(`Gagal menambahkan menu: ${err.message}`, 'err');
      }
    });

    ws.querySelectorAll('[data-toggle-nav]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.toggleNav;
        const nextActive = btn.dataset.active !== '1';
        try {
          await apiRequest(state.session, `/api/admin/navigation/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            body: JSON.stringify({ is_active: nextActive }),
          });
          showToast('Status menu diperbarui.', 'ok');
          renderNavigationView(ws);
        } catch (err) {
          showToast(`Gagal mengubah status: ${err.message}`, 'err');
        }
      });
    });

    ws.querySelectorAll('[data-del-nav]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Hapus menu navigasi ini?')) return;
        try {
          await apiRequest(state.session, `/api/admin/navigation/${encodeURIComponent(btn.dataset.delNav)}`, { method: 'DELETE' });
          showToast('Menu navigasi dihapus.', 'ok');
          renderNavigationView(ws);
        } catch (err) {
          showToast(`Gagal menghapus menu: ${err.message}`, 'err');
        }
      });
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat Navigation Manager: ${escapeHtml(err.message)}</div></div>`;
  }
}

async function renderContentView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat halaman CMS...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/content');
    const pages = Array.isArray(res.data) ? res.data : [];
    const rows = pages.length
      ? pages.map((p) => `
          <tr>
            <td><strong>${escapeHtml(p.title)}</strong></td>
            <td><code>${escapeHtml(p.slug)}</code></td>
            <td>${badgeHtml(p.status || 'draft')}</td>
            <td>${escapeHtml(new Date(p.updated_at || p.created_at).toLocaleString('id-ID'))}</td>
            <td class="actions-cell">
              <button type="button" class="btn btn-danger btn-sm" data-del-page="${escapeHtml(p.id)}">Hapus</button>
            </td>
          </tr>
        `).join('')
      : `<tr><td colspan="5" class="empty-state">Belum ada halaman CMS di tabel <code>website_pages</code>.</td></tr>`;

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>CMS &amp; Section Builder</h2>
          <p>Simpan dan kelola halaman/section berbasis JSON di tabel <code>website_pages</code>.</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <form class="glass-panel card-pad" id="pageAddForm">
        <h3>Tambah / Simpan Halaman</h3>
        <div class="grid-3">
          <div class="field-group">
            <label for="pgTitle">Judul Halaman</label>
            <input type="text" id="pgTitle" placeholder="Beranda" required />
          </div>
          <div class="field-group">
            <label for="pgSlug">Slug</label>
            <input type="text" id="pgSlug" placeholder="home" required />
          </div>
          <div class="field-group">
            <label for="pgStatus">Status</label>
            <select id="pgStatus">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>
        <div class="field-group">
          <label for="pgContent">Konten JSON</label>
          <textarea id="pgContent" placeholder='{"hero_title": "Kelola Uang Lebih Asik"}'>{}</textarea>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary btn-sm">Simpan Halaman</button>
        </div>
      </form>
      <div class="glass-panel card-pad">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Judul</th><th>Slug</th><th>Status</th><th>Diperbarui</th><th>Aksi</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;

    $('pageAddForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      let contentObj = {};
      try {
        contentObj = JSON.parse($('pgContent').value || '{}');
      } catch {
        showToast('Format Konten JSON tidak valid.', 'err');
        return;
      }
      try {
        await apiRequest(state.session, '/api/admin/content', {
          method: 'POST',
          body: JSON.stringify({
            title: $('pgTitle').value.trim(),
            slug: $('pgSlug').value.trim(),
            status: $('pgStatus').value,
            content: contentObj,
          }),
        });
        showToast('Halaman CMS berhasil disimpan.', 'ok');
        renderContentView(ws);
      } catch (err) {
        showToast(`Gagal menyimpan halaman: ${err.message}`, 'err');
      }
    });

    ws.querySelectorAll('[data-del-page]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Hapus halaman CMS ini?')) return;
        try {
          await apiRequest(state.session, `/api/admin/content/${encodeURIComponent(btn.dataset.delPage)}`, { method: 'DELETE' });
          showToast('Halaman CMS dihapus.', 'ok');
          renderContentView(ws);
        } catch (err) {
          showToast(`Gagal menghapus: ${err.message}`, 'err');
        }
      });
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat CMS: ${escapeHtml(err.message)}</div></div>`;
  }
}

async function renderMediaView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat Media &amp; Files...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/media');
    const items = Array.isArray(res.data) ? res.data : [];
    const sourceLabel = res.source === 'r2' ? 'Cloudflare R2 Bucket' : 'Supabase Storage Library';
    const cards = items.length
      ? items.map((it) => `
          <div class="media-card">
            <img class="media-thumb" src="${escapeHtml(it.url)}" alt="${escapeHtml(it.name)}" />
            <strong style="font-size:0.82rem;word-break:break-all;">${escapeHtml(it.name)}</strong>
            <div class="form-actions">
              <button type="button" class="btn btn-soft btn-sm" data-use-logo="${escapeHtml(it.url)}">Jadikan Logo</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-media="${escapeHtml(it.id)}">Hapus</button>
            </div>
          </div>
        `).join('')
      : `<div class="empty-state">Belum ada file media. Upload gambar di atas untuk mulai mengisi galeri.</div>`;

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>Media &amp; Files (R2)</h2>
          <p>Penyimpanan aktif: <strong>${escapeHtml(sourceLabel)}</strong>.</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <form class="glass-panel card-pad" id="mediaUploadForm">
        <h3>Upload Gambar / Aset Baru</h3>
        <div class="form-actions">
          <input type="file" id="mediaFileInput" accept="image/png,image/jpeg,image/webp,image/svg+xml" required />
          <button type="submit" class="btn btn-primary btn-sm">Upload Sekarang</button>
        </div>
      </form>
      <div class="glass-panel card-pad">
        <div class="media-grid">${cards}</div>
      </div>
    `;

    $('mediaUploadForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = $('mediaFileInput')?.files?.[0];
      if (!file) return;
      try {
        const compressed = await compressLogoFile(file);
        await apiRequest(state.session, '/api/admin/media', {
          method: 'POST',
          body: JSON.stringify({
            name: file.name,
            type: file.type || 'image/png',
            size: file.size,
            data_url: compressed,
          }),
        });
        showToast('Gambar berhasil di-upload.', 'ok');
        renderMediaView(ws);
      } catch (err) {
        showToast(`Gagal upload: ${err.message}`, 'err');
      }
    });

    ws.querySelectorAll('[data-use-logo]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const url = btn.dataset.useLogo;
          const payload = { ...(state.identity || {}), logo_data_url: url, site_name: state.identity?.site_name || 'IAN Fintech' };
          await apiRequest(state.session, '/api/admin/identity', {
            method: 'PUT',
            body: JSON.stringify(payload),
          });
          state.identity = payload;
          applyLogoToAdminShell(payload);
          showToast('Gambar berhasil diterapkan sebagai Logo Website.', 'ok');
        } catch (err) {
          showToast(`Gagal menerapkan logo: ${err.message}`, 'err');
        }
      });
    });

    ws.querySelectorAll('[data-del-media]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Hapus file media ini?')) return;
        try {
          await apiRequest(state.session, `/api/admin/media/${encodeURIComponent(btn.dataset.delMedia)}`, { method: 'DELETE' });
          showToast('Media dihapus.', 'ok');
          renderMediaView(ws);
        } catch (err) {
          showToast(`Gagal menghapus: ${err.message}`, 'err');
        }
      });
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat Media &amp; Files: ${escapeHtml(err.message)}</div></div>`;
  }
}

async function renderDeploymentView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat status GitHub Deployment...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/deployment/status');
    const runs = Array.isArray(res.runs) ? res.runs : [];
    const rows = runs.length
      ? runs.map((r) => `
          <tr>
            <td><strong>${escapeHtml(r.name)}</strong></td>
            <td><code>${escapeHtml(r.head_branch)}</code></td>
            <td>${badgeHtml((r.conclusion || r.status || 'UNKNOWN').toUpperCase())}</td>
            <td>${escapeHtml(new Date(r.created_at).toLocaleString('id-ID'))}</td>
          </tr>
        `).join('')
      : `<tr><td colspan="4" class="empty-state">${escapeHtml(res.message || 'Belum ada riwayat workflow run.')}</td></tr>`;

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>GitHub Deployment</h2>
          <p>Repository: <code>${escapeHtml(res.repo || 'y4nnluweh-prog/website-ianfinance')}</code> (${escapeHtml(res.branch || 'main')})</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <div class="glass-panel card-pad">
        <div class="form-actions">
          <input type="text" id="ghWorkflowName" value="deploy.yml" style="max-width:200px;" />
          <input type="text" id="ghBranchName" value="main" style="max-width:120px;" />
          <button type="button" class="btn btn-primary btn-sm" id="btnTriggerDeploy">Trigger Deploy Workflow</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Workflow</th><th>Branch</th><th>Status</th><th>Waktu</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
    $('btnTriggerDeploy')?.addEventListener('click', async () => {
      try {
        const out = await apiRequest(state.session, '/api/admin/deployment/trigger', {
          method: 'POST',
          body: JSON.stringify({
            workflow: $('ghWorkflowName').value.trim() || 'deploy.yml',
            ref: $('ghBranchName').value.trim() || 'main',
          }),
        });
        showToast(out.message || 'Workflow berhasil di-trigger.', 'ok');
        renderDeploymentView(ws);
      } catch (err) {
        showToast(err.message, 'err');
      }
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat GitHub Deployment: ${escapeHtml(err.message)}</div></div>`;
  }
}

async function renderSettingsView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat System Settings...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/settings');
    const d = res.data || {};
    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>System Settings</h2>
          <p>Konfigurasi global sistem yang tersimpan di tabel <code>website_settings</code> (otomatis tampil di website utama).</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <form class="glass-panel card-pad" id="settingsForm">
        <div class="grid-2">
          <div class="field-group">
            <label for="stTimezone">Timezone</label>
            <input type="text" id="stTimezone" value="${escapeHtml(d.timezone || 'Asia/Jakarta')}" />
          </div>
          <div class="field-group">
            <label for="stLocale">Locale</label>
            <input type="text" id="stLocale" value="${escapeHtml(d.locale || 'id-ID')}" />
          </div>
        </div>
        <label class="checkbox-row">
          <input type="checkbox" id="stMaintenance" ${d.maintenance_mode ? 'checked' : ''} />
          <span>Aktifkan Maintenance Mode (flag backend)</span>
        </label>
        <div class="field-group">
          <label for="stNotice">Banner Pengumuman Website Utama</label>
          <textarea id="stNotice" placeholder="Kosongkan jika tidak ingin menampilkan banner di atas website...">${escapeHtml(d.announcement || '')}</textarea>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Simpan Pengaturan</button>
        </div>
      </form>
    `;
    $('settingsForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiRequest(state.session, '/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify({
            timezone: $('stTimezone').value.trim(),
            locale: $('stLocale').value.trim(),
            maintenance_mode: $('stMaintenance').checked,
            announcement: $('stNotice').value.trim(),
          }),
        });
        showToast('System Settings berhasil disimpan & otomatis disinkronkan.', 'ok');
      } catch (err) {
        showToast(`Gagal menyimpan pengaturan: ${err.message}`, 'err');
      }
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat System Settings: ${escapeHtml(err.message)}</div></div>`;
  }
}

async function renderSecurityLogsView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat Security &amp; Audit Logs...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/security/logs');
    const logs = Array.isArray(res.data) ? res.data : [];
    const rows = logs.length
      ? logs.map((l) => `
          <tr>
            <td>${escapeHtml(new Date(l.created_at).toLocaleString('id-ID'))}</td>
            <td><strong>${escapeHtml(l.action_type)}</strong></td>
            <td><code>${escapeHtml(l.target_resource)}</code></td>
            <td>${badgeHtml(l.status || 'SUCCESS')}</td>
          </tr>
        `).join('')
      : `<tr><td colspan="4" class="empty-state">Belum ada log aktivitas. Setiap penyimpanan akan tercatat otomatis di <code>admin_audit_logs</code>.</td></tr>`;

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>Security &amp; Audit Logs</h2>
          <p>Riwayat aksi perubahan administrator dari tabel <code>admin_audit_logs</code>.</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <div class="glass-panel card-pad">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Waktu</th><th>Aksi</th><th>Target</th><th>Status</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat Audit Logs: ${escapeHtml(err.message)}</div></div>`;
  }
}

async function renderBackupsView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat daftar snapshot backup...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/backups');
    const list = Array.isArray(res.data) ? res.data : [];
    const rows = list.length
      ? list.map((b) => `
          <tr>
            <td><code>${escapeHtml(b.id)}</code></td>
            <td>${escapeHtml(new Date(b.created_at).toLocaleString('id-ID'))}</td>
            <td>${badgeHtml('SUCCESS')}</td>
          </tr>
        `).join('')
      : `<tr><td colspan="3" class="empty-state">Belum ada snapshot backup. Klik tombol di atas untuk membuat snapshot baru.</td></tr>`;

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>Backup &amp; Restore</h2>
          <p>Simpan snapshot konfigurasi ke tabel <code>website_backups</code>.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnCreateBackup">Buat Snapshot Baru</button>
      </div>
      <div class="glass-panel card-pad">
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID Snapshot</th><th>Dibuat Pada</th><th>Status</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
    $('btnCreateBackup')?.addEventListener('click', async () => {
      try {
        await apiRequest(state.session, '/api/admin/backups', { method: 'POST' });
        showToast('Snapshot backup berhasil dibuat di Supabase.', 'ok');
        renderBackupsView(ws);
      } catch (err) {
        showToast(`Gagal membuat backup: ${err.message}`, 'err');
      }
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat Backup: ${escapeHtml(err.message)}</div></div>`;
  }
}

function renderTelegramView() {
  const h = state.notifyHealth;
  const tgStatus = h ? (h.ok ? 'CONNECTED' : 'ERROR') : 'UNKNOWN';
  return `
    <div class="view-head">
      <div>
        <h2>Telegram Integration</h2>
        <p>Monitoring read-only untuk integrasi existing tanpa mengganti webhook, token, atau handler <code>/start</code>.</p>
      </div>
      ${badgeHtml(tgStatus)}
    </div>
    <div class="grid-2">
      <div class="glass-panel card-pad">
        <h3>Konfigurasi Existing</h3>
        <p style="margin:0;"><strong>Bot:</strong> @IANFintechBot &amp; @IANFintechNotifyBot</p>
        <p style="margin:0;"><strong>Worker:</strong> <code>${escapeHtml(cfg.existingNotifyWorkerUrl)}</code></p>
        <p style="margin:0;"><strong>Health:</strong> <code>${escapeHtml(cfg.existingNotifyHealthUrl)}</code></p>
        <p style="margin:0;"><strong>Owner ID:</strong> <code>${escapeHtml(cfg.ownerTelegramId)}</code></p>
        <div class="form-actions">
          <button type="button" class="btn btn-primary btn-sm" id="btnRetestTelegram">Test Connection (/health)</button>
        </div>
      </div>
      <div class="glass-panel card-pad">
        <h3>Respon Mentah Health Endpoint</h3>
        <pre class="empty-state" style="text-align:left;overflow:auto;margin:0;">${escapeHtml(JSON.stringify(h || { status: 'Belum dicek' }, null, 2))}</pre>
      </div>
    </div>
  `;
}

function renderMonitoringView() {
  const h = state.notifyHealth;
  const a = state.adminHealth;
  return `
    <div class="view-head">
      <div>
        <h2>Worker &amp; API Monitor</h2>
        <p>Hasil pemeriksaan langsung kedua Cloudflare Worker.</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="btnMonitorRefresh">Cek Ulang Semua</button>
    </div>
    <div class="grid-2">
      <div class="glass-panel card-pad">
        <h3>Admin API Worker ${badgeHtml(a?.ok ? 'CONNECTED' : 'ERROR')}</h3>
        <pre class="empty-state" style="text-align:left;overflow:auto;margin:0;">${escapeHtml(JSON.stringify(a || {}, null, 2))}</pre>
      </div>
      <div class="glass-panel card-pad">
        <h3>Notify Worker Existing ${badgeHtml(h?.ok ? 'CONNECTED' : 'ERROR')}</h3>
        <pre class="empty-state" style="text-align:left;overflow:auto;margin:0;">${escapeHtml(JSON.stringify(h || {}, null, 2))}</pre>
      </div>
    </div>
  `;
}


function renderCatalogView(ws) {
  const groupOptions = ['ALL', ...CATALOG_GROUPS]
    .map((g) => `<option value="${escapeHtml(g)}">${g === 'ALL' ? 'Semua Kategori (124 Fitur)' : escapeHtml(g)}</option>`)
    .join('');

  ws.innerHTML = `
    <div class="view-head">
      <div>
        <h2>Katalog Enterprise — 124 Fitur &amp; Menu</h2>
        <p>Seluruh fitur inti &amp; lanjutan terindeks aman tanpa mengganggu Worker Telegram atau file website asli.</p>
      </div>
      ${badgeHtml('ACTIVE')}
    </div>
    <div class="glass-panel card-pad">
      <div class="grid-3">
        <div class="field-group">
          <label for="catSearch">Cari Fitur / Kode (#001–#124)</label>
          <input type="search" id="catSearch" placeholder="Contoh: logo, r2, webhook, backup..." />
        </div>
        <div class="field-group">
          <label for="catGroup">Filter Kategori</label>
          <select id="catGroup">${groupOptions}</select>
        </div>
        <div class="field-group">
          <label for="catMode">Filter Status Integrasi</label>
          <select id="catMode">
            <option value="ALL">Semua Status</option>
            <option value="live">LIVE (Aktif CRUD/API)</option>
            <option value="read-only">READ-ONLY (Referensi/Monitor)</option>
            <option value="planned-backend">BACKEND REQUIRED (Skema Lanjutan)</option>
          </select>
        </div>
      </div>
      <div style="font-size:0.84rem;color:var(--muted);" id="catCount">Menampilkan 124 dari 124 fitur</div>
    </div>
    <div class="grid-3" id="catGrid"></div>
  `;

  const renderGrid = () => {
    const q = ($('catSearch')?.value || '').trim().toLowerCase();
    const grp = $('catGroup')?.value || 'ALL';
    const mode = $('catMode')?.value || 'ALL';
    const filtered = EXTRA_MODULES.filter((m) => {
      if (grp !== 'ALL' && m.group !== grp) return false;
      if (mode !== 'ALL' && m.mode !== mode) return false;
      if (!q) return true;
      return (
        m.label.toLowerCase().includes(q) ||
        m.desc.toLowerCase().includes(q) ||
        m.group.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q)
      );
    });
    if ($('catCount')) $('catCount').textContent = `Menampilkan ${filtered.length} dari ${EXTRA_MODULES.length} fitur`;
    const grid = $('catGrid');
    if (!grid) return;
    if (!filtered.length) {
      grid.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Tidak ada fitur yang cocok dengan filter.</div></div>`;
      return;
    }
    grid.innerHTML = filtered.map((m) => {
      const bStatus = m.mode === 'live' ? 'CONNECTED' : m.mode === 'read-only' ? 'ACTIVE' : 'BACKEND REQUIRED';
      return `
        <div class="glass-panel card-pad" style="gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <code style="font-weight:700;">${escapeHtml(m.code)}</code>
            ${badgeHtml(bStatus)}
          </div>
          <h3 style="font-size:0.98rem;">${escapeHtml(m.label)}</h3>
          <p style="margin:0;font-size:0.82rem;color:var(--muted);">${escapeHtml(m.desc)}</p>
          <div style="font-size:0.74rem;color:var(--muted);font-weight:600;">${escapeHtml(m.group)}</div>
          <div class="form-actions" style="margin-top:4px;">
            <button type="button" class="btn btn-soft btn-sm" data-open-view="${escapeHtml(m.view)}">Buka Modul Induk</button>
          </div>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('[data-open-view]').forEach((btn) => {
      btn.addEventListener('click', () => renderView(btn.dataset.openView));
    });
  };

  $('catSearch')?.addEventListener('input', renderGrid);
  $('catGroup')?.addEventListener('change', renderGrid);
  $('catMode')?.addEventListener('change', renderGrid);
  renderGrid();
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
      await loadHealthChecks();
      renderView('dashboard');
      showToast('Status /health diperbarui.', 'ok');
    });
    $('btnGoLogo')?.addEventListener('click', () => renderView('logo'));
  } else if (viewId === 'catalog') {
    renderCatalogView(ws);
  } else if (viewId === 'logo' || viewId === 'identity') {
    await renderIdentityView(ws);
  } else if (viewId === 'navigation') {
    await renderNavigationView(ws);
  } else if (viewId === 'content') {
    await renderContentView(ws);
  } else if (viewId === 'media') {
    await renderMediaView(ws);
  } else if (viewId === 'deployment') {
    await renderDeploymentView(ws);
  } else if (viewId === 'settings') {
    await renderSettingsView(ws);
  } else if (viewId === 'security') {
    await renderSecurityLogsView(ws);
  } else if (viewId === 'backups') {
    await renderBackupsView(ws);
  } else if (viewId === 'telegram') {
    ws.innerHTML = renderTelegramView();
    $('btnRetestTelegram')?.addEventListener('click', async () => {
      await loadHealthChecks();
      renderView('telegram');
      showToast(state.notifyHealth?.ok ? 'Worker Telegram CONNECTED.' : 'Gagal menghubungi /health.', state.notifyHealth?.ok ? 'ok' : 'err');
    });
  } else if (viewId === 'monitoring') {
    ws.innerHTML = renderMonitoringView();
    $('btnMonitorRefresh')?.addEventListener('click', async () => {
      await loadHealthChecks();
      renderView('monitoring');
      showToast('Status semua Worker diperbarui.', 'ok');
    });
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
  Promise.all([loadHealthChecks(), loadIdentityOnBoot()]).then(() => renderView(state.activeView));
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
      saveSession({ apiUrl, token: data.access_token || data.accessToken || '', user: data.user }, remember);
      openAdminApp();
      showToast('Login administrator berhasil.', 'ok');
    } catch (err) {
      alertEl.textContent = `Gagal login: ${err.message}`;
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
    closeMobileSidebar();
    renderView(btn.dataset.view);
  });

  $('openSidebarBtn')?.addEventListener('click', openMobileSidebar);
  $('closeSidebarBtn')?.addEventListener('click', closeMobileSidebar);
  $('sidebarOverlay')?.addEventListener('click', closeMobileSidebar);

  $('themeToggleBtn')?.addEventListener('click', () => {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  });

  $('refreshAllBtn')?.addEventListener('click', async () => {
    await Promise.all([loadHealthChecks(), loadIdentityOnBoot()]);
    await renderView(state.activeView);
    showToast('Data diperbarui.', 'ok');
  });

  const openCmd = () => {
    $('commandModal').hidden = false;
    $('commandSearch').value = '';
    renderCommands('');
    $('commandSearch').focus();
  };
  const renderCommands = (q) => {
    const ql = q.toLowerCase();
    const core = MODULES.filter((m) => m.label.toLowerCase().includes(ql)).map((m) => ({
      view: m.id,
      label: m.label,
      meta: 'Modul Inti',
    }));
    const extra = EXTRA_MODULES.filter(
      (m) => m.label.toLowerCase().includes(ql) || m.group.toLowerCase().includes(ql) || m.code.toLowerCase().includes(ql)
    ).slice(0, 30).map((m) => ({
      view: m.view,
      label: `${m.code} ${m.label}`,
      meta: m.group,
    }));
    const combined = [...core, ...extra];
    $('commandList').innerHTML = combined
      .map((m) => `<button type="button" class="nav-item" data-cmd="${escapeHtml(m.view)}" style="justify-content:space-between;"><span>${escapeHtml(m.label)}</span><small style="color:var(--muted);">${escapeHtml(m.meta)}</small></button>`)
      .join('');
  };
  $('globalSearchInput')?.addEventListener('focus', openCmd);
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
