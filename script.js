(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const API_BASE = 'https://ian-fintech-admin-api.y4nnluweh.workers.dev';
  const SITE_CONFIG_ENDPOINT = `${API_BASE}/api/public/site-config`;
  const FALLBACK_CONFIG_URL = './public-sync/site-config.default.json';
  const SITE_CONFIG_CACHE_KEY = 'ian_fintech_site_config_v1';

  // ---------------- LIVE SITE CONFIG SYNC & LOGO RENDERER ----------------
  const isSafeMediaUrl = (raw) => {
    const val = String(raw || '').trim();
    if (!val) return false;
    if (val.startsWith('./') || val.startsWith('../') || val.startsWith('/')) {
      return !val.startsWith('//');
    }
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  const withCacheBust = (rawUrl, version) => {
    const val = String(rawUrl || '').trim();
    if (!val) return '';
    const v = encodeURIComponent(String(version || Date.now()));
    const sep = val.includes('?') ? '&' : '?';
    return `${val}${sep}v=${v}`;
  };

  const pickFirstUrl = (...candidates) => {
    for (const c of candidates) {
      if (typeof c === 'string' && isSafeMediaUrl(c)) return c.trim();
      if (c && typeof c === 'object') {
        const nested = pickFirstUrl(
          c.public_url,
          c.publicUrl,
          c.url,
          c.src,
          c.logoUrl,
          c.logo_url
        );
        if (nested) return nested;
      }
    }
    return '';
  };

  const replaceLogoElement = (el, src, altText, version) => {
    if (!el || !src) return;
    const busted = withCacheBust(src, version);
    if (el.tagName === 'IMG') {
      el.src = busted;
      if (altText) el.alt = altText;
      el.removeAttribute('hidden');
      return;
    }
    let img = el.querySelector('img[data-cms-logo]');
    if (!img) {
      img = document.createElement('img');
      img.setAttribute('data-cms-logo', '1');
      img.decoding = 'async';
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      img.style.borderRadius = 'inherit';
      img.style.display = 'block';
      el.textContent = '';
      el.appendChild(img);
    }
    img.src = busted;
    img.alt = altText || 'Logo IAN Fintech';
    img.onerror = () => {
      img.remove();
      el.textContent = 'IF';
    };
  };

  const applySiteConfigBranding = (cfg, version = '') => {
    if (!cfg || typeof cfg !== 'object') return;
    const branding = cfg.branding && typeof cfg.branding === 'object' ? cfg.branding : {};
    const hero = cfg.hero && typeof cfg.hero === 'object' ? cfg.hero : {};
    const seo = cfg.seo && typeof cfg.seo === 'object' ? cfg.seo : {};
    const ver = version || cfg.meta?.version || cfg.version || Date.now();

    const logoUrl = pickFirstUrl(
      branding.logoUrl,
      branding.logo_url,
      branding.logo,
      cfg.logoUrl,
      cfg.logo_url,
      hero.logoUrl,
      hero.logo_url
    );
    const iconUrl = pickFirstUrl(
      branding.icon512Url,
      branding.icon192Url,
      branding.faviconUrl,
      branding.favicon_url,
      logoUrl
    );
    const mascotUrl = pickFirstUrl(
      branding.mascotUrl,
      branding.mascot_url,
      hero.mascotUrl
    );
    const brandName = String(
      branding.name || branding.brandName || branding.siteName || cfg.siteName || 'IAN Fintech'
    ).trim();

    if (logoUrl) {
      const logoSelectors = [
        '.brand-logo',
        '.nav-logo',
        '.site-logo',
        '.logo-badge',
        '.brand-mark',
        '[data-ian-logo]',
        '[data-cms-logo-slot]',
        'a.brand .logo',
        'header .logo'
      ];
      const targets = new Set();
      logoSelectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => targets.add(el));
      });
      targets.forEach((el) => replaceLogoElement(el, logoUrl, `Logo ${brandName}`, ver));

      document.querySelectorAll('img[data-brand-logo], img.brand-img').forEach((img) => {
        img.src = withCacheBust(logoUrl, ver);
        img.alt = `Logo ${brandName}`;
      });
    }

    if (mascotUrl) {
      document.querySelectorAll('[data-cms-mascot], .mascot-avatar-img').forEach((el) => {
        replaceLogoElement(el, mascotUrl, `Maskot ${brandName}`, ver);
      });
    }

    if (iconUrl) {
      const bustedIcon = withCacheBust(iconUrl, ver);
      let iconLink = document.querySelector('link[rel~="icon"]');
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.href = bustedIcon;

      const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
      if (appleIcon) appleIcon.href = bustedIcon;
    }

    if (seo.title && typeof seo.title === 'string') {
      document.title = seo.title.trim();
    }

    if (hero.badge && typeof hero.badge === 'string') {
      const badgeEl = document.querySelector('[data-cms-hero-badge]');
      if (badgeEl) badgeEl.textContent = hero.badge.trim();
    }
    const heroTitle = hero.headline || hero.title;
    if (heroTitle && typeof heroTitle === 'string') {
      const titleEl = document.querySelector('[data-cms-hero-title]');
      if (titleEl) titleEl.textContent = heroTitle.trim();
    }
    const heroSub = hero.subheadline || hero.subtitle;
    if (heroSub && typeof heroSub === 'string') {
      const subEl = document.querySelector('[data-cms-hero-subtitle]');
      if (subEl) subEl.textContent = heroSub.trim();
    }
  };

  const syncLiveSiteConfig = async () => {
    try {
      const cachedRaw = localStorage.getItem(SITE_CONFIG_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached?.config) applySiteConfigBranding(cached.config, cached.version);
      }
    } catch {}

    const bust = Date.now();
    try {
      const res = await fetch(`${SITE_CONFIG_ENDPOINT}?_t=${bust}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.ok && data.config) {
          applySiteConfigBranding(data.config, data.version);
          try {
            localStorage.setItem(
              SITE_CONFIG_CACHE_KEY,
              JSON.stringify({ config: data.config, version: data.version, ts: bust })
            );
          } catch {}
          return;
        }
      }
    } catch {}

    try {
      const fallbackRes = await fetch(`${FALLBACK_CONFIG_URL}?_t=${bust}`, { cache: 'no-store' });
      if (fallbackRes.ok) {
        const fallbackCfg = await fallbackRes.json().catch(() => null);
        if (fallbackCfg && typeof fallbackCfg === 'object') {
          applySiteConfigBranding(fallbackCfg, fallbackCfg.meta?.version || bust);
        }
      }
    } catch {}
  };

  syncLiveSiteConfig();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncLiveSiteConfig();
  });

  // Dynamic iPhone Mockup: jam real-time & Dynamic Island kosongan interaktif
  const iphoneTime = document.getElementById('iphoneTime');
  const dynamicIsland = document.getElementById('dynamicIsland');

  const updateIphoneClock = () => {
    if (!iphoneTime) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    iphoneTime.textContent = `${hh}:${mm}`;
  };
  updateIphoneClock();
  setInterval(updateIphoneClock, 30000);

  if (dynamicIsland) {
    dynamicIsland.addEventListener('click', () => {
      const expanded = dynamicIsland.classList.toggle('is-expanded');
      dynamicIsland.setAttribute('aria-expanded', String(expanded));
    });
  }

  // Galeri Layar Carousel 1 Kolom + Draggable Pagination Dots
  const carousel = document.getElementById('galleryCarousel');
  const slides = carousel ? Array.from(carousel.querySelectorAll('.gallery-card')) : [];
  const dotsWrap = document.getElementById('galleryDots');
  const dotsDragPill = document.getElementById('dotsDragPill');
  const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.dot-pill')) : [];
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  let activeSlide = 0;

  const updateDotsPill = (idx, customPx = null) => {
    if (!dotsDragPill) return;
    const step = 38; // 28px width + 10px gap
    const px = customPx !== null ? customPx : idx * step;
    dotsDragPill.style.transform = `translate3d(${px.toFixed(1)}px, -50%, 0)`;
  };

  const setActiveSlide = (idx) => {
    activeSlide = Math.max(0, Math.min(slides.length - 1, idx));
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === activeSlide));
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === activeSlide));
    updateDotsPill(activeSlide);
  };

  const scrollToSlide = (idx) => {
    if (!carousel || !slides[idx]) return;
    setActiveSlide(idx);
    slides[idx].scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  };

  if (prevBtn) prevBtn.addEventListener('click', () => scrollToSlide((activeSlide - 1 + slides.length) % slides.length));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollToSlide((activeSlide + 1) % slides.length));
  dots.forEach((dot) => {
    dot.addEventListener('click', () => scrollToSlide(Number(dot.dataset.slide || 0)));
  });

  // Interaksi drag pada Carousel Pagination Indicator
  if (dotsWrap && dotsDragPill && dots.length > 0) {
    let isDraggingDots = false;
    let movedDots = false;
    let startX = 0;
    const step = 38;
    const maxPx = (dots.length - 1) * step;
    let currentPx = 0;

    dotsWrap.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDraggingDots = true;
      movedDots = false;
      startX = e.clientX;
      dotsWrap.classList.add('is-dragging');
      dotsWrap.setPointerCapture(e.pointerId);

      const rect = dotsWrap.getBoundingClientRect();
      currentPx = Math.max(0, Math.min(maxPx, e.clientX - rect.left - 26));
      updateDotsPill(activeSlide, currentPx);
    });

    dotsWrap.addEventListener('pointermove', (e) => {
      if (!isDraggingDots) return;
      if (Math.abs(e.clientX - startX) > 4) movedDots = true;
      const rect = dotsWrap.getBoundingClientRect();
      currentPx = Math.max(0, Math.min(maxPx, e.clientX - rect.left - 26));
      updateDotsPill(activeSlide, currentPx);

      const hovered = Math.max(0, Math.min(dots.length - 1, Math.round(currentPx / step)));
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === hovered));
    });

    const endDotsDrag = (e) => {
      if (!isDraggingDots) return;
      isDraggingDots = false;
      dotsWrap.classList.remove('is-dragging');
      try {
        dotsWrap.releasePointerCapture(e.pointerId);
      } catch {}

      const targetIdx = Math.max(0, Math.min(dots.length - 1, Math.round(currentPx / step)));
      scrollToSlide(targetIdx);
      if (movedDots) movedDots = false;
    };

    dotsWrap.addEventListener('pointerup', endDotsDrag);
    dotsWrap.addEventListener('pointercancel', endDotsDrag);
  }

  if (carousel && slides.length > 0) {
    let scrollTimer;
    carousel.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const center = carousel.scrollLeft + carousel.clientWidth / 2;
        let closest = 0;
        let minDist = Infinity;
        slides.forEach((s, i) => {
          const sCenter = s.offsetLeft + s.offsetWidth / 2;
          const d = Math.abs(center - sCenter);
          if (d < minDist) {
            minDist = d;
            closest = i;
          }
        });
        setActiveSlide(closest);
      }, 60);
    }, { passive: true });
  }

  // Lightbox pratinjau galeri
  const lightbox = document.getElementById('lightboxModal');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxBadge = document.getElementById('lightboxBadge');
  const lightboxBody = document.getElementById('lightboxBody');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastFocusedCard = null;

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedCard instanceof HTMLElement) lastFocusedCard.focus();
  };

  slides.forEach((card) => {
    const openCard = () => {
      if (!lightbox || !lightboxBody) return;
      lastFocusedCard = card;
      if (lightboxTitle) lightboxTitle.textContent = card.dataset.shotTitle || 'Pratinjau Layar';
      if (lightboxBadge) lightboxBadge.textContent = card.dataset.shotBadge || 'Galeri';
      if (lightboxDesc) lightboxDesc.textContent = card.dataset.shotDesc || '';

      lightboxBody.innerHTML = '';
      const frame = card.querySelector('.shot-frame');
      if (frame) {
        lightboxBody.appendChild(frame.cloneNode(true));
      }

      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (lightboxClose) lightboxClose.focus();
    };

    card.addEventListener('click', openCard);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openCard();
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  // Counter animasi angka ringkas
  const counters = document.querySelectorAll('[data-target]');
  const animateCounter = (el) => {
    const rawTarget = Number(el.dataset.target);
    if (!Number.isFinite(rawTarget)) return;
    const target = Math.max(0, Math.round(rawTarget));
    if (prefersReducedMotion || target === 0) {
      el.textContent = String(target);
      return;
    }
    const duration = 700;
    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };

  if (counters.length > 0) {
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.35, rootMargin: '0px 0px -24px 0px' }
      );
      counters.forEach((counter) => observer.observe(counter));
    } else {
      counters.forEach((counter) => animateCounter(counter));
    }
  }

  // Maskot kawaii interaktif
  const mascotFace = document.getElementById('mascotFace');
  const mascotLabel = document.getElementById('mascotLabel');
  const mascotBtn = document.getElementById('mascotBtn');
  const moods = {
    happy: { cls: '', label: 'Siap mencatat pengeluaran hari ini' },
    wink: { cls: 'is-wink', label: 'Coba lihat demo IAN Fintech dulu' },
    focus: { cls: 'is-focus', label: 'Sedang menyiapkan catatanmu' },
    cheer: { cls: 'is-cheer', label: 'Sip, semua sudah rapi' },
  };
  const applyMood = (moodKey) => {
    if (!mascotFace) return;
    const cfg = moods[moodKey] || moods.happy;
    mascotFace.classList.remove('is-wink', 'is-focus', 'is-cheer');
    if (cfg.cls) mascotFace.classList.add(cfg.cls);
    if (mascotLabel) mascotLabel.textContent = cfg.label;
  };
  document.querySelectorAll('[data-mood]').forEach((el) => {
    const mood = el.getAttribute('data-mood');
    if (!mood) return;
    el.addEventListener('pointerenter', () => applyMood(mood));
    el.addEventListener('focus', () => applyMood(mood));
    el.addEventListener('pointerleave', () => applyMood('happy'));
  });
  if (mascotBtn) {
    const order = ['happy', 'wink', 'focus', 'cheer'];
    let idx = 0;
    mascotBtn.addEventListener('click', () => {
      idx = (idx + 1) % order.length;
      applyMood(order[idx]);
    });
  }

  // Salin link demo cepat
  const copyDemoBtn = document.getElementById('copyDemoBtn');
  const copyStatus = document.getElementById('copyStatus');
  if (copyDemoBtn && copyStatus) {
    copyDemoBtn.addEventListener('click', async () => {
      const url = copyDemoBtn.dataset.copy || '';
      if (!url) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          const temp = document.createElement('textarea');
          temp.value = url;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          temp.remove();
        }
        copyStatus.textContent = 'Link demo sudah disalin.';
        applyMood('cheer');
      } catch {
        copyStatus.textContent = 'Belum bisa menyalin otomatis. Kamu bisa buka link demonya langsung.';
      }
    });
  }

  // Simulator kategori bot Telegram di kolom chat
  const catChips = document.querySelectorAll('.cat-chip');
  const catSampleUser = document.getElementById('catSampleUser');
  const catSampleBot = document.getElementById('catSampleBot');
  catChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      catChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const cat = chip.dataset.cat || 'Lainnya';
      const sample = chip.dataset.sample || 'Catatan 10rb';
      const amount = chip.dataset.amount || 'Rp 10.000';
      if (catSampleUser) catSampleUser.textContent = sample;
      if (catSampleBot) catSampleBot.textContent = `Sip, tercatat di ${cat} • ${amount} ✅`;
    });
  });

  // Scroll-reveal bertahap (stagger)
  const revealGroups = document.querySelectorAll(
    '.strip-grid, .grid-3, .bento-layout, .faq-wrap, .cta-glass, .contact-layout, .section-head'
  );
  const revealTargets = [];
  revealGroups.forEach((group) => {
    const items = group.matches('.section-head, .cta-glass')
      ? [group]
      : Array.from(group.children);
    items.forEach((item, index) => {
      item.setAttribute('data-reveal', '');
      item.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 70}ms`);
      revealTargets.push(item);
    });
  });
  if (revealTargets.length > 0) {
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -28px 0px' }
      );
      revealTargets.forEach((el) => revealObserver.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    }
  }

  // Progress bar scroll + compact navbar + parallax halus iPhone
  const navGlass = document.querySelector('.nav-glass');
  const heroStage = document.querySelector('.hero-stage');
  const iphoneMockup = document.getElementById('iphoneMockup');
  const scrollTrack = document.createElement('div');
  scrollTrack.className = 'scroll-track';
  scrollTrack.setAttribute('aria-hidden', 'true');
  const scrollBar = document.createElement('div');
  scrollBar.className = 'scroll-bar';
  scrollTrack.appendChild(scrollBar);
  document.body.prepend(scrollTrack);

  let ticking = false;
  const updateScrollMotion = () => {
    ticking = false;
    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
    scrollBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (navGlass) navGlass.classList.toggle('is-compact', scrollTop > 24);
    if (!prefersReducedMotion && heroStage && iphoneMockup) {
      const rect = heroStage.getBoundingClientRect();
      const progress = Math.min(1, Math.max(-1, (window.innerHeight * 0.5 - rect.top) / window.innerHeight));
      iphoneMockup.style.setProperty('--phone-y', `${(progress * -8).toFixed(1)}px`);
    }
  };
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScrollMotion);
  }, { passive: true });
  updateScrollMotion();

  // Mobile Navigation Drawer toggle + Draggable geser atas/bawah
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const setDrawerState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
    mobileDrawer.style.transform = '';
    mobileDrawer.style.opacity = '';
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isOpen);
    });

    // Draggable pada Mobile Navigation Drawer
    let dragStartY = 0;
    let deltaY = 0;
    let isDraggingDrawer = false;

    const dragTarget = mobileDrawer.querySelector('.drawer-drag-handle') || mobileDrawer;
    dragTarget.addEventListener('pointerdown', (e) => {
      if (mobileDrawer.hidden) return;
      isDraggingDrawer = true;
      dragStartY = e.clientY;
      deltaY = 0;
      mobileDrawer.classList.add('is-dragging');
      dragTarget.setPointerCapture(e.pointerId);
    });

    dragTarget.addEventListener('pointermove', (e) => {
      if (!isDraggingDrawer) return;
      const raw = e.clientY - dragStartY;
      // Geser ke atas untuk menutup, ke bawah pakai efek elastis ringan
      deltaY = raw < 0 ? raw : raw * 0.22;
      const opacity = Math.max(0.35, 1 + deltaY / 180);
      mobileDrawer.style.transform = `translate3d(0, ${deltaY.toFixed(1)}px, 0)`;
      mobileDrawer.style.opacity = opacity.toFixed(2);
    });

    const endDrawerDrag = (e) => {
      if (!isDraggingDrawer) return;
      isDraggingDrawer = false;
      mobileDrawer.classList.remove('is-dragging');
      try {
        dragTarget.releasePointerCapture(e.pointerId);
      } catch {}

      if (deltaY < -65) {
        setDrawerState(false);
      } else {
        mobileDrawer.style.transform = 'translate3d(0, 0, 0)';
        mobileDrawer.style.opacity = '1';
      }
      deltaY = 0;
    };

    dragTarget.addEventListener('pointerup', endDrawerDrag);
    dragTarget.addEventListener('pointercancel', endDrawerDrag);

    document.addEventListener('click', (event) => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (!isOpen) return;
      const target = event.target;
      if (target instanceof Node && !mobileDrawer.contains(target) && !menuToggle.contains(target)) {
        setDrawerState(false);
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setDrawerState(false);
        closeLightbox();
      }
    });
  }

  // Smooth scroll anchor
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const targetEl = document.querySelector(id);
      if (!targetEl) return;
      event.preventDefault();
      setDrawerState(false);
      targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  // Kotak Saran -> ian-fintech-admin-api (/api/public/feedback) -> Supabase + @IANFintechNotifyBot
  const FEEDBACK_ENDPOINT = `${API_BASE}/api/public/feedback`;
  const mapFeedbackCategory = (raw) => {
    const value = String(raw || '').trim();
    const valid = ['Saran Fitur', 'Laporan Bug', 'Kritik & Masukan', 'Tanya Umum'];
    if (valid.includes(value)) return value;
    const lower = value.toLowerCase();
    if (lower.includes('bug') || lower.includes('error') || lower.includes('kendala')) return 'Laporan Bug';
    if (lower.includes('fitur') || lower.includes('feat')) return 'Saran Fitur';
    if (lower.includes('kritik') || lower.includes('saran') || lower.includes('masukan')) return 'Kritik & Masukan';
    return 'Tanya Umum';
  };

  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const sendFeedbackBtn = document.getElementById('sendFeedbackBtn');

  if (contactForm && formStatus) {
    let isSubmitting = false;

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const formData = new FormData(contactForm);
      const name = String(formData.get('name') || '').trim();
      const contact = String(formData.get('contact') || '').trim();
      const topic = String(formData.get('topic') || formData.get('category') || '').trim();
      const message = String(formData.get('message') || '').trim();
      const websiteHp = String(formData.get('websiteHp') || '').trim();

      if (!topic) {
        formStatus.className = 'form-status is-err';
        formStatus.textContent = 'Pilih kategori pesan dulu sebelum mengirim.';
        return;
      }
      if (!message) {
        formStatus.className = 'form-status is-err';
        formStatus.textContent = 'Tulis pesanmu dulu sebelum menekan kirim.';
        return;
      }
      if (message.length < 3) {
        formStatus.className = 'form-status is-err';
        formStatus.textContent = 'Pesan terlalu pendek, minimal 3 karakter ya.';
        return;
      }

      const payload = {
        name: name || 'Anonim',
        contact,
        category: mapFeedbackCategory(topic),
        message,
        pageUrl: window.location.href || 'https://y4nnluweh-prog.github.io/website-ianfinance/',
        websiteHp,
      };

      isSubmitting = true;
      if (sendFeedbackBtn) {
        sendFeedbackBtn.disabled = true;
        sendFeedbackBtn.textContent = 'Mengirim...';
      }
      formStatus.className = 'form-status';
      formStatus.textContent = 'Sedang mengirim pesan ke server & @IANFintechNotifyBot...';

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        if (!navigator.onLine) {
          throw new Error('offline');
        }
        const res = await fetch(FEEDBACK_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        let result = null;
        const responseType = res.headers.get('content-type') || '';
        if (responseType.includes('application/json')) {
          result = await res.json().catch(() => null);
        }

        if (!res.ok) {
          const errMsg = result && typeof result.error === 'string' ? result.error : `HTTP ${res.status}`;
          const err = new Error(errMsg);
          err.isServerError = true;
          throw err;
        }

        if (result && (result.ok === false || result.success === false || result.error)) {
          const errMsg = typeof result.error === 'string' ? result.error : 'Pengiriman ditolak server.';
          const err = new Error(errMsg);
          err.isServerError = true;
          throw err;
        }

        formStatus.className = 'form-status is-ok';
        if (result && result.telegramNotified === false) {
          formStatus.textContent = 'Saran berhasil tersimpan di Kotak Saran Admin. Terima kasih atas masukannya.';
        } else {
          formStatus.textContent = 'Saran berhasil dikirim ke Kotak Saran & @IANFintechNotifyBot. Terima kasih atas masukannya.';
        }
        contactForm.reset();
      } catch (err) {
        formStatus.className = 'form-status is-err';
        if (err && err.message === 'offline') {
          formStatus.textContent = 'Koneksi internet terputus. Cek jaringanmu lalu coba kirim lagi.';
        } else if (err && err.name === 'AbortError') {
          formStatus.textContent = 'Permintaan terlalu lama. Coba kirim ulang sebentar lagi.';
        } else if (err && err.isServerError && err.message) {
          formStatus.textContent = err.message;
        } else {
          formStatus.textContent = 'Pesan belum berhasil dikirim karena server kotak saran belum merespons. Coba lagi nanti.';
        }
      } finally {
        clearTimeout(timeoutId);
        isSubmitting = false;
        if (sendFeedbackBtn) {
          sendFeedbackBtn.disabled = false;
          sendFeedbackBtn.textContent = 'Kirim Saran';
        }
      }
    });
  }

  // Specular glare kartu Liquid Glass
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.glass-card, .cta-glass, .nav-glass, .drawer-glass').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--glare-x', `${x.toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${y.toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--glare-x');
        card.style.removeProperty('--glare-y');
      });
    });
  }

  // Pengamanan link eksternal & fallback iframe demo
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    const rel = (link.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
    if (!rel.includes('noopener')) rel.push('noopener');
    if (!rel.includes('noreferrer')) rel.push('noreferrer');
    link.setAttribute('rel', rel.join(' '));
  });

  const liveDemoFrame = document.getElementById('liveDemoFrame');
  const demoFallback = document.getElementById('demoFallback');
  if (liveDemoFrame && demoFallback) {
    const frameSrc = liveDemoFrame.getAttribute('src');
    let frameTimer = 0;
    let frameAttempt = 0;

    const showDemoFallback = () => {
      demoFallback.hidden = false;
      demoFallback.setAttribute('data-state', 'fallback');
    };

    const startFrameWatch = () => {
      window.clearTimeout(frameTimer);
      if (!navigator.onLine) {
        showDemoFallback();
        return;
      }
      demoFallback.hidden = false;
      demoFallback.setAttribute('data-state', 'loading');
      frameTimer = window.setTimeout(showDemoFallback, 14000);
    };

    liveDemoFrame.addEventListener('load', () => {
      window.clearTimeout(frameTimer);
      if (navigator.onLine) demoFallback.hidden = true;
    });

    liveDemoFrame.addEventListener('error', () => {
      window.clearTimeout(frameTimer);
      showDemoFallback();
    });

    window.addEventListener('offline', showDemoFallback);
    window.addEventListener('online', () => {
      if (!frameSrc) return;
      frameAttempt += 1;
      startFrameWatch();
      const separator = frameSrc.includes('?') ? '&' : '?';
      liveDemoFrame.src = `${frameSrc}${separator}retry=${frameAttempt}`;
    });

    if (!navigator.onLine) showDemoFallback();
    else startFrameWatch();
  }
})();