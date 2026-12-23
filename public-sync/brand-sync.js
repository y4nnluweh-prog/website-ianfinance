/**
 * Tempel/panggil fungsi ini di website utama (y4nnluweh-prog.github.io/website-ianfinance/)
 * untuk menyinkronkan logo upload, nama brand, dan favicon dari Supabase via Worker Admin.
 */
export async function syncBrandFromAdminApi(apiBaseUrl = 'https://ian-fintech-admin-api.y4nnluweh.workers.dev') {
  try {
    const res = await fetch(`${apiBaseUrl.replace(/\/+$/, '')}/api/public/identity`, { cache: 'no-store' });
    const json = await res.json();
    const d = json?.data;
    if (!d) return;

    if (d.logo_data_url) {
      document.querySelectorAll('.brand-mark, .nav-logo, .site-logo-mark').forEach((el) => {
        el.innerHTML = `<img src="${d.logo_data_url}" alt="${d.site_name || 'Logo'}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;" />`;
      });

      let favicon = document.querySelector('link[rel="icon"]');
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.rel = 'icon';
        document.head.appendChild(favicon);
      }
      favicon.href = d.logo_data_url;
    }

    if (d.site_name) {
      document.querySelectorAll('.brand-name, .site-brand-title').forEach((el) => {
        el.textContent = d.site_name;
      });
    }
  } catch {
    // Fallback aman: biarkan logo bawaan website utama jika offline/gagal
  }
}
