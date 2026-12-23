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

  // Kotak Saran -> Cloudflare Worker Proxy -> @IANFintechNotifyBot (TANPA menyimpan token di frontend)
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
      const topic = String(formData.get('topic') || '').trim();
      const message = String(formData.get('message') || '').trim();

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

      const sentAt = new Date().toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const formattedText =
        `LAPORAN KOTAK SARAN IAN FINTECH\n\n` +
        `Kategori: ${topic}\n` +
        (name ? `Nama: ${name}\n` : '') +
        `\nPesan:\n${message}\n\n` +
        `Sumber:\nWebsite IAN Fintech\n\n` +
        `Waktu:\n${sentAt} WIB`;

      const payload = {
        name: name || null,
        topic,
        message,
        formattedText,
        source: 'Website IAN Fintech',
        sentAt: `${sentAt} WIB`,
      };

      const endpoint = contactForm.dataset.endpoint || '';
      isSubmitting = true;
      if (sendFeedbackBtn) {
        sendFeedbackBtn.disabled = true;
        sendFeedbackBtn.textContent = 'Mengirim...';
      }
      formStatus.className = 'form-status';
      formStatus.textContent = 'Sedang mengirim pesan ke @IANFintechNotifyBot...';

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        if (!navigator.onLine) {
          throw new Error('offline');
        }
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        // Jika Worker mengirim JSON, hormati status kegagalan eksplisit.
        // Format respons Worker belum diasumsikan wajib memiliki satu skema tertentu.
        const responseType = res.headers.get('content-type') || '';
        if (responseType.includes('application/json')) {
          const result = await res.json();
          if (result && (result.ok === false || result.success === false || result.error)) {
            throw new Error('worker-reported-failure');
          }
        }

        formStatus.className = 'form-status is-ok';
        formStatus.textContent = 'Permintaan diterima oleh server kotak saran. Status ini belum menjadi bukti pengiriman Telegram; terima kasih atas masukannya.';
        contactForm.reset();
      } catch (err) {
        formStatus.className = 'form-status is-err';
        if (err && err.message === 'offline') {
          formStatus.textContent = 'Koneksi internet terputus. Cek jaringanmu lalu coba kirim lagi.';
        } else if (err && err.message === 'worker-reported-failure') {
          formStatus.textContent = 'Server menerima permintaan, tetapi melaporkan pengiriman gagal. Silakan coba lagi nanti.';
        } else if (err && err.name === 'AbortError') {
          formStatus.textContent = 'Permintaan terlalu lama. Coba kirim ulang sebentar lagi.';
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
    // Browser tidak mengizinkan halaman induk memastikan konten iframe lintas-domain
    // benar-benar sehat. Event load hanya menandakan navigasi iframe selesai.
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
      // Sembunyikan kartu cadangan setelah event load; ini bukan verifikasi
      // bahwa aplikasi tujuan berhasil login atau seluruh fiturnya siap.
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
      // Ubah URL hanya dengan cache-buster agar iframe mencoba memuat ulang.
      const separator = frameSrc.includes('?') ? '&' : '?';
      liveDemoFrame.src = `${frameSrc}${separator}retry=${frameAttempt}`;
    });

    if (!navigator.onLine) showDemoFallback();
    else startFrameWatch();
  }

})();
