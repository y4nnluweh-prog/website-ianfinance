(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // Galeri Layar Carousel 1 Kolom + Efek Motion saat Geser
  const carousel = document.getElementById('galleryCarousel');
  const slides = carousel ? Array.from(carousel.querySelectorAll('.gallery-card')) : [];
  const dots = Array.from(document.querySelectorAll('#galleryDots .dot-pill'));
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  let activeSlide = 0;

  const setActiveSlide = (idx) => {
    activeSlide = Math.max(0, Math.min(slides.length - 1, idx));
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === activeSlide));
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === activeSlide));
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


  // Motion draggable ala video referensi: khusus Mobile Drawer & Carousel Pagination Dots
  const attachLiquidDrag = (container, onIndexChange) => {
    if (!container) return;
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let offsetX = 0;
    let offsetY = 0;

    container.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      moved = false;
      startX = e.clientX - offsetX;
      startY = e.clientY - offsetY;
      container.classList.add('is-dragging');
      container.setPointerCapture(e.pointerId);
      container.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) scale(1.04)`;
      if (typeof onIndexChange === 'function') onIndexChange(e.clientX);
    });

    container.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.hypot(dx - offsetX, dy - offsetY) > 4) moved = true;
      offsetX = dx;
      offsetY = dy;
      const tilt = Math.max(-6, Math.min(6, dx * 0.03));
      container.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) scale(1.05) rotate(${tilt.toFixed(1)}deg)`;
      if (typeof onIndexChange === 'function') onIndexChange(e.clientX);
    });

    const releaseDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      container.classList.remove('is-dragging');
      try {
        container.releasePointerCapture(e.pointerId);
      } catch {}
      offsetX = 0;
      offsetY = 0;
      container.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
    };

    container.addEventListener('pointerup', releaseDrag);
    container.addEventListener('pointercancel', releaseDrag);
    container.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        moved = false;
      }
    }, true);
  };

  const dotsWrap = document.getElementById('galleryDots');
  attachLiquidDrag(mobileDrawer, null);
  attachLiquidDrag(dotsWrap, (clientX) => {
    if (!dotsWrap || !dots.length) return;
    const rect = dotsWrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (clientX - rect.left) / Math.max(1, rect.width)));
    const idx = Math.floor(ratio * dots.length);
    setActiveSlide(idx);
  });

  // Lightbox pratinjau galeri (clone mockup otomatis ke dalam modal Liquid Glass)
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
    happy: { cls: '', label: 'Siap nyatet struk hari ini' },
    wink: { cls: 'is-wink', label: 'Cek demo IAN Fintech dulu' },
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
      if (catSampleBot) catSampleBot.textContent = `Oke, masuk! ${cat} • ${amount} ✅`;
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

  // Kotak Saran Otomatis: kirim laporan langsung via Bot Telegram (@IANFintechNotifyBot)
  const NOTIFY_BOT_TOKEN = '9032997641:AAHO5vJh9ylkMeViNnKwqQf2bu9pBpB7fSI';
  const NOTIFY_CHAT_ID = '7334836777';
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const sendFeedbackBtn = document.getElementById('sendFeedbackBtn');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get('name') || '').trim();
      const topic = String(formData.get('topic') || 'Tanya Umum').trim();
      const message = String(formData.get('message') || '').trim();

      if (!name || !message) {
        formStatus.className = 'form-status is-err';
        formStatus.textContent = 'Isi nama dan pesan dulu ya.';
        return;
      }

      const textReport = [
        '📬 Laporan Kotak Saran — IAN Fintech',
        `Kategori: ${topic}`,
        `Nama: ${name}`,
        `Waktu: ${new Date().toLocaleString('id-ID')}`,
        '',
        message,
      ].join('\n');

      const payload = {
        name,
        topic,
        message,
        bot: '@IANFintechNotifyBot',
        source: 'website-ianfintech',
        sentAt: new Date().toISOString(),
      };

      if (sendFeedbackBtn) {
        sendFeedbackBtn.disabled = true;
        sendFeedbackBtn.textContent = 'Mengirim...';
      }
      formStatus.className = 'form-status';
      formStatus.textContent = 'Lagi mengirim laporan ke @IANFintechNotifyBot...';

      let delivered = false;
      try {
        const res = await fetch(`https://api.telegram.org/bot${NOTIFY_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: NOTIFY_CHAT_ID,
            text: textReport,
          }),
        });
        if (res.ok) delivered = true;
      } catch {
        delivered = false;
      }

      if (!delivered) {
        try {
          const saved = JSON.parse(localStorage.getItem('ian_notify_feedback_queue') || '[]');
          saved.push(payload);
          localStorage.setItem('ian_notify_feedback_queue', JSON.stringify(saved));
        } catch {}
      }

      formStatus.className = 'form-status is-ok';
      formStatus.textContent = delivered
        ? `Laporan (${topic}) dari ${name} sudah terkirim otomatis ke @IANFintechNotifyBot.`
        : `Laporan (${topic}) dari ${name} sudah tersimpan di antrean lokal untuk dikirim ulang.`;
      contactForm.reset();

      if (sendFeedbackBtn) {
        sendFeedbackBtn.disabled = false;
        sendFeedbackBtn.textContent = 'Kirim Saran';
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
})();
