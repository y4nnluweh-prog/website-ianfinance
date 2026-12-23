(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pastikan gambar galeri yang belum ada langsung menampilkan fallback tanpa ikon rusak
  document.querySelectorAll('.shot-frame img').forEach((img) => {
    const fallback = img.nextElementSibling;
    const showFallback = () => {
      img.hidden = true;
      if (fallback) fallback.hidden = false;
    };
    const showImage = () => {
      img.hidden = false;
      if (fallback) fallback.hidden = true;
    };

    img.addEventListener('error', showFallback);
    img.addEventListener('load', showImage);

    if (img.complete) {
      if (img.naturalWidth === 0) showFallback();
      else showImage();
    }
  });

  // Dynamic iPhone Mockup: jam real-time, Dynamic Island interaktif, & toggle Live/Preview
  const iphoneTime = document.getElementById('iphoneTime');
  const dynamicIsland = document.getElementById('dynamicIsland');
  const liveDemoFrame = document.getElementById('liveDemoFrame');
  const demoFallback = document.getElementById('demoFallback');
  const demoModeToggle = document.getElementById('demoModeToggle');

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

  let showingFallback = false;
  const setDemoView = (fallbackMode) => {
    showingFallback = fallbackMode;
    if (liveDemoFrame) liveDemoFrame.hidden = fallbackMode;
    if (demoFallback) demoFallback.hidden = !fallbackMode;
    if (demoModeToggle) {
      demoModeToggle.textContent = fallbackMode ? 'Muat Live' : 'Ringkasan';
    }
  };

  if (demoModeToggle) {
    setDemoView(false);
    demoModeToggle.addEventListener('click', () => {
      setDemoView(!showingFallback);
    });
  }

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

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = String(target);
      }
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

  // Maskot kawaii interaktif (ganti ekspresi saat hover/focus/klik)
  const mascotFace = document.getElementById('mascotFace');
  const mascotLabel = document.getElementById('mascotLabel');
  const mascotBtn = document.getElementById('mascotBtn');

  const moods = {
    happy: { cls: '', label: 'Siap nyatet struk hari ini' },
    wink: { cls: 'is-wink', label: 'Cek demo IAN Finance dulu' },
    focus: { cls: 'is-focus', label: 'Lagi nyatet detail catatan' },
    cheer: { cls: 'is-cheer', label: 'Mantap, antrean rapi!' },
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
        copyStatus.textContent = 'Link demo fullscreen udah disalin.';
        applyMood('cheer');
      } catch {
        copyStatus.textContent = 'Gagal nyalin otomatis, buka link demo langsung ya.';
      }
    });
  }

  // Simulator kategori bot Telegram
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
      if (catSampleBot) catSampleBot.textContent = `Oke, masuk! ${cat} • ${amount} ✅`;
    });
  });

  // Lightbox pratinjau galeri
  const lightbox = document.getElementById('lightboxModal');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxFallback = document.getElementById('lightboxFallback');
  const lightboxFallbackName = document.getElementById('lightboxFallbackName');
  const lightboxDesc = document.getElementById('lightboxDesc');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastFocusedCard = null;

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedCard instanceof HTMLElement) {
      lastFocusedCard.focus();
    }
  };

  document.querySelectorAll('.gallery-card').forEach((card) => {
    const openCard = () => {
      if (!lightbox) return;
      lastFocusedCard = card;
      const title = card.dataset.shotTitle || 'Pratinjau Layar';
      const src = card.dataset.shotSrc || '';
      const desc = card.dataset.shotDesc || '';

      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxDesc) lightboxDesc.textContent = desc;
      if (lightboxFallbackName) lightboxFallbackName.textContent = src || 'assets/shot.png';

      if (lightboxImg && lightboxFallback) {
        lightboxImg.hidden = true;
        lightboxFallback.hidden = false;
        lightboxImg.onload = () => {
          lightboxImg.hidden = false;
          lightboxFallback.hidden = true;
        };
        lightboxImg.onerror = () => {
          lightboxImg.hidden = true;
          lightboxFallback.hidden = false;
        };
        lightboxImg.src = src;
        lightboxImg.alt = title;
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

  // Scroll-reveal bertahap (stagger) pada section & kartu
  const revealGroups = document.querySelectorAll(
    '.strip-grid, .gallery-grid, .grid-3, .bento-layout, .faq-wrap, .cta-glass, .contact-form, .section-head'
  );
  const revealTargets = [];

  revealGroups.forEach((group) => {
    const items = group.matches('.section-head, .cta-glass, .contact-form')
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

  // Progress bar scroll + compact navbar + parallax halus pada hero stage
  const navGlass = document.querySelector('.nav-glass');
  const heroStage = document.querySelector('.hero-stage');
  const iphoneMockup = document.getElementById('iphoneMockup');
  const noteTop = document.querySelector('.note-top');
  const noteBottom = document.querySelector('.note-bottom');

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

    if (navGlass) {
      navGlass.classList.toggle('is-compact', scrollTop > 24);
    }

    if (!prefersReducedMotion && heroStage) {
      const rect = heroStage.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(-1, (window.innerHeight * 0.5 - rect.top) / window.innerHeight)
      );
      const phoneOffset = (progress * -10).toFixed(1);
      const badgeOffset = (progress * -14).toFixed(1);

      if (iphoneMockup) iphoneMockup.style.setProperty('--phone-y', `${phoneOffset}px`);
      if (noteTop) noteTop.style.setProperty('--badge-y', `${badgeOffset}px`);
      if (noteBottom) noteBottom.style.setProperty('--badge-y', `${badgeOffset}px`);
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateScrollMotion);
    },
    { passive: true }
  );
  updateScrollMotion();

  // Menu drawer toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const setDrawerState = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.hidden = !open;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isOpen);
    });

    document.addEventListener('click', (event) => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (!isOpen) return;
      const target = event.target;
      if (
        target instanceof Node &&
        !mobileDrawer.contains(target) &&
        !menuToggle.contains(target)
      ) {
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

  // Smooth scroll anchor + tutup drawer otomatis saat link diklik
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const targetEl = document.querySelector(id);
      if (!targetEl) return;

      event.preventDefault();
      setDrawerState(false);
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  // Form kontak lokal (feedback status langsung tanpa reload)
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get('name') || '').trim();
      const message = String(formData.get('message') || '').trim();

      if (!name || !message) {
        formStatus.textContent = 'Isi nama dan pesan dulu ya.';
        return;
      }

      formStatus.textContent = `Makasih ${name}, catatanmu udah kecatat di sesi ini.`;
      contactForm.reset();
    });
  }

  // Efek pantulan cahaya lembut (specular glare) di kartu Liquid Glass
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    const glassTargets = document.querySelectorAll(
      '.glass-card, .cta-glass, .nav-glass, .drawer-glass'
    );

    glassTargets.forEach((card) => {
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
})();
