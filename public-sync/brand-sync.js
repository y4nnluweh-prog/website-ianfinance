/**
 * IAN Fintech — Auto Live Sync Script (v3.3.0)
 * Cara pasang di index.html website utama (y4nnluweh-prog.github.io/website-ianfinance/):
 *   <script src="public-sync/brand-sync.js" defer></script>
 *
 * Otomatis menyinkronkan:
 *  - Logo navbar, footer, dan favicon tab browser (langsung mengganti badge teks "IF")
 *  - Nama brand, tagline, deskripsi, warna tema utama/sekunder, teks footer
 *  - Menu navigasi aktif dari Navigation Manager
 *  - Banner pengumuman / maintenance dari System Settings
 *  - Auto refresh saat tab kembali aktif (visibilitychange) tanpa cache lama
 */
(function () {
  var API_BASE = window.IAN_PUBLIC_API_URL || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev';
  var CACHE_KEY = 'ian_fintech_public_sync_v3';

  function applyIdentity(d) {
    if (!d) return;

    // 1. Apply Custom Logo everywhere (Navbar, Footer, Favicon)
    if (d.logo_data_url) {
      var logoSelectors = [
        '.brand-mark', '.nav-logo', '.site-logo-mark', '.logo-badge',
        '.navbar-brand .logo', '.brand-icon', '[data-ian-logo]'
      ];
      var matched = document.querySelectorAll(logoSelectors.join(','));

      // Smart fallback: find the small "IF" badge element inside header/nav if class differs
      if (!matched.length) {
        var candidates = document.querySelectorAll('header div, header span, nav div, nav span, header a > div, nav a > div');
        var found = [];
        candidates.forEach(function (el) {
          var txt = (el.textContent || '').trim();
          if (txt === (d.logo_text || 'IF') && el.children.length === 0) {
            found.push(el);
          }
        });
        matched = found;
      }

      matched.forEach(function (el) {
        el.style.padding = '0';
        el.style.overflow = 'hidden';
        el.style.background = 'transparent';
        el.innerHTML = '<img src="' + d.logo_data_url + '" alt="' + (d.site_name || 'IAN Fintech') + '" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;" />';
      });

      // Update favicon
      var favicon = document.querySelector('link[rel="icon"]') || document.querySelector('link[rel="shortcut icon"]');
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.rel = 'icon';
        document.head.appendChild(favicon);
      }
      favicon.href = d.logo_data_url;
    }

    // 2. Site name
    if (d.site_name) {
      document.querySelectorAll('.brand-name, .site-brand-title, [data-ian-brand-name]').forEach(function (el) {
        el.textContent = d.site_name;
      });
    }

    // 3. Tagline & description
    if (d.tagline) {
      document.querySelectorAll('.brand-tagline, [data-ian-tagline]').forEach(function (el) {
        el.textContent = d.tagline;
      });
    }
    if (d.description) {
      var metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', d.description);
    }

    // 4. Theme colors
    if (d.primary_color) {
      document.documentElement.style.setProperty('--ian-accent-primary', d.primary_color);
    }
    if (d.secondary_color) {
      document.documentElement.style.setProperty('--ian-accent-secondary', d.secondary_color);
    }

    // 5. Footer text
    if (d.footer_text) {
      document.querySelectorAll('.footer-copy, [data-ian-footer]').forEach(function (el) {
        el.textContent = d.footer_text;
      });
    }
  }

  function applySettings(s) {
    if (!s) return;
    var existingBanner = document.getElementById('ianLiveAnnouncementBar');
    if (s.announcement && s.announcement.trim()) {
      if (!existingBanner) {
        existingBanner = document.createElement('div');
        existingBanner.id = 'ianLiveAnnouncementBar';
        existingBanner.style.cssText = 'position:relative;z-index:999;background:#1e293b;color:#fff;text-align:center;padding:8px 14px;font-size:13px;font-weight:600;font-family:system-ui,sans-serif;';
        document.body.prepend(existingBanner);
      }
      existingBanner.textContent = s.announcement.trim();
    } else if (existingBanner) {
      existingBanner.remove();
    }
  }

  function applyAll(payload) {
    if (!payload) return;
    applyIdentity(payload.identity);
    applySettings(payload.settings);
    if (Array.isArray(payload.navigation) && payload.navigation.length) {
      window.IAN_LIVE_NAVIGATION = payload.navigation;
      document.dispatchEvent(new CustomEvent('ian:navigation-updated', { detail: payload.navigation }));
    }
    if (Array.isArray(payload.pages)) {
      window.IAN_LIVE_PAGES = payload.pages;
      document.dispatchEvent(new CustomEvent('ian:pages-updated', { detail: payload.pages }));
    }
  }

  // Instant paint from local cache (zero flicker)
  try {
    var cached = localStorage.getItem(CACHE_KEY);
    if (cached) applyAll(JSON.parse(cached));
  } catch (e) {}

  async function syncNow() {
    try {
      var res = await fetch(API_BASE.replace(/\/+$/, '') + '/api/public/bootstrap?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      var json = await res.json();
      if (json && json.ok && json.data) {
        applyAll(json.data);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(json.data));
        } catch (e) {}
      }
    } catch (e) {
      // Fallback aman: tetap gunakan cache/tampilan bawaan website
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncNow);
  } else {
    syncNow();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') syncNow();
  });

  window.ianSyncWebsite = syncNow;
})();
