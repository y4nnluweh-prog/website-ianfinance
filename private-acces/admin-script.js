import { MODULES, escapeHtml, showToast, badgeHtml } from './modules/core.js';
import { apiRequest, checkEndpointHealth } from './modules/api.js';

const cfg = window.IAN_ADMIN_CONFIG || {};
const SESSION_KEY = 'ian_admin_session_v3';

const state = {
  session: null,
  activeView: 'dashboard',
  notifyHealth: null,
  adminHealth: null,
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
  return `
    <div class="view-head">
      <div>
        <h2>Dashboard Administrator</h2>
        <p>Ringkasan real-time berdasarkan endpoint &amp; database Supabase yang benar-benar terhubung.</p>
      </div>
      ${badgeHtml(apiStatus)}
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
        <small>Routing existing dipertahankan</small>
      </div>
      <div class="glass-panel kpi-card">
        <small>Versi Admin Panel</small>
        <strong>v${escapeHtml(cfg.appVersion || '3.0.0')}</strong>
        <small>${escapeHtml(cfg.githubBranch || 'main')}</small>
      </div>
    </div>
    <div class="grid-2">
      <div class="glass-panel card-pad">
        <h3>Integrasi Produksi Existing</h3>
        <p>Kotak Saran &amp; bot <code>@IANFintechNotifyBot</code> tetap berjalan pada Worker existing tanpa diubah:</p>
        <p><code>${escapeHtml(cfg.existingNotifyWorkerUrl || 'https://ian-fintech-notify.y4nnluweh.workers.dev')}</code></p>
        <button type="button" class="btn btn-soft btn-sm" id="btnQuickCheckTg">Tes Ulang /health Workers</button>
      </div>
      <div class="glass-panel card-pad">
        <h3>Status Modul v3.0</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Modul</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>Identity &amp; Branding (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Navigation Manager (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>CMS &amp; Pages (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>System Settings (CRUD)</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Security &amp; Audit Logs</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Backup &amp; Restore Snapshot</td><td>${badgeHtml('CONNECTED')}</td></tr>
              <tr><td>Telegram Notify Health</td><td>${badgeHtml(tgStatus)}</td></tr>
              <tr><td>Cloudflare R2 Media Storage</td><td>${badgeHtml('NOT CONFIGURED')}</td></tr>
              <tr><td>GitHub Actions Trigger</td><td>${badgeHtml('NOT CONFIGURED')}</td></tr>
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
    reader.onerror = () => reject(new Error('Gagal membaca file logo.'));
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
  const x = Math.round((size - w) / 2);
  const y = Math.round((size - h) / 2);
  ctx.drawImage(img, x, y, w, h);

  const mime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
  return canvas.toDataURL(mime, 0.88);
}

async function renderIdentityView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat pengaturan Identity &amp; Branding dari Supabase...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/identity');
    const d = res.data || {};
    let currentLogoDataUrl = typeof d.logo_data_url === 'string' ? d.logo_data_url : '';
    const defaultMarkText = d.logo_text || 'IF';

    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>Identity &amp; Branding</h2>
          <p>Ubah logo (upload foto sendiri), nama website, tagline, warna tema, dan footer terpusat (<code>website_settings</code>).</p>
        </div>
        ${badgeHtml('CONNECTED')}
      </div>
      <form class="glass-panel card-pad" id="identityForm">
        <div class="field-group">
          <label>Upload Foto Logo Sendiri (Navbar, Browser Tab &amp; Admin)</label>
          <div class="logo-preview-box">
            <img id="idLogoPreview" src="${escapeHtml(currentLogoDataUrl || 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="22" fill="#ffe66d"/><text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="#1e293b">${defaultMarkText}</text></svg>`))}" alt="Preview Logo" />
            <div class="logo-preview-meta">
              <strong id="idLogoStatus">${currentLogoDataUrl ? 'Logo kustom aktif (tersimpan di Supabase)' : 'Menggunakan badge teks default'}</strong>
              <span>Otomatis di-resize ke 256x256 px (PNG/JPG/WebP) agar ringan.</span>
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
            <input type="text" id="idTagline" value="${escapeHtml(d.tagline || '')}" placeholder="Contoh: Kelola keuangan jadi lebih simpel & playful" />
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
          <label for="idDescription">Deskripsi Singkat Website</label>
          <textarea id="idDescription" placeholder="Deskripsi meta & hero website...">${escapeHtml(d.description || '')}</textarea>
        </div>
        <div class="field-group">
          <label for="idFooterText">Teks Footer</label>
          <input type="text" id="idFooterText" value="${escapeHtml(d.footer_text || '© 2026 IAN Fintech. All rights reserved.')}" />
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" id="btnSaveIdentity">Simpan ke Supabase</button>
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
        showToast('Logo siap. Klik "Simpan ke Supabase" untuk menerapkan.', 'ok');
      } catch (err) {
        showToast(err.message, 'err');
      }
    });

    $('btnResetLogo')?.addEventListener('click', () => {
      currentLogoDataUrl = '';
      if ($('idLogoFile')) $('idLogoFile').value = '';
      const txt = ($('idLogoText')?.value || 'IF').trim() || 'IF';
      $('idLogoPreview').src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" rx="22" fill="#ffe66d"/><text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="#1e293b">${txt}</text></svg>`);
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
        applyLogoToAdminShell(payload);
        showToast('Identity & Branding (termasuk logo) berhasil disimpan ke Supabase.', 'ok');
      } catch (err) {
        showToast(`Gagal menyimpan: ${err.message}`, 'err');
      }
    });
  } catch (err) {
    ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Gagal memuat Identity &amp; Branding: ${escapeHtml(err.message)}</div></div>`;
  }
}

function applyLogoToAdminShell(identity) {
  if (!identity) return;
  const marks = document.querySelectorAll('.brand-mark');
  marks.forEach((el) => {
    if (identity.logo_data_url) {
      el.style.padding = '0';
      el.style.overflow = 'hidden';
      el.style.background = 'transparent';
      el.innerHTML = `<img src="${escapeHtml(identity.logo_data_url)}" alt="Logo" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
    } else if (identity.logo_text) {
      el.textContent = identity.logo_text;
    }
  });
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
      : `<tr><td colspan="6" class="empty-state">Belum ada menu navigasi di Supabase. Tambahkan menu baru di bawah.</td></tr>`;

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
        const id = btn.dataset.delNav;
        if (!confirm('Hapus menu navigasi ini?')) return;
        try {
          await apiRequest(state.session, `/api/admin/navigation/${encodeURIComponent(id)}`, { method: 'DELETE' });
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

async function renderSettingsView(ws) {
  ws.innerHTML = `<div class="glass-panel card-pad"><div class="empty-state">Memuat System Settings...</div></div>`;
  try {
    const res = await apiRequest(state.session, '/api/admin/settings');
    const d = res.data || {};
    ws.innerHTML = `
      <div class="view-head">
        <div>
          <h2>System Settings</h2>
          <p>Konfigurasi global sistem yang tersimpan di tabel <code>website_settings</code>.</p>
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
          <label for="stNotice">Pesan Pengumuman / Maintenance</label>
          <textarea id="stNotice" placeholder="Opsional...">${escapeHtml(d.announcement || '')}</textarea>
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
        showToast('System Settings berhasil disimpan.', 'ok');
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
          <p>Simpan snapshot konfigurasi (<code>website_settings</code>, <code>website_navigation</code>, <code>website_pages</code>) ke tabel <code>website_backups</code>.</p>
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
        <pre class="empty-state" style="text-align:left;overflow:auto;">${escapeHtml(JSON.stringify(a || {}, null, 2))}</pre>
      </div>
      <div class="glass-panel card-pad">
        <h3>Notify Worker Existing ${badgeHtml(h?.ok ? 'CONNECTED' : 'ERROR')}</h3>
        <pre class="empty-state" style="text-align:left;overflow:auto;">${escapeHtml(JSON.stringify(h || {}, null, 2))}</pre>
      </div>
    </div>
  `;
}

function renderNotConfiguredModule(mod) {
  return `
    <div class="view-head">
      <div>
        <h2>${escapeHtml(mod.label)}</h2>
        <p>${escapeHtml(mod.desc)}</p>
      </div>
      ${badgeHtml('NOT CONFIGURED')}
    </div>
    <div class="glass-panel card-pad">
      <div class="empty-state">
        Modul <strong>${escapeHtml(mod.label)}</strong> membutuhkan layanan eksternal tambahan (misalnya Cloudflare R2 Storage untuk Media, GitHub Token secret untuk Deployment, atau provider Analytics) agar menampilkan data nyata.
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
      await loadHealthChecks();
      renderView('dashboard');
      showToast('Status /health diperbarui.', 'ok');
    });
  } else if (viewId === 'identity') {
    await renderIdentityView(ws);
  } else if (viewId === 'navigation') {
    await renderNavigationView(ws);
  } else if (viewId === 'content') {
    await renderContentView(ws);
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
  } else {
    const mod = MODULES.find((m) => m.id === viewId) || MODULES[0];
    ws.innerHTML = renderNotConfiguredModule(mod);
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
  loadHealthChecks().then(() => renderView(state.activeView));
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
    await loadHealthChecks();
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
