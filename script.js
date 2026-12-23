(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  // Tutup link anchor di mobile kalau nanti ditambah drawer/menu
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const targetEl = document.querySelector(id);
      if (!targetEl) return;

      event.preventDefault();
      targetEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  // Efek pantulan cahaya lembut (specular glare) di kartu Liquid Glass
  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    const glassTargets = document.querySelectorAll(
      '.glass-card, .phone-glass, .cta-glass, .nav-glass'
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
