/*!
 * IAN Fintech Brand & Content Live Sync v5.0
 * Pasang 1 baris di index.html website-ianfinance sebelum </body>:
 *   <script src="./public-sync/brand-sync.js" data-api="https://ian-fintech-admin-api.y4nnluweh.workers.dev" defer></script>
 *
 * Otomatis menarik konfigurasi published dari Cloudflare Worker/Supabase/R2
 * (fallback ke ./public-sync/site-config.json) dan menerapkan warna tema, logo,
 * favicon, judul SEO, banner pengumuman, teks hero, link CTA, dan mode maintenance.
 */
(function () {
  "use strict";

  const currentScript = document.currentScript;
  const API_BASE = (
    (currentScript && currentScript.getAttribute("data-api")) ||
    window.IAN_ADMIN_API_URL ||
    "https://ian-fintech-admin-api.y4nnluweh.workers.dev"
  ).replace(/\/+$/, "");

  const FALLBACK_URL =
    (currentScript && currentScript.getAttribute("data-fallback")) ||
    "./public-sync/site-config.json";

  const CACHE_KEY = "ian_fintech_live_site_config_v5";

  function safeUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (/^(https?:\/\/|\.\/|\.\.\/|\/|#)/i.test(trimmed)) return trimmed;
    if (/^data:image\/(png|jpeg|jpg|webp|gif|x-icon);base64,/i.test(trimmed)) return trimmed;
    return "";
  }

  function applyTheme(theme) {
    if (!theme || typeof theme !== "object") return;
    const root = document.documentElement.style;
    const map = {
      mint: "--ian-mint",
      babyBlue: "--ian-baby-blue",
      butterYellow: "--ian-butter-yellow",
      creamWhite: "--ian-cream-white",
      softLavender: "--ian-soft-lavender",
      darkNavy: "--ian-dark-navy",
    };
    Object.keys(map).forEach((k) => {
      if (typeof theme[k] === "string" && /^#[0-9a-f]{3,8}$/i.test(theme[k].trim())) {
        root.setProperty(map[k], theme[k].trim());
      }
    });
    if (Number.isFinite(Number(theme.glassBlurPx))) {
      root.setProperty("--ian-glass-blur", `${Math.max(0, Math.min(48, Number(theme.glassBlurPx)))}px`);
    }
    if (Number.isFinite(Number(theme.borderRadiusPx))) {
      root.setProperty("--ian-radius", `${Math.max(4, Math.min(40, Number(theme.borderRadiusPx)))}px`);
    }
    if (Number.isFinite(Number(theme.outlineWidthPx))) {
      root.setProperty("--ian-outline-w", `${Math.max(0, Math.min(6, Number(theme.outlineWidthPx)))}px`);
    }
  }

  function applyBrandingAndSeo(cfg) {
    const b = cfg.branding || {};
    const seo = cfg.seo || {};

    if (seo.title) document.title = String(seo.title);
    if (seo.description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "description";
        document.head.appendChild(meta);
      }
      meta.content = String(seo.description);
    }

    const fav = safeUrl(b.faviconUrl);
    if (fav) {
      let link = document.querySelector('link[rel~="icon"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = fav;
    }

    const logo = safeUrl(b.logoUrl);
    if (logo) {
      document.querySelectorAll('[data-brand-logo], .brand-logo img, #brand-logo').forEach((el) => {
        if (el.tagName === "IMG") el.src = logo;
      });
    }

    if (b.name) {
      document.querySelectorAll("[data-brand-name]").forEach((el) => {
        el.textContent = String(b.name);
      });
    }
  }

  function applyBindings(cfg) {
    const hero = cfg.hero || {};
    const set = (selector, value) => {
      if (value === undefined || value === null || value === "") return;
      document.querySelectorAll(selector).forEach((el) => {
        el.textContent = String(value);
      });
    };
    set("[data-sync='hero.badge']", hero.badge);
    set("[data-sync='hero.headline']", hero.headline);
    set("[data-sync='hero.subheadline']", hero.subheadline);
    set("[data-sync='hero.primaryCtaLabel']", hero.primaryCtaLabel);
    set("[data-sync='hero.secondaryCtaLabel']", hero.secondaryCtaLabel);
    set("[data-sync='footer.copyright']", cfg.footer && cfg.footer.copyright);
    set("[data-sync='footer.note']", cfg.footer && cfg.footer.note);

    const pUrl = safeUrl(hero.primaryCtaUrl);
    if (pUrl) {
      document.querySelectorAll("[data-sync-href='hero.primaryCtaUrl']").forEach((el) => {
        el.setAttribute("href", pUrl);
      });
    }
    const sUrl = safeUrl(hero.secondaryCtaUrl);
    if (sUrl) {
      document.querySelectorAll("[data-sync-href='hero.secondaryCtaUrl']").forEach((el) => {
        el.setAttribute("href", sUrl);
      });
    }

    if (Array.isArray(cfg.sections)) {
      cfg.sections.forEach((sec) => {
        const node = document.getElementById(sec.id) || document.querySelector(`[data-section="${sec.id}"]`);
        if (node) node.style.display = sec.visible === false ? "none" : "";
      });
    }
  }

  function applyAnnouncement(behavior) {
    const existing = document.getElementById("ian-live-announcement");
    if (!behavior || !behavior.announcementEnabled || !behavior.announcementText) {
      if (existing) existing.remove();
      return;
    }
    const bar = existing || document.createElement("div");
    bar.id = "ian-live-announcement";
    bar.style.cssText =
      "position:sticky;top:0;z-index:9990;padding:10px 16px;text-align:center;" +
      "font:600 13px/1.4 -apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;" +
      "color:#14213D;background:linear-gradient(90deg,#FDE68A,#6EE7B7,#7DD3FC);" +
      "border-bottom:2px solid #14213D;";
    bar.textContent = String(behavior.announcementText);
    const linkUrl = safeUrl(behavior.announcementUrl);
    if (linkUrl) {
      const a = document.createElement("a");
      a.href = linkUrl;
      a.textContent = " Lihat →";
      a.style.cssText = "color:#14213D;text-decoration:underline;margin-left:6px;font-weight:800;";
      bar.appendChild(a);
    }
    if (!existing && document.body) document.body.prepend(bar);
  }

  function applyMaintenance(behavior) {
    const existing = document.getElementById("ian-maintenance-overlay");
    if (!behavior || !behavior.maintenanceMode) {
      if (existing) existing.remove();
      return;
    }
    if (window.location.pathname.includes("/private-acces/")) return;
    const overlay = existing || document.createElement("div");
    overlay.id = "ian-maintenance-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;" +
      "background:rgba(255,253,247,0.92);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);" +
      "font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif;color:#14213D;text-align:center;";
    overlay.innerHTML = "";
    const card = document.createElement("div");
    card.style.cssText =
      "max-width:420px;width:100%;padding:28px;border-radius:26px;background:#fff;" +
      "border:2px solid #14213D;box-shadow:6px 6px 0 #14213D;";
    const title = document.createElement("h1");
    title.textContent = "Sedang Perawatan Sebentar";
    title.style.cssText = "margin:0 0 10px;font-size:22px;font-weight:800;";
    const msg = document.createElement("p");
    msg.textContent = behavior.maintenanceMessage || "Website lagi kami rapihin sebentar. Coba buka beberapa menit lagi ya!";
    msg.style.cssText = "margin:0;font-size:15px;line-height:1.5;opacity:0.85;";
    card.append(title, msg);
    overlay.appendChild(card);
    if (!existing && document.body) document.body.appendChild(overlay);
  }

  function applyAll(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    window.__IAN_SITE_CONFIG__ = cfg;
    applyTheme(cfg.theme);
    applyBrandingAndSeo(cfg);
    applyBindings(cfg);
    applyAnnouncement(cfg.behavior);
    applyMaintenance(cfg.behavior);
    window.dispatchEvent(new CustomEvent("ian:config-synced", { detail: cfg }));
  }

  // Paint cached config immediately to avoid flicker
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) applyAll(JSON.parse(cached));
  } catch (_) {}

  async function fetchLive() {
    try {
      const res = await fetch(`${API_BASE}/api/public/site-config?t=${Date.now()}`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const json = await res.json();
        const cfg = json.config || json.data || json;
        if (cfg && typeof cfg === "object") {
          try { localStorage.setItem(CACHE_KEY, JSON.stringify(cfg)); } catch (_) {}
          applyAll(cfg);
          return;
        }
      }
    } catch (_) {
      // Fallback ke file JSON statis di GitHub Pages
    }

    try {
      const resFallback = await fetch(`${FALLBACK_URL}?t=${Date.now()}`);
      if (resFallback.ok) {
        const cfg = await resFallback.json();
        applyAll(cfg);
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fetchLive, { once: true });
  } else {
    fetchLive();
  }
})();
