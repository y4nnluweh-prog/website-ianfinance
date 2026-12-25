/**
 * IAN Fintech Public Site Auto-Sync Bridge (v5.0)
 * Drop this file into website-ianfinance and include it BEFORE </body>.
 * ZERO secrets, ZERO Telegram tokens in client-side code!
 */
(function () {
  'use strict';

  const DEFAULT_CONFIG = {
    apiBase: window.IAN_API_BASE || 'https://ian-fintech-admin-api.y4nnluweh.workers.dev',
    fallbackJson: window.IAN_CONFIG_FALLBACK || './public-sync/site-config.default.json',
    cacheKey: 'ian_fintech_site_config_v5',
    cacheTtlMs: 5 * 60 * 1000
  };

  function safeSetText(selector, value) {
    if (typeof value !== 'string') return;
    document.querySelectorAll(selector).forEach((el) => {
      el.textContent = value;
    });
  }

  function safeSetAttr(selector, attr, value) {
    if (typeof value !== 'string' || !value) return;
    document.querySelectorAll(selector).forEach((el) => {
      el.setAttribute(attr, value);
    });
  }

  function applyTheme(theme) {
    if (!theme || !theme.colors) return;
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([k, v]) => {
      if (typeof v === 'string') {
        const cssVar = '--ian-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
        root.style.setProperty(cssVar, v);
      }
    });
    if (theme.radius) {
      root.style.setProperty('--ian-radius-card', (theme.radius.card || 24) + 'px');
      root.style.setProperty('--ian-radius-btn', (theme.radius.button || 16) + 'px');
    }
    if (typeof theme.blurStrength === 'number') {
      root.style.setProperty('--ian-glass-blur', theme.blurStrength + 'px');
    }
    document.body.dataset.ianMotion = theme.motionEnabled === false ? 'off' : 'on';
  }

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    if (cfg.seo && cfg.seo.pageTitle) {
      document.title = cfg.seo.pageTitle;
    }
    if (cfg.seo && cfg.seo.metaDescription) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = cfg.seo.metaDescription;
    }

    if (cfg.theme) applyTheme(cfg.theme);

    if (cfg.brand) {
      safeSetText('[data-ian="brand.name"]', cfg.brand.name);
      safeSetText('[data-ian="brand.shortName"]', cfg.brand.shortName);
      safeSetText('[data-ian="brand.tagline"]', cfg.brand.tagline);
      safeSetText('[data-ian="brand.badgeText"]', cfg.brand.badgeText);
      safeSetText('[data-ian="brand.copyrightText"]', cfg.brand.copyrightText);
      safeSetAttr('[data-ian-src="brand.logoUrl"]', 'src', cfg.brand.logoUrl);
      if (cfg.brand.faviconUrl) {
        const fav = document.querySelector('link[rel*="icon"]');
        if (fav) fav.href = cfg.brand.faviconUrl;
      }
    }

    if (cfg.hero) {
      safeSetText('[data-ian="hero.pillText"]', cfg.hero.pillText);
      safeSetText('[data-ian="hero.title"]', cfg.hero.title);
      safeSetText('[data-ian="hero.subtitle"]', cfg.hero.subtitle);
      safeSetText('[data-ian="hero.primaryCtaText"]', cfg.hero.primaryCtaText);
      safeSetAttr('[data-ian-href="hero.primaryCtaUrl"]', 'href', cfg.hero.primaryCtaUrl);
      safeSetText('[data-ian="hero.secondaryCtaText"]', cfg.hero.secondaryCtaText);
      safeSetAttr('[data-ian-href="hero.secondaryCtaUrl"]', 'href', cfg.hero.secondaryCtaUrl);
      safeSetAttr('[data-ian-src="hero.heroImageUrl"]', 'src', cfg.hero.heroImageUrl);
    }

    if (cfg.demo) {
      safeSetText('[data-ian="demo.heading"]', cfg.demo.heading);
      safeSetText('[data-ian="demo.subheading"]', cfg.demo.subheading);
      safeSetAttr('[data-ian-src="demo.iframeUrl"]', 'src', cfg.demo.iframeUrl);
    }

    if (Array.isArray(cfg.sections)) {
      const container = document.querySelector('[data-ian-sections-root]');
      cfg.sections
        .slice()
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .forEach((sec) => {
          const el = document.querySelector('[data-ian-section="' + sec.id + '"]');
          if (!el) return;
          el.hidden = sec.visible === false;
          if (container && el.parentElement === container) {
            container.appendChild(el);
          }
        });
    }

    if (cfg.behavior && cfg.behavior.maintenanceMode) {
      if (!document.getElementById('ian-maintenance-banner')) {
        const banner = document.createElement('div');
        banner.id = 'ian-maintenance-banner';
        banner.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(253,251,247,0.92);backdrop-filter:blur(24px);color:#132238;font-family:system-ui,sans-serif;text-align:center;';
        const box = document.createElement('div');
        box.style.cssText = 'max-width:440px;padding:32px;border-radius:28px;border:2px solid #132238;background:#FFE680;box-shadow:0 12px 32px rgba(19,34,56,0.14);';
        const h = document.createElement('h1');
        h.textContent = 'Sebentar ya, lagi maintenance';
        h.style.cssText = 'margin:0 0 10px;font-size:1.35rem;';
        const p = document.createElement('p');
        p.textContent = cfg.behavior.maintenanceMessage || 'Lagi beres-beres sistem.';
        p.style.cssText = 'margin:0;line-height:1.55;';
        box.append(h, p);
        banner.appendChild(box);
        document.body.appendChild(banner);
      }
    }

    window.__IAN_SITE_CONFIG__ = cfg;
    window.dispatchEvent(new CustomEvent('ian:config-applied', { detail: cfg }));
  }

  async function submitFeedback(payload) {
    const endpoint = DEFAULT_CONFIG.apiBase.replace(/\/$/, '') + '/api/public/feedback';
    const body = {
      name: String(payload.name || '').trim().slice(0, 80),
      contact: String(payload.contact || '').trim().slice(0, 120),
      category: String(payload.category || 'Tanya Umum').trim().slice(0, 40),
      message: String(payload.message || '').trim().slice(0, 2000),
      pageUrl: window.location.href,
      websiteHp: String(payload.websiteHp || '') // honeypot anti-spam
    };
    if (!body.message) {
      throw new Error('Pesan tidak boleh kosong.');
    }
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Gagal mengirim pesan. Coba sebentar lagi ya.');
    }
    return data;
  }

  async function loadConfig() {
    try {
      const cachedRaw = localStorage.getItem(DEFAULT_CONFIG.cacheKey);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.data && Date.now() - cached.ts < DEFAULT_CONFIG.cacheTtlMs) {
          applyConfig(cached.data);
        }
      }
    } catch (_) {}

    const remoteUrl = DEFAULT_CONFIG.apiBase.replace(/\/$/, '') + '/api/public/site-config';
    try {
      const res = await fetch(remoteUrl, { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const payload = await res.json();
        const cfg = payload.config || payload.data || payload;
        applyConfig(cfg);
        try {
          localStorage.setItem(DEFAULT_CONFIG.cacheKey, JSON.stringify({ ts: Date.now(), data: cfg }));
        } catch (_) {}
        return cfg;
      }
    } catch (_) {}

    try {
      const fb = await fetch(DEFAULT_CONFIG.fallbackJson);
      if (fb.ok) {
        const cfg = await fb.json();
        applyConfig(cfg);
        return cfg;
      }
    } catch (_) {}
    return null;
  }

  function bindFeedbackForms() {
    document.querySelectorAll('form[data-ian-feedback-form]').forEach((form) => {
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const btn = form.querySelector('[type="submit"]');
        const statusEl = form.querySelector('[data-ian-feedback-status]');
        const fd = new FormData(form);
        if (btn) btn.disabled = true;
        if (statusEl) statusEl.textContent = 'Mengirim pesan...';
        try {
          await submitFeedback({
            name: fd.get('name'),
            contact: fd.get('contact'),
            category: fd.get('category'),
            message: fd.get('message'),
            websiteHp: fd.get('website_hp')
          });
          form.reset();
          if (statusEl) {
            statusEl.textContent = (window.__IAN_SITE_CONFIG__?.feedbackForm?.successMessage) || 'Makasih! Pesan kamu udah terkirim.';
          }
        } catch (err) {
          if (statusEl) statusEl.textContent = err.message;
        } finally {
          if (btn) btn.disabled = false;
        }
      });
    });
  }

  window.IANFintechSync = {
    loadConfig,
    applyConfig,
    submitFeedback
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      loadConfig();
      bindFeedbackForms();
    });
  } else {
    loadConfig();
    bindFeedbackForms();
  }
})();
