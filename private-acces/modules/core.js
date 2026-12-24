export const MODULES = [
  { id: 'dashboard', label: 'Dashboard', desc: 'Ringkasan status website, backend, dan integrasi.' },
  { id: 'logo', label: 'Logo & Brand', desc: 'Upload foto logo sendiri untuk navbar, favicon & admin panel.' },
  { id: 'identity', label: 'Identity & Branding', desc: 'Nama website, tagline, warna tema, dan footer terpusat.' },
  { id: 'navigation', label: 'Navigation Manager', desc: 'Atur menu navigasi desktop dan mobile.' },
  { id: 'content', label: 'CMS & Section Builder', desc: 'Kelola halaman, banner, FAQ, testimoni, dan konten JSON.' },
  { id: 'media', label: 'Media & Files (R2)', desc: 'Upload & kelola aset gambar/file (R2 atau Supabase Storage).' },
  { id: 'telegram', label: 'Telegram Integration', desc: 'Monitoring @IANFintechBot & @IANFintechNotifyBot existing.' },
  { id: 'deployment', label: 'GitHub Deployment', desc: 'Status repo & trigger workflow deploy via backend Worker.' },
  { id: 'monitoring', label: 'Worker & API Monitor', desc: 'Cek health endpoint Worker Admin & Notify secara langsung.' },
  { id: 'security', label: 'Security & Audit Logs', desc: 'Riwayat aktivitas admin dari database Supabase.' },
  { id: 'backups', label: 'Backup & Restore', desc: 'Snapshot konfigurasi terpusat dan pemulihan aman.' },
  { id: 'settings', label: 'System Settings', desc: 'Pengaturan umum, maintenance mode, dan versi sistem.' },
];

export function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(message, type = 'info') {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

export function badgeHtml(status) {
  const s = String(status || 'UNKNOWN').toUpperCase();
  const cls =
    s === 'CONNECTED' || s === 'WORKING' || s === 'ACTIVE' || s === 'PUBLISHED' || s === 'SUCCESS' || s === 'COMPLETED' ? 'connected' :
    s === 'NOT CONFIGURED' || s === 'BACKEND REQUIRED' || s === 'DRAFT' || s === 'INACTIVE' || s === 'QUEUED' || s === 'IN_PROGRESS' ? 'not-configured' : 'error';
  return `<span class="badge ${cls}">${escapeHtml(s)}</span>`;
}
