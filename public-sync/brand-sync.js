/**
 * IAN Fintech — Public Brand & Content Sync v3.4.0
 * Load from the main site's index.html before </body>.
 * Public data only: this endpoint must never return secrets or private records.
 */
(function () {
  'use strict';
  var API_BASE = window.IAN_PUBLIC_API_URL || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev';
  var CACHE_KEY = 'ian_fintech_public_sync_v34';
  var LAST_SYNC = 0;

  function setText(selector, value) {
    if (typeof value !== 'string' || !value.trim()) return;
    document.querySelectorAll(selector).forEach(function (el) { el.textContent = value; });
  }
  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  }
  function setLogo(el, src, alt) {
    if (!el || !src) return;
    var img = document.createElement('img');
    img.src = src;
    img.alt = alt || 'Logo';
    img.decoding = 'async';
    img.loading = 'eager';
    img.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain;border-radius:inherit;';
    el.replaceChildren(img);
    el.style.padding = '0';
    el.style.overflow = 'hidden';
    el.style.background = 'transparent';
  }
  function applyIdentity(d) {
    if (!d || typeof d !== 'object') return;
    var brand = d.site_name || 'IAN Fintech';
    if (d.site_name) {
      document.title = brand + ' — ' + (d.tagline || 'Website resmi');
      setText('.brand > span:last-child, .footer-col > strong, .brand-name, .site-brand-title, [data-ian-brand-name]', brand);
      setMeta('meta[property="og:title"]', 'content', brand + (d.tagline ? ' — ' + d.tagline : ''));
    }
    if (d.logo_data_url) {
      document.querySelectorAll('.brand-badge, .brand-mark, .nav-logo, .site-logo-mark, .logo-badge, .navbar-brand .logo, .brand-icon, [data-ian-logo]').forEach(function (el) {
        setLogo(el, d.logo_data_url, brand);
      });
      var favicon = document.querySelector('link[rel="icon"]');
      if (!favicon) { favicon = document.createElement('link'); favicon.rel = 'icon'; document.head.appendChild(favicon); }
      favicon.href = d.logo_data_url;
      favicon.type = d.logo_data_url.indexOf('image/svg+xml') >= 0 ? 'image/svg+xml' : 'image/png';
    } else if (d.logo_text) {
      document.querySelectorAll('.brand-badge, .brand-mark, [data-ian-logo]').forEach(function (el) {
        el.replaceChildren(document.createTextNode(String(d.logo_text).slice(0, 4)));
      });
    }
    if (d.tagline) {
      setText('.brand-tagline, [data-ian-tagline]', d.tagline);
      setMeta('meta[name="description"]', 'content', d.description || d.tagline);
      setMeta('meta[property="og:description"]', 'content', d.description || d.tagline);
    }
    if (d.description) setMeta('meta[name="description"]', 'content', d.description);
    if (d.primary_color) {
      document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
        meta.setAttribute('content', d.primary_color);
      });
      document.documentElement.style.setProperty('--ian-accent-primary', d.primary_color);
      document.documentElement.style.setProperty('--blue', d.primary_color);
      document.documentElement.style.setProperty('--ian-primary', d.primary_color);
    }
    if (d.secondary_color) {
      document.documentElement.style.setProperty('--ian-accent-secondary', d.secondary_color);
      document.documentElement.style.setProperty('--mint', d.secondary_color);
      document.documentElement.style.setProperty('--ian-secondary', d.secondary_color);
    }
    if (d.footer_text) {
      var footerSpan = document.querySelector('.footer-col > span');
      if (footerSpan) footerSpan.textContent = d.footer_text;
      setText('.footer-copy, [data-ian-footer]', d.footer_text);
    }
  }
  function applySettings(s) {
    if (!s || typeof s !== 'object') return;
    var bar = document.getElementById('ianLiveAnnouncementBar');
    var notice = typeof s.announcement === 'string' ? s.announcement.trim() : '';
    if (notice) {
      if (!bar) {
        bar = document.createElement('aside');
        bar.id = 'ianLiveAnnouncementBar';
        bar.setAttribute('role', 'status');
        bar.style.cssText = 'position:relative;z-index:30;background:var(--ink,#1e2430);color:#fff;text-align:center;padding:9px 16px;font:600 13px/1.45 system-ui,sans-serif;';
        var header = document.querySelector('.nav-wrap');
        if (header) header.parentNode.insertBefore(bar, header); else document.body.prepend(bar);
      }
      bar.textContent = notice;
    } else if (bar) bar.remove();
    document.documentElement.dataset.ianMaintenance = s.maintenance_mode ? 'on' : 'off';
    var maintenance = document.getElementById('ianMaintenanceNotice');
    if (s.maintenance_mode) {
      if (!maintenance) {
        maintenance = document.createElement('div');
        maintenance.id = 'ianMaintenanceNotice';
        maintenance.style.cssText = 'position:fixed;inset:auto 12px 12px;z-index:1000;padding:12px 16px;border-radius:14px;background:#7f1d1d;color:white;text-align:center;font:600 13px system-ui;';
        document.body.appendChild(maintenance);
      }
      maintenance.textContent = s.maintenance_message || 'Website sedang dalam pemeliharaan. Beberapa fitur mungkin tidak tersedia.';
    } else if (maintenance) maintenance.remove();
  }
  function applyNavigation(items) {
    if (!Array.isArray(items) || !items.length) return;
    var desktop = document.querySelector('.nav-links');
    var mobile = document.querySelector('.drawer-glass');
    function makeLink(item) {
      var a = document.createElement('a');
      a.href = String(item.url || '#');
      a.textContent = String(item.label || 'Menu');
      if (/^https?:\/\//i.test(a.href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      return a;
    }
    if (desktop) {
      desktop.replaceChildren();
      items.filter(function (x) { return x.is_active !== false && x.target_device !== 'mobile'; })
        .forEach(function (x) { desktop.appendChild(makeLink(x)); });
    }
    if (mobile) {
      var handle = mobile.querySelector('.drawer-drag-handle');
      var keep = handle ? handle.cloneNode(true) : null;
      mobile.replaceChildren();
      if (keep) mobile.appendChild(keep);
      items.filter(function (x) { return x.is_active !== false && x.target_device !== 'desktop'; })
        .forEach(function (x) { mobile.appendChild(makeLink(x)); });
    }
  }
  function applyAll(payload) {
    if (!payload) return;
    applyIdentity(payload.identity);
    applySettings(payload.settings);
    applyNavigation(payload.navigation);
    window.IAN_LIVE_NAVIGATION = Array.isArray(payload.navigation) ? payload.navigation : [];
    window.IAN_LIVE_PAGES = Array.isArray(payload.pages) ? payload.pages : [];
    document.dispatchEvent(new CustomEvent('ian:website-updated', { detail: payload }));
    document.dispatchEvent(new CustomEvent('ian:navigation-updated', { detail: window.IAN_LIVE_NAVIGATION }));
    document.dispatchEvent(new CustomEvent('ian:pages-updated', { detail: window.IAN_LIVE_PAGES }));
  }
  try {
    var cached = localStorage.getItem(CACHE_KEY);
    if (cached) applyAll(JSON.parse(cached));
  } catch (e) {}
  async function syncNow() {
    try {
      var response = await fetch(API_BASE.replace(/\/+$/, '') + '/api/public/bootstrap?t=' + Date.now(), {
        cache: 'no-store',
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      var result = await response.json();
      if (!result || result.ok !== true || !result.data) throw new Error('Invalid bootstrap response');
      applyAll(result.data);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(result.data)); } catch (e) {}
      LAST_SYNC = Date.now();
      window.dispatchEvent(new CustomEvent('ian:sync-complete', { detail: { syncedAt: LAST_SYNC } }));
      return true;
    } catch (error) {
      window.dispatchEvent(new CustomEvent('ian:sync-error', { detail: { message: error.message } }));
      return false;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncNow, { once: true });
  else syncNow();
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && Date.now() - LAST_SYNC > 15000) syncNow();
  });
  window.addEventListener('focus', function () {
    if (Date.now() - LAST_SYNC > 15000) syncNow();
  });
  window.setInterval(syncNow, 60000);
  window.ianSyncWebsite = syncNow;
})();
