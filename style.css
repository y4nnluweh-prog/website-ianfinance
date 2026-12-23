:root {
  --bg: #eef5f9;
  --ink: #1e2430;
  --white: #ffffff;
  --mint: #b8f2e6;
  --yellow: #ffe66d;
  --sky: #a0e7ff;
  --blue: #5aa9e6;
  --cream: #fff3cc;
  --glass-bg: rgba(255, 255, 255, 0.44);
  --glass-border: rgba(255, 255, 255, 0.82);
  --neo-line: rgba(30, 36, 48, 0.78);
  --radius: 28px;
  --blur: blur(22px) saturate(185%);
  --ease-ios: cubic-bezier(0.22, 1, 0.36, 1);
  --shadow:
    5px 5px 0 rgba(30, 36, 48, 0.16),
    0 18px 40px rgba(30, 44, 72, 0.12),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.92),
    inset 0 -1px 0 rgba(255, 255, 255, 0.35);
  --shadow-sm:
    3px 3px 0 rgba(30, 36, 48, 0.2),
    0 10px 24px rgba(30, 44, 72, 0.1),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.9);
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  color: var(--ink);
  background: var(--bg);
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
  line-height: 1.55;
  overflow-x: hidden;
  min-height: 100vh;
}

h1, h2, h3, .brand, .step-badge, .strip-card strong, .price-free, .shot-fallback strong {
  font-family: "Fredoka", system-ui, sans-serif;
}

code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.88em;
  background: rgba(255, 255, 255, 0.72);
  padding: 2px 6px;
  border-radius: 8px;
  border: 1px solid rgba(30, 36, 48, 0.25);
}

/* Scroll progress bar */
.scroll-track {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  z-index: 40;
  pointer-events: none;
  background: rgba(30, 36, 48, 0.06);
}
.scroll-bar {
  width: 100%;
  height: 100%;
  transform-origin: left center;
  transform: scaleX(0);
  background: linear-gradient(90deg, var(--blue), var(--mint), var(--yellow));
}

/* Latar belakang cair agar Liquid Glass terlihat nyata */
.liquid-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background: linear-gradient(145deg, #f3f9fc 0%, #eaf6f3 48%, #f8f6e8 100%);
}
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(55px);
  opacity: 0.76;
  animation: drift 16s ease-in-out infinite alternate;
}
.blob-1 { width: 380px; height: 380px; background: #9be8d8; top: -80px; left: -60px; }
.blob-2 { width: 340px; height: 340px; background: #91d5ff; top: 18%; right: -80px; animation-delay: -4s; }
.blob-3 { width: 320px; height: 320px; background: #ffe98a; bottom: 8%; left: 10%; animation-delay: -8s; }
.blob-4 { width: 290px; height: 290px; background: #c5e8ff; bottom: -60px; right: 12%; animation-delay: -12s; }

@keyframes drift {
  from { transform: translate(0, 0) scale(1); }
  to { transform: translate(28px, -22px) scale(1.08); }
}

.container { width: min(1080px, 92%); margin: 0 auto; }
.section { padding: 56px 0; }

/* Base Liquid Glass + Specular Glare */
.nav-glass,
.drawer-glass,
.glass-card,
.phone-glass,
.float-glass,
.cta-glass {
  position: relative;
  overflow: hidden;
  background: var(--glass-bg);
  backdrop-filter: var(--blur);
  -webkit-backdrop-filter: var(--blur);
  border: 1.5px solid var(--glass-border);
  box-shadow: var(--shadow);
}
.nav-glass::after,
.drawer-glass::after,
.glass-card::after,
.phone-glass::after,
.cta-glass::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background: radial-gradient(
    260px circle at var(--glare-x, 22%) var(--glare-y, 8%),
    rgba(255, 255, 255, 0.55),
    transparent 65%
  );
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

/* Navbar Pill & Drawer */
.nav-wrap { position: sticky; top: 14px; z-index: 20; padding: 0 14px; }
.nav-glass {
  max-width: 1040px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 16px;
  border-radius: 999px;
  box-shadow: var(--shadow-sm);
  transition: transform 0.35s var(--ease-ios), background 0.3s ease;
}
.nav-glass.is-compact { background: rgba(255, 255, 255, 0.62); }
.brand {
  display: inline-flex; align-items: center; gap: 10px;
  text-decoration: none; color: var(--ink); font-weight: 700; font-size: 1.08rem;
}
.brand-badge {
  width: 34px; height: 34px; display: grid; place-items: center;
  background: rgba(255, 230, 109, 0.88);
  border: 2px solid var(--neo-line);
  border-radius: 12px;
  box-shadow: 2px 2px 0 rgba(30, 36, 48, 0.25);
}
.nav-links { display: flex; gap: 16px; flex-wrap: wrap; }
.nav-links a { text-decoration: none; color: var(--ink); font-weight: 600; font-size: 0.9rem; opacity: 0.88; }
.nav-links a:hover { opacity: 1; text-decoration: underline; }

.drawer-glass {
  max-width: 1040px;
  margin: 10px auto 0;
  padding: 14px 18px;
  border-radius: 24px;
  display: grid;
  gap: 8px;
  box-shadow: var(--shadow-sm);
  animation: drawerIn 0.26s var(--ease-ios) both;
}
.drawer-glass[hidden] { display: none; }
.drawer-glass a {
  text-decoration: none;
  color: var(--ink);
  font-weight: 700;
  padding: 8px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.7);
}
@keyframes drawerIn {
  from { opacity: 0; transform: translateY(-8px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* Buttons & Kawaii Stickers */
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 12px 20px; border-radius: 999px;
  border: 2px solid var(--neo-line);
  text-decoration: none; font-weight: 700; color: var(--ink);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-family: inherit;
  transition: transform 0.22s var(--ease-ios), box-shadow 0.22s var(--ease-ios);
}
.btn:hover { transform: translate(-2px, -2px); box-shadow: 5px 5px 0 rgba(30, 36, 48, 0.26); }
.btn:active { transform: translate(1px, 1px) scale(0.985); box-shadow: 1px 1px 0 rgba(30, 36, 48, 0.25); }
.btn-sm { padding: 8px 15px; font-size: 0.86rem; }
.btn-ink { background: var(--ink); color: var(--white); }
.btn-glass-tint {
  background: linear-gradient(135deg, rgba(160, 231, 255, 0.84), rgba(184, 242, 230, 0.84));
  backdrop-filter: blur(12px);
}
.btn-white { background: rgba(255, 255, 255, 0.78); }

.pill-sticker {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255, 230, 109, 0.8);
  border: 2px solid var(--neo-line);
  box-shadow: 2.5px 2.5px 0 rgba(30, 36, 48, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9);
  font-weight: 700; font-size: 0.84rem;
  transform: rotate(-1.2deg);
}

/* Hero */
.hero {
  display: grid; grid-template-columns: 1.1fr 0.9fr;
  gap: 36px; align-items: center; padding: 62px 0 38px;
}
.hero-copy > * { animation: heroEnter 0.7s var(--ease-ios) both; }
.hero-copy > *:nth-child(2) { animation-delay: 0.06s; }
.hero-copy > *:nth-child(3) { animation-delay: 0.12s; }
.hero-copy > *:nth-child(4) { animation-delay: 0.18s; }
.hero-copy > *:nth-child(5) { animation-delay: 0.24s; }
.hero-copy > *:nth-child(6) { animation-delay: 0.3s; }

@keyframes heroEnter {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}

h1 { font-size: clamp(2.35rem, 5vw, 3.6rem); line-height: 1.08; margin: 16px 0; }
h1 span {
  display: inline-block;
  padding: 0 12px;
  border-radius: 18px;
  background: rgba(184, 242, 230, 0.78);
  border: 2px solid var(--neo-line);
  box-shadow: 3px 3px 0 rgba(30, 36, 48, 0.18);
  transform: rotate(1deg);
}
.lead { font-size: 1.04rem; max-width: 50ch; margin: 0 0 22px; opacity: 0.92; }
.sublead { margin: 8px 0 0; max-width: 60ch; opacity: 0.86; }
.hero-cta { display: flex; gap: 12px; flex-wrap: wrap; }
.hero-cta.center { justify-content: center; }

.mini-chips { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
.mini-chips span {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(14px);
  border: 1.5px solid var(--glass-border);
  box-shadow: 2px 2px 0 rgba(30, 36, 48, 0.12), inset 0 1px 0 #ffffff;
  border-radius: 999px; padding: 5px 13px; font-size: 0.82rem; font-weight: 600;
}

/* Maskot Kawaii Interaktif */
.mascot-bar {
  margin-top: 20px;
  padding: 12px 16px;
  border-radius: 22px;
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: 470px;
}
.mascot-btn {
  flex: 0 0 auto;
  width: 62px;
  height: 62px;
  border-radius: 22px;
  border: 2px solid var(--neo-line);
  background: linear-gradient(145deg, rgba(255, 230, 109, 0.92), rgba(184, 242, 230, 0.9));
  box-shadow: 3px 3px 0 rgba(30, 36, 48, 0.2), inset 0 1.5px 0 rgba(255, 255, 255, 0.9);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 0.24s var(--ease-ios);
}
.mascot-btn:hover { transform: translateY(-2px) rotate(-2deg); }
.mascot-face {
  position: relative;
  width: 42px;
  height: 34px;
}
.mascot-face .eye {
  position: absolute;
  top: 8px;
  width: 6px;
  height: 8px;
  border-radius: 999px;
  background: var(--ink);
  transition: all 0.2s var(--ease-ios);
}
.mascot-face .eye.left { left: 9px; }
.mascot-face .eye.right { right: 9px; }
.mascot-face .cheek {
  position: absolute;
  top: 17px;
  width: 8px;
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 169, 77, 0.72);
}
.mascot-face .cheek.left { left: 3px; }
.mascot-face .cheek.right { right: 3px; }
.mascot-face .mouth {
  position: absolute;
  left: 50%;
  bottom: 4px;
  width: 12px;
  height: 7px;
  transform: translateX(-50%);
  border: 2.2px solid var(--ink);
  border-top: 0;
  border-radius: 0 0 12px 12px;
  transition: all 0.2s var(--ease-ios);
}
.mascot-face.is-wink .eye.right {
  height: 2.5px;
  top: 11px;
  border-radius: 999px;
}
.mascot-face.is-focus .eye {
  height: 5px;
  width: 8px;
  top: 10px;
}
.mascot-face.is-focus .mouth {
  width: 8px;
  height: 8px;
  border: 2.2px solid var(--ink);
  border-radius: 999px;
}
.mascot-face.is-cheer {
  transform: scale(1.08);
}
.mascot-copy { display: grid; gap: 2px; font-size: 0.88rem; }
.mascot-copy span { opacity: 0.8; font-size: 0.82rem; }

/* Phone Mockup + Floating Badges */
.hero-stage { position: relative; display: grid; place-items: center; padding: 24px 0; }
.phone-glass {
  width: min(334px, 100%);
  border-radius: 36px;
  padding: 18px;
  display: grid; gap: 12px;
  border: 2px solid rgba(255, 255, 255, 0.9);
  box-shadow:
    6px 6px 0 rgba(30, 36, 48, 0.14),
    0 24px 48px rgba(24, 38, 68, 0.16),
    inset 0 2px 0 rgba(255, 255, 255, 0.95);
  transform: translate3d(0, var(--phone-y, 0px), 0);
  transition: transform 0.25s var(--ease-ios);
  animation: heroEnter 0.82s var(--ease-ios) 0.12s both;
}
.phone-head { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 0.85rem; }
.phone-head small { margin-left: auto; opacity: 0.65; }
.dot { width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid var(--neo-line); }
.dot.red { background: #ff9b9b; } .dot.yellow { background: var(--yellow); } .dot.green { background: var(--mint); }

.wallet-glass {
  background: linear-gradient(135deg, rgba(184, 242, 230, 0.76), rgba(160, 231, 255, 0.66));
  border: 1.5px solid rgba(255, 255, 255, 0.88);
  border-radius: 22px; padding: 16px;
  box-shadow: inset 0 1.5px 0 rgba(255, 255, 255, 0.9);
}
.wallet-glass strong { display: block; font-size: 1.72rem; font-family: "Fredoka", sans-serif; margin-top: 2px; }

.tx-glass {
  display: flex; justify-content: space-between;
  background: rgba(255, 255, 255, 0.6);
  border: 1.5px solid rgba(255, 255, 255, 0.84);
  border-radius: 16px; padding: 10px 13px; font-size: 0.9rem;
}
.tx-glass.in { background: rgba(255, 243, 204, 0.74); }

.float-glass {
  position: absolute;
  border-radius: 999px;
  padding: 8px 14px;
  font-weight: 700; font-size: 0.82rem;
  background: rgba(255, 255, 255, 0.76);
  border: 1.5px solid #ffffff;
  box-shadow: var(--shadow-sm);
  will-change: transform;
}
.note-top { top: 0; right: 0; animation: floatTop 5.4s ease-in-out infinite; }
.note-bottom { bottom: 0; left: 0; animation: floatBottom 6s ease-in-out infinite; }
@keyframes floatTop {
  0%, 100% { transform: translate3d(0, var(--badge-y, 0px), 0) rotate(2.5deg); }
  50% { transform: translate3d(0, calc(var(--badge-y, 0px) - 7px), 0) rotate(1.2deg); }
}
@keyframes floatBottom {
  0%, 100% { transform: translate3d(0, calc(var(--badge-y, 0px) * -0.7), 0) rotate(-2.5deg); }
  50% { transform: translate3d(0, calc(var(--badge-y, 0px) * -0.7 + 7px), 0) rotate(-1.2deg); }
}

/* Scroll reveal + stagger */
[data-reveal] {
  opacity: 0;
  transform: translateY(20px);
  transition:
    opacity 0.65s var(--ease-ios) var(--reveal-delay, 0ms),
    transform 0.65s var(--ease-ios) var(--reveal-delay, 0ms);
}
[data-reveal].is-visible { opacity: 1; transform: translateY(0); }

/* Grids, Bento & Cards */
.strip-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 14px; }
.strip-card { border-radius: var(--radius); padding: 20px; text-align: center; }
.strip-card strong { display: block; font-size: 2.25rem; line-height: 1; }
.strip-card span { font-weight: 600; font-size: 0.9rem; opacity: 0.88; }

.section-head { margin-bottom: 22px; }
.section-head h2 { font-size: clamp(1.7rem, 3vw, 2.3rem); margin: 12px 0 0; }

/* Galeri Screenshot */
.gallery-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.gallery-card { border-radius: var(--radius); padding: 14px; display: grid; gap: 12px; }
.shot-frame {
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: 20px;
  border: 1.5px solid rgba(30, 36, 48, 0.25);
  overflow: hidden;
  display: grid;
  place-items: center;
}
.shot-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
.shot-fallback {
  padding: 18px;
  text-align: center;
  display: grid;
  gap: 4px;
}
.shot-tag { font-size: 0.78rem; font-weight: 700; opacity: 0.75; }
.shot-fallback strong { font-size: 1.15rem; }
.shot-fallback small { opacity: 0.7; font-size: 0.78rem; }
.gallery-meta { padding: 0 6px 4px; }
.gallery-meta h3 { margin: 0 0 4px; }
.gallery-meta p { margin: 0; font-size: 0.9rem; opacity: 0.88; }

.grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.bento-layout { display: grid; grid-template-columns: 1.2fr 1fr; gap: 18px; }
.bento-wide { grid-row: span 2; display: flex; flex-direction: column; justify-content: space-between; }
.pad-card {
  border-radius: var(--radius);
  padding: 22px;
  transition: transform 0.28s var(--ease-ios), box-shadow 0.28s var(--ease-ios);
}
.pad-card:hover {
  transform: translateY(-4px);
  box-shadow:
    7px 7px 0 rgba(30, 36, 48, 0.18),
    0 22px 44px rgba(30, 44, 72, 0.15),
    inset 0 1.5px 0 rgba(255, 255, 255, 0.95);
}

.step-badge {
  display: inline-grid; place-items: center; min-width: 44px; height: 40px; padding: 0 10px;
  background: rgba(255, 230, 109, 0.84);
  border: 2px solid var(--neo-line); border-radius: 13px;
  font-weight: 700; box-shadow: 2px 2px 0 rgba(30, 36, 48, 0.18);
}

.check-list {
  margin: 12px 0 0;
  padding-left: 18px;
  display: grid;
  gap: 6px;
  font-size: 0.92rem;
  font-weight: 600;
}

.price-free { margin: 6px 0 10px; font-size: 1.55rem; font-weight: 700; }

.chat-preview { display: grid; gap: 10px; margin-top: 18px; }
.bubble {
  padding: 10px 14px; border-radius: 18px; font-size: 0.9rem; font-weight: 600;
  max-width: 86%; border: 1.5px solid rgba(255, 255, 255, 0.86);
}
.bubble.user { background: rgba(255, 255, 255, 0.8); justify-self: end; }
.bubble.bot { background: rgba(184, 242, 230, 0.78); justify-self: start; }

/* FAQ Accordion Motion */
.faq-wrap { display: grid; gap: 12px; }
details.glass-card { border-radius: 20px; padding: 14px 18px; }
summary { font-weight: 700; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
details.glass-card[open] > p { animation: faqReveal 0.28s var(--ease-ios) both; }
@keyframes faqReveal {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* CTA & Contact Form */
.cta-glass {
  border-radius: 34px;
  padding: 40px 24px;
  text-align: center;
  background: linear-gradient(135deg, rgba(255, 230, 109, 0.66), rgba(184, 242, 230, 0.6));
  border: 2px solid rgba(255, 255, 255, 0.9);
}
.cta-glass h2 { margin: 0 0 8px; font-size: clamp(1.8rem, 3.5vw, 2.5rem); }

.contact-form { display: grid; gap: 14px; max-width: 680px; }
.contact-form label { display: grid; gap: 6px; font-weight: 700; font-size: 0.92rem; }
.contact-form input,
.contact-form textarea {
  width: 100%;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1.5px solid var(--neo-line);
  background: rgba(255, 255, 255, 0.76);
  color: var(--ink);
  font-family: inherit;
  font-size: 0.95rem;
}
.form-status { margin: 0; font-weight: 700; font-size: 0.92rem; }

.footer {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;
  padding: 24px 0 42px; font-weight: 600; font-size: 0.9rem;
}
.footer-col { display: grid; gap: 2px; }
.footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
.footer a { color: var(--ink); text-decoration: none; }
.footer a:hover { text-decoration: underline; }

.tint-mint { background: rgba(184, 242, 230, 0.44); }
.tint-yellow { background: rgba(255, 230, 109, 0.48); }
.tint-sky { background: rgba(160, 231, 255, 0.44); }

@media (max-width: 960px) {
  .strip-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 860px) {
  .hero, .strip-grid, .gallery-grid, .grid-3, .bento-layout { grid-template-columns: 1fr; }
  .nav-links { display: none; }
  .note-top { right: 8px; }
  .note-bottom { left: 8px; }
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .blob, .note-top, .note-bottom, .hero-copy > *, .phone-glass, .drawer-glass, details.glass-card[open] > p {
    animation: none !important;
  }
  [data-reveal] { opacity: 1 !important; transform: none !important; transition: none !important; }
  .btn, .pad-card, .mascot-btn, .mascot-face, .nav-glass::after, .drawer-glass::after, .glass-card::after, .phone-glass::after, .cta-glass::after {
    transition: none;
  }
}
