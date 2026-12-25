/**
 * IAN Fintech — Public Brand & Content Sync v5.0.1
 * Load from the main site's index.html before </body>.
 * Public data only: endpoint must never return secrets or private records.
 */
(function () {
  'use strict';

  var API_BASE = window.IAN_PUBLIC_API_URL || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev';
  var SITE_CONFIG_ENDPOINT = API_BASE.replace(/\/+$/, '') + '/api/public/site-config';
  var CACHE_KEY = 'ian_fintech_public_sync_v50';
  var LEGACY_CACHE_KEY = 'ian_fintech_public_sync_v34';
  var HERO_PILL_TEXT = 'Setiap Rupiah, Selalu Terpantau'; // Kosongkan '' jika nanti ingin ikut hero.pillText dari Admin Panel
  var SYNC_HERO_COPY = false;   // Ubah ke true jika teks Hero ingin ikut diubah dari Form Editor
  var SYNC_NAV_LINKS = false;   // Ubah ke true jika menu Navbar ingin ikut diubah dari Form Editor
  var LAST_SYNC = 0;
  var AUTO_SYNC_ENABLED = true;

  var LOGO_SELECTORS = '.brand-badge, .brand-mark, .nav-logo, .site-logo-mark, .logo-badge, .navbar-brand .logo, .brand-icon, [data-ian-logo]';
  var BRAND_NAME_SELECTORS = '.brand > span:last-child, .footer-col > strong, .brand-name, .site-brand-title, [data-ian-brand-name]';

  function isSafeUrl(val) {
    if (typeof val !== 'string') return false;
    var s = val.trim();
    if (!s) return false;
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) return true;
    if (s.indexOf('./') === 0 || s.indexOf('../') === 0 || (s.charAt(0) === '/' && s.indexOf('//') !== 0)) {
      return true;
    }
    try {
      var parsed = new URL(s);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (e) {
      return false;
    }
  }

  function isSafeHref(val) {
    if (typeof val !== 'string') return false;
    var s = val.trim();
    if (!s) return false;
    if (s.charAt(0) === '#') return true;
    return isSafeUrl(s);
  }

  function detectMimeType(url) {
    var clean = String(url || '').split('?')[0].toLowerCase();
    if (clean.indexOf('data:image/svg+xml') === 0 || /\.svg$/.test(clean)) return 'image/svg+xml';
    if (/\.jpe?g$/.test(clean)) return 'image/jpeg';
    if (/\.webp$/.test(clean)) return 'image/webp';
    if (/\.gif$/.test(clean)) return 'image/gif';
    if (/\.png$/.test(clean)) return 'image/png';
    return '';
  }

  function setText(selector, value) {
    if (typeof value !== 'string' || !value.trim()) return;
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value.trim();
    });
  }

  function setMeta(selector, attr, value) {
    if (typeof value !== 'string' || !value.trim()) return;
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value.trim());
  }

  function setLogo(el, src, alt) {
    if (!el || !src) return;
    if (el.dataset.appliedLogo === src && el.querySelector('img')) return;

    if (!el.dataset.fallbackText) {
      el.dataset.fallbackText = el.textContent.trim() || 'IF';
    }
    var fallbackText = el.dataset.fallbackText;
    el.dataset.appliedLogo = src;

    var img = document.createElement('img');
    img.src = src;
    img.alt = alt || 'Logo IAN Fintech';
    img.decoding = 'async';
    img.loading = 'eager';
    img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover;border-radius:inherit;';

    img.addEventListener('error', function () {
      el.replaceChildren(document.createTextNode(fallbackText));
      el.style.padding = '';
      el.style.overflow = '';
      el.style.background = '';
      delete el.dataset.appliedLogo;
    });

    el.replaceChildren(img);
    el.style.padding = '0';
    el.style.overflow = 'hidden';
    el.style.background = 'transparent';
  }

  function restoreLogo(el, fallback) {
    if (!el) return;
    var text = (fallback || el.dataset.fallbackText || el.textContent.trim() || 'IF').slice(0, 4);
    el.replaceChildren(document.createTextNode(text));
    el.style.padding = '';
    el.style.overflow = '';
    el.style.background = '';
    delete el.dataset.appliedLogo;
  }

  function updateFavicon(url) {
    if (!isSafeUrl(url)) return;
    // Abaikan path relatif ../ karena tidak cocok dengan root GitHub Pages website-ianfinance
    if (url.trim().indexOf('../') === 0) return;

    var favicon = document.querySelector('link[rel="icon"]');
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    if (favicon.getAttribute('href') === url) return;
    favicon.setAttribute('href', url);
    var mime = detectMimeType(url);
    if (mime) favicon.setAttribute('type', mime);
    else favicon.removeAttribute('type');
  }

  function applyTheme(theme) {
    if (!theme || typeof theme !== 'object') return;
    var c = theme.colors && typeof theme.colors === 'object' ? theme.colors : {};
    var root = document.documentElement.style;

    if (c.accentPrimary) {
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
        meta.setAttribute('content', c.accentPrimary);
      });
      root.setProperty('--ian-accent-primary', c.accentPrimary);
      root.setProperty('--blue', c.accentPrimary);
      root.setProperty('--ian-primary', c.accentPrimary);
    }
    if (c.mint) {
      root.setProperty('--ian-accent-secondary', c.mint);
      root.setProperty('--mint', c.mint);
      root.setProperty('--ian-secondary', c.mint);
    }
    if (c.babyBlue) root.setProperty('--ian-baby-blue', c.babyBlue);
    if (c.butterYellow) root.setProperty('--ian-butter-yellow', c.butterYellow);
    if (c.darkNavy) root.setProperty('--ian-dark-navy', c.darkNavy);
    if (c.softLavender) root.setProperty('--ian-soft-lavender', c.softLavender);
    if (c.creamWhite) root.setProperty('--ian-cream-white', c.creamWhite);
  }

  function applyIdentityAndSeo(cfg) {
    var brand = cfg.brand && typeof cfg.brand === 'object' ? cfg.brand : {};
    var seo = cfg.seo && typeof cfg.seo === 'object' ? cfg.seo : {};
    var brandName = (typeof brand.name === 'string' && brand.name.trim()) ? brand.name.trim() : 'IAN Fintech';
    var tagline = (typeof brand.tagline === 'string' && brand.tagline.trim()) ? brand.tagline.trim() : '';
    var description = (typeof seo.metaDescription === 'string' && seo.metaDescription.trim())
      ? seo.metaDescription.trim()
      : ((typeof cfg.description === 'string' && cfg.description.trim()) ? cfg.description.trim() : tagline);
    var pageTitle = (typeof seo.pageTitle === 'string' && seo.pageTitle.trim())
      ? seo.pageTitle.trim()
      : (brandName + (tagline ? ' — ' + tagline : ''));

    if (brand.name) {
      setText(BRAND_NAME_SELECTORS, brandName);
    }
    if (pageTitle) {
      document.title = pageTitle;
      setMeta('meta[property="og:title"]', 'content', pageTitle);
      setMeta('meta[name="twitter:title"]', 'content', pageTitle);
    }
    if (tagline) {
      setText('.brand-tagline, [data-ian-tagline]', tagline);
    }
    if (description) {
      setMeta('meta[name="description"]', 'content', description);
      setMeta('meta[property="og:description"]', 'content', description);
    }

    var logoUrl = [
      brand.logoUrl,
      brand.logo_url,
      brand.logo_data_url,
      cfg.logoUrl,
      cfg.logo_data_url
    ].find(function (v) { return typeof v === 'string' && isSafeUrl(v); });

    if (logoUrl) {
      logoUrl = logoUrl.trim();
      document.querySelectorAll(LOGO_SELECTORS).forEach(function (el) {
        setLogo(el, logoUrl, brandName);
      });
      updateFavicon(logoUrl);
    } else if (brand.logo_text) {
      document.querySelectorAll(LOGO_SELECTORS).forEach(function (el) {
        restoreLogo(el, String(brand.logo_text));
      });
    } else if (cfg.faviconUrl && isSafeUrl(cfg.faviconUrl)) {
      updateFavicon(cfg.faviconUrl.trim());
    }

    var copyright = (typeof cfg.copyrightText === 'string' && cfg.copyrightText.trim())
      ? cfg.copyrightText.trim()
      : ((typeof brand.footer_text === 'string' && brand.footer_text.trim()) ? brand.footer_text.trim() : '');
    if (copyright) {
      var footerSpan = document.querySelector('.footer-col > span');
      if (footerSpan) footerSpan.textContent = copyright;
      setText('.footer-copy, [data-ian-footer]', copyright);
    }
  }

  function applyHero(hero) {
    if (HERO_PILL_TEXT) {
      setText('.hero-copy .pill-sticker', HERO_PILL_TEXT);
    } else if (hero && typeof hero === 'object') {
      setText('.hero-copy .pill-sticker', hero.pillText);
    }
    if (!SYNC_HERO_COPY || !hero || typeof hero !== 'object') return;
    setText('.hero-copy h1', hero.title);
    setText('.hero-copy .lead', hero.subtitle);
  }

  function applyAnnouncementAndMaintenance(cfg) {
    var hero = cfg.hero && typeof cfg.hero === 'object' ? cfg.hero : {};
    var behavior = cfg.behavior && typeof cfg.behavior === 'object' ? cfg.behavior : {};

    var bar = document.getElementById('ianLiveAnnouncementBar');
    var shouldShowNotice = hero.showAnnouncement === true && typeof hero.announcementText === 'string' && hero.announcementText.trim();
    if (shouldShowNotice) {
      if (!bar) {
        bar = document.createElement('aside');
        bar.id = 'ianLiveAnnouncementBar';
        bar.setAttribute('role', 'status');
        bar.style.cssText = 'position:relative;z-index:30;background:var(--ink,#1e2430);color:#fff;text-align:center;padding:9px 16px;font:600 13px/1.45 system-ui,sans-serif;';
        var header = document.querySelector('.nav-wrap');
        if (header && header.parentNode) header.parentNode.insertBefore(bar, header);
        else document.body.prepend(bar);
      }
      bar.textContent = hero.announcementText.trim();
    } else if (bar) {
      bar.remove();
    }

    var isMaint = behavior.maintenanceMode === true;
    document.documentElement.dataset.ianMaintenance = isMaint ? 'on' : 'off';
    var maintenance = document.getElementById('ianMaintenanceNotice');
    if (isMaint) {
      if (!maintenance) {
        maintenance = document.createElement('div');
        maintenance.id = 'ianMaintenanceNotice';
        maintenance.style.cssText = 'position:fixed;inset:auto 12px 12px;z-index:1000;padding:12px 16px;border-radius:14px;background:#7f1d1d;color:#fff;text-align:center;font:600 13px system-ui;';
        document.body.appendChild(maintenance);
      }
      maintenance.textContent = (typeof behavior.maintenanceMessage === 'string' && behavior.maintenanceMessage.trim())
        ? behavior.maintenanceMessage.trim()
        : 'Website sedang dalam pemeliharaan. Beberapa fitur mungkin tidak tersedia.';
    } else if (maintenance) {
      maintenance.remove();
    }

    AUTO_SYNC_ENABLED = behavior.enableAutoSync !== false;
  }

  function resolveHref(rawHref) {
    var href = String(rawHref || '#').trim();
    if (href === '#demo' && !document.getElementById('demo') && document.getElementById('live-demo')) {
      return '#live-demo';
    }
    if (href === '#kotak-saran' && !document.getElementById('kotak-saran') && document.getElementById('kontak')) {
      return '#kontak';
    }
    return isSafeHref(href) ? href : '#';
  }

  function applyNavigation(navigation) {
    if (!SYNC_NAV_LINKS) return;
    var items = Array.isArray(navigation)
      ? navigation
      : (navigation && Array.isArray(navigation.items) ? navigation.items : []);
    if (!items.length) return;

    var activeItems = items
      .filter(function (x) { return x && x.visible !== false && x.is_active !== false; })
      .sort(function (a, b) { return (Number(a.order) || 99) - (Number(b.order) || 99); });

    if (!activeItems.length) return;

    var desktop = document.querySelector('.nav-links, [data-ian-nav-desktop]');
    var mobile = document.querySelector('.drawer-glass, [data-ian-nav-mobile]');

    function makeLink(item) {
      var a = document.createElement('a');
      var href = resolveHref(item.href || item.url || '#');
      a.href = href;
      a.textContent = String(item.label || 'Menu');
      if (/^https?:\/\//i.test(href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      return a;
    }

    if (desktop) {
      desktop.replaceChildren();
      activeItems
        .filter(function (x) { return x.target_device !== 'mobile'; })
        .forEach(function (x) { desktop.appendChild(makeLink(x)); });
    }
    if (mobile) {
      var handle = mobile.querySelector('.drawer-drag-handle');
      var keep = handle ? handle.cloneNode(true) : null;
      mobile.replaceChildren();
      if (keep) mobile.appendChild(keep);
      activeItems
        .filter(function (x) { return x.target_device !== 'desktop'; })
        .forEach(function (x) { mobile.appendChild(makeLink(x)); });
    }
  }

  function normalizePayload(result) {
    if (!result || result.ok !== true) return null;
    if (result.config && typeof result.config === 'object') {
      return {
        version: result.version || null,
        publishedAt: result.publishedAt || null,
        config: result.config
      };
    }
    return null;
  }

  function applyAll(payload) {
    if (!payload || !payload.config || typeof payload.config !== 'object') return;
    var cfg = payload.config;

    applyIdentityAndSeo(cfg);
    applyTheme(cfg.theme);
    applyHero(cfg.hero);
    applyAnnouncementAndMaintenance(cfg);
    applyNavigation(cfg.navigation);

    var navItems = cfg.navigation && Array.isArray(cfg.navigation.items) ? cfg.navigation.items : [];
    window.IAN_LIVE_CONFIG = cfg;
    window.IAN_LIVE_NAVIGATION = navItems;
    window.IAN_LIVE_PAGES = Array.isArray(cfg.sections) ? cfg.sections : [];

    document.dispatchEvent(new CustomEvent('ian:website-updated', { detail: payload }));
    document.dispatchEvent(new CustomEvent('ian:navigation-updated', { detail: window.IAN_LIVE_NAVIGATION }));
    document.dispatchEvent(new CustomEvent('ian:pages-updated', { detail: window.IAN_LIVE_PAGES }));
  }

  // Bersihkan cache v3.4 lama & terapkan cache v5.0 lebih dulu supaya tidak berkedip jadi IF
  try {
    localStorage.removeItem(LEGACY_CACHE_KEY);
    var cached = localStorage.getItem(CACHE_KEY);
    if (cached) applyAll(JSON.parse(cached));
  } catch (e) {}

  async function syncNow() {
    try {
      var response = await fetch(SITE_CONFIG_ENDPOINT + '?t=' + Date.now(), {
        method: 'GET',
        cache: 'no-store',
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      var result = await response.json();
      var payload = normalizePayload(result);
      if (!payload) throw new Error('Invalid site-config response');

      applyAll(payload);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
      } catch (e) {}

      LAST_SYNC = Date.now();
      window.dispatchEvent(new CustomEvent('ian:sync-complete', {
        detail: { syncedAt: LAST_SYNC, version: payload.version }
      }));
      return true;
    } catch (error) {
      window.dispatchEvent(new CustomEvent('ian:sync-error', {
        detail: { message: error && error.message ? error.message : 'Sync failed' }
      }));
      return false;
    }
  }

  function initSync() {
    if (HERO_PILL_TEXT) {
      setText('.hero-copy .pill-sticker', HERO_PILL_TEXT);
    }
    syncNow();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSync, { once: true });
  } else {
    initSync();
  }

  document.addEventListener('visibilitychange', function () {
    if (AUTO_SYNC_ENABLED && document.visibilityState === 'visible' && Date.now() - LAST_SYNC > 15000) {
      syncNow();
    }
  });
  window.addEventListener('focus', function () {
    if (AUTO_SYNC_ENABLED && Date.now() - LAST_SYNC > 15000) {
      syncNow();
    }
  });
  window.setInterval(function () {
    if (AUTO_SYNC_ENABLED) syncNow();
  }, 60000);

  window.ianSyncWebsite = syncNow;
})();