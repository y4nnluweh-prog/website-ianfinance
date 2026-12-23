export const MODULES = [
  { id: 'dashboard', label: 'Dashboard', desc: 'Ringkasan status website, backend, dan integrasi.' },
  { id: 'identity', label: 'Identity & Branding', desc: 'Nama website, tagline, warna tema, dan footer terpusat.' },
  { id: 'content', label: 'CMS & Section Builder', desc: 'Kelola halaman, banner, FAQ, testimoni, dan konten JSON.' },
  { id: 'navigation', label: 'Navigation Manager', desc: 'Atur menu navigasi desktop dan mobile.' },
  { id: 'media', label: 'Media & Files', desc: 'Penyimpanan aset (membutuhkan Cloudflare R2).' },
  { id: 'telegram', label: 'Telegram Integration', desc: 'Monitoring @IANFintechBot & @IANFintechNotifyBot existing.' },
  { id: 'monitoring', label: 'Worker & API Monitor', desc: 'Cek health endpoint Worker Admin & Notify secara langsung.' },
  { id: 'analytics', label: 'Analytics & SEO', desc: 'Metadata SEO dan statistik pengunjung (membutuhkan analytics provider).' },
  { id: 'deployment', label: 'GitHub Deployment', desc: 'Status repo & trigger workflow via backend secret.' },
  { id: 'users', label: 'Admin & Roles', desc: 'Manajemen akun administrator & RBAC.' },
  { id: 'security', label: 'Security & Audit Logs', desc: 'Riwayat aktivitas admin dari database Supabase.' },
  { id: 'backups', label: 'Backup & Restore', desc: 'Snapshot konfigurasi terpusat dan pemulihan aman.' },
  { id: 'notifications', label: 'Notifications', desc: 'Notifikasi sistem, keamanan, dan error backend.' },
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
    s === 'CONNECTED' || s === 'WORKING' || s === 'ACTIVE' || s === 'PUBLISHED' || s === 'SUCCESS' ? 'connected' :
    s === 'NOT CONFIGURED' || s === 'BACKEND REQUIRED' || s === 'DRAFT' || s === 'INACTIVE' ? 'not-configured' : 'error';
  return `<span class="badge ${cls}">${escapeHtml(s)}</span>`;
}
