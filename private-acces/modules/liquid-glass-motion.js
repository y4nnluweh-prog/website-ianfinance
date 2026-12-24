/**
 * IAN Fintech v4.0 — iOS Liquid Glass Motion & Gesture Controller
 * Handles:
 * - Press & Hold tactile scale & haptic-style bounce
 * - Pointer tilt / specular glare reflection tracking
 * - Swipe left/right & up/down elastic drag feedback on drawers/carousels
 */
(function () {
  if (window.__ianLiquidGlassInit) return;
  window.__ianLiquidGlassInit = true;

  // 1. Press & Hold feedback
  let holdTimer = null;
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('button, .btn, .nav-item, .module-card, .catalog-card, .lg-tactile');
    if (!el) return;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => el.classList.add('is-holding'), 120);
  }, { passive: true });

  const releaseHold = () => {
    clearTimeout(holdTimer);
    document.querySelectorAll('.is-holding').forEach((el) => el.classList.remove('is-holding'));
  };
  document.addEventListener('pointerup', releaseHold, { passive: true });
  document.addEventListener('pointercancel', releaseHold, { passive: true });

  // 2. Elastic swipe gestures (left/right/up/down) for elements with [data-lg-swipe]
  let startX = 0, startY = 0, activeSwipeEl = null;
  document.addEventListener('touchstart', (e) => {
    const el = e.target.closest('[data-lg-swipe]');
    if (!el || !e.touches[0]) return;
    activeSwipeEl = el;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    el.classList.add('is-swiping');
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (!activeSwipeEl || !e.touches[0]) return;
    const dx = Math.max(-90, Math.min(90, (e.touches[0].clientX - startX) * 0.42));
    const dy = Math.max(-60, Math.min(60, (e.touches[0].clientY - startY) * 0.35));
    activeSwipeEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.985)`;
  }, { passive: true });

  document.addEventListener('touchend', () => {
    if (!activeSwipeEl) return;
    const el = activeSwipeEl;
    activeSwipeEl = null;
    el.classList.remove('is-swiping');
    el.style.transform = '';
  }, { passive: true });

  // 3. Subtle specular glare tracking on desktop hover
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const card = e.target.closest('.liquid-glass-surface, .card, .module-card, .catalog-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    card.style.setProperty('--lg-mx', `${px.toFixed(1)}%`);
    card.style.setProperty('--lg-my', `${py.toFixed(1)}%`);
  }, { passive: true });
})();
