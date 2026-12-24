/**
 * IAN Fintech — Auto Live Sync Script (v3.4.0)
 * Terhubung langsung dengan Cloudflare Worker (/api/public/bootstrap) & Supabase.
 * Otomatis menyinkronkan:
 *  - Logo navbar, footer, dan favicon tab browser (mengganti badge teks "IF")
 *  - Nama brand, tagline, deskripsi SEO, warna tema, teks footer
 *  - Menu navigasi aktif (desktop & mobile drawer) dari Navigation Manager
 *  - Banner pengumuman / maintenance dari System Settings
 */
(function () {
  var API_BASE = window.IAN_PUBLIC_API_URL || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev';
  var CACHE_KEY = 'ian_fintech_public_sync_v34';

  function applyIdentity(d) {
    if (!d) return;

    // 1. Logo everywhere (Navbar, Admin badges, Favicon)
    if (d.logo_data_url) {
      var logoSelectors = [
        '.brand-badge', '.brand-mark', '.nav-logo', '.site-logo-mark',
        '.logo-badge', '.navbar-brand .logo', '.brand-icon', '[data-ian-logo]'
      ];
      var matched = Array.from(document.querySelectorAll(logoSelectors.join(',')));

      if (!matched.length) {
        var candidates = document.querySelectorAll('header div, header span, nav div, nav span, header a > div, nav a > div');
        candidates.forEach(function (el) {
          var txt = (el.textContent || '').trim();
          if (txt === (d.logo_text || 'IF') && el.children.length === 0) {
            matched.push(el);
          }
        });
      }

      matched.forEach(function (el) {
        el.style.padding = '0';
        el.style.overflow = 'hidden';
        el.style.background = 'transparent';
        el.innerHTML = '<img src="' + d.logo_data_url + '" alt="' + (d.site_name || 'IAN Fintech') + '" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;" />';
      });

      var favicon = document.querySelector('link[rel="icon"]') || document.querySelector('link[rel="shortcut icon"]');
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.rel = 'icon';
        document.head.appendChild(favicon);
      }
      favicon.href = d.logo_data_url;
    }

    // 2. Brand Name
    if (d.site_name) {
      document.querySelectorAll('[data-ian-brand-name], .brand-name, .site-brand-title').forEach(function (el) {
        el.textContent = d.site_name;
      });
    }

    // 3. Tagline & Meta Description
    if (d.tagline) {
      document.querySelectorAll('[data-ian-tagline], .brand-tagline').forEach(function (el) {
        el.textContent = d.tagline;
      });
    }
    if (d.description) {
      var metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', d.description);
    }

    // 4. Theme Colors
    if (d.primary_color) {
      document.documentElement.style.setProperty('--mint', d.primary_color);
      document.documentElement.style.setProperty('--ian-accent-primary', d.primary_color);
    }
    if (d.secondary_color) {
      document.documentElement.style.setProperty('--blue', d.secondary_color);
      document.documentElement.style.setProperty('--ian-accent-secondary', d.secondary_color);
    }

    // 5. Footer text
    if (d.footer_text) {
      document.querySelectorAll('[data-ian-footer], .footer-copy').forEach(function (el) {
        el.textContent = d.footer_text;
      });
    }
  }

  function applyNavigation(navItems) {
    if (!Array.isArray(navItems) || !navItems.length) return;
    var active = navItems
      .filter(function (item) { return item && item.is_active !== false && item.label && item.url; })
      .sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); });
    if (!active.length) return;

    var desktopWrap = document.querySelector('[data-ian-nav-desktop]');
    if (desktopWrap) {
      var desktopItems = active.filter(function (i) { return i.target_device !== 'mobile'; });
      if (desktopItems.length) {
        desktopWrap.innerHTML = desktopItems.map(function (i) {
          var safeLabel = String(i.label).replace(/</g, '&lt;').replace(/>/g, '&gt;');
          var safeUrl = String(i.url).replace(/"/g, '&quot;');
          return '<a href="' + safeUrl + '">' + safeLabel + '</a>';
        }).join('');
      }
    }

    var mobileWrap = document.querySelector('[data-ian-nav-mobile]');
    if (mobileWrap) {
      var mobileItems = active.filter(function (i) { return i.target_device !== 'desktop'; });
      if (mobileItems.length) {
        var handle = mobileWrap.querySelector('.drawer-drag-handle');
        var handleHtml = handle ? handle.outerHTML : '<div class="drawer-drag-handle" aria-hidden="true"><span></span></div>';
        mobileWrap.innerHTML = handleHtml + mobileItems.map(function (i) {
          var safeLabel = String(i.label).replace(/</g, '&lt;').replace(/>/g, '&gt;');
          var safeUrl = String(i.url).replace(/"/g, '&quot;');
          return '<a href="' + safeUrl + '">' + safeLabel + '</a>';
        }).join('');
      }
    }

    window.IAN_LIVE_NAVIGATION = active;
    document.dispatchEvent(new CustomEvent('ian:navigation-updated', { detail: active }));
  }

  function applySettings(s) {
    if (!s) return;
    var existingBanner = document.getElementById('ianLiveAnnouncementBar');
    if (s.announcement && String(s.announcement).trim()) {
      if (!existingBanner) {
        existingBanner = document.createElement('div');
        existingBanner.id = 'ianLiveAnnouncementBar';
        existingBanner.style.cssText = 'position:relative;z-index:999;background:#1e293b;color:#fff;text-align:center;padding:8px 14px;font-size:13px;font-weight:600;font-family:system-ui,sans-serif;';
        document.body.prepend(existingBanner);
      }
      existingBanner.textContent = String(s.announcement).trim();
    } else if (existingBanner) {
      existingBanner.remove();
    }
  }

  function applyAll(payload) {
    if (!payload) return;
    applyIdentity(payload.identity);
    applySettings(payload.settings);
    applyNavigation(payload.navigation);
    if (Array.isArray(payload.pages)) {
      window.IAN_LIVE_PAGES = payload.pages;
      document.dispatchEvent(new CustomEvent('ian:pages-updated', { detail: payload.pages }));
    }
  }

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
    } catch (e) {}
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
