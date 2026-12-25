/**
 * Live Visual Editor & Categorized Form Editor.
 * Keduanya berbagi SATU sumber data (`state.draftConfig`) secara real-time!
 */
import { esc, safeUrl, toast, readDeep, writeDeep } from "./core.js";

export function buildPreviewSrcDoc(cfg) {
  const b = cfg.branding || {};
  const t = cfg.theme || {};
  const h = cfg.hero || {};
  const beh = cfg.behavior || {};
  const features = Array.isArray(cfg.features) ? cfg.features.filter((f) => f.visible !== false) : [];
  const stats = Array.isArray(cfg.stats) ? cfg.stats : [];
  const nav = Array.isArray(cfg.navigation) ? cfg.navigation.filter((n) => n.visible !== false) : [];
  const faq = Array.isArray(cfg.faq) ? cfg.faq : [];
  const testi = Array.isArray(cfg.testimonials) ? cfg.testimonials : [];
  const secVisible = (id) => {
    const s = (cfg.sections || []).find((x) => x.id === id);
    return !s || s.visible !== false;
  };
  const logoImg = safeUrl(b.logoUrl)
    ? `<img src="${esc(safeUrl(b.logoUrl))}" alt="${esc(b.name)}" style="width:32px;height:32px;border-radius:10px;border:2px solid ${esc(t.darkNavy || "#14213D")};object-fit:cover;">`
    : `<div style="width:32px;height:32px;border-radius:10px;border:2px solid ${esc(t.darkNavy || "#14213D")};background:linear-gradient(135deg,${esc(t.mint || "#34D399")},${esc(t.babyBlue || "#7DD3FC")});display:flex;align-items:center;justify-content:center;font-weight:900;font-size:11px;">Rp</div>`;

  return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  :root{
    --mint:${esc(t.mint || "#34D399")};--blue:${esc(t.babyBlue || "#7DD3FC")};
    --yellow:${esc(t.butterYellow || "#FDE68A")};--cream:${esc(t.creamWhite || "#FFFDF7")};
    --lav:${esc(t.softLavender || "#C4B5FD")};--navy:${esc(t.darkNavy || "#14213D")};
    --r:${Number(t.borderRadiusPx || 22)}px;--ow:${Number(t.outlineWidthPx || 2)}px;
    --blur:${Number(t.glassBlurPx || 20)}px;
  }
  *{box-sizing:border-box}
  body{margin:0;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif;color:var(--navy);font-size:${14 * Number(t.fontScale || 1)}px;
    background:radial-gradient(circle at 12% 10%,rgba(125,211,252,.55),transparent 42%),radial-gradient(circle at 90% 15%,rgba(196,181,253,.45),transparent 40%),radial-gradient(circle at 80% 90%,rgba(52,211,153,.42),transparent 42%),var(--cream);}
  .announce{background:linear-gradient(90deg,var(--yellow),var(--mint),var(--blue));border-bottom:var(--ow) solid var(--navy);padding:8px 14px;text-align:center;font-size:12px;font-weight:800;}
  nav{display:flex;align-items:center;justify-content:space-between;padding:12px 18px;background:rgba(255,255,255,.7);backdrop-filter:blur(var(--blur));border-bottom:var(--ow) solid var(--navy);position:sticky;top:0;z-index:10;}
  .brand{display:flex;align-items:center;gap:8px;font-weight:900;font-size:15px;}
  .links{display:flex;gap:12px;font-size:12px;font-weight:700;flex-wrap:wrap;}
  .wrap{max-width:920px;margin:0 auto;padding:24px 16px;}
  [data-edit]{cursor:pointer;transition:outline .15s,transform .15s;}
  [data-edit]:hover{outline:2px dashed var(--navy);outline-offset:4px;border-radius:10px;}
  .badge{display:inline-block;padding:5px 12px;border-radius:99px;background:var(--yellow);border:var(--ow) solid var(--navy);font-size:11px;font-weight:800;margin-bottom:12px;}
  h1{font-size:clamp(24px,4vw,38px);line-height:1.12;margin:0 0 12px;letter-spacing:-.025em;}
  p.lead{font-size:14.5px;line-height:1.55;margin:0 0 18px;opacity:.88;max-width:640px;}
  .ctas{display:flex;gap:10px;flex-wrap:wrap;}
  .btn{padding:11px 18px;border-radius:14px;border:var(--ow) solid var(--navy);font-weight:800;font-size:13px;text-decoration:none;color:var(--navy);box-shadow:0 3px 0 var(--navy);background:var(--mint);}
  .btn.alt{background:#fff;}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin-top:24px;}
  .card{background:rgba(255,255,255,.78);backdrop-filter:blur(var(--blur));border:var(--ow) solid var(--navy);border-radius:var(--r);padding:14px;box-shadow:0 4px 0 rgba(20,33,61,.9);}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:14px;}
  .sec-title{font-size:18px;font-weight:900;margin:28px 0 8px;}
  .tag{display:inline-block;font-size:10px;font-weight:800;padding:2px 8px;border-radius:99px;background:var(--blue);border:1.5px solid var(--navy);margin-bottom:6px;}
  footer{margin-top:34px;padding:18px;text-align:center;font-size:12px;border-top:var(--ow) solid var(--navy);background:rgba(255,255,255,.65);}
</style></head><body>
${beh.announcementEnabled ? `<div class="announce" data-edit="behavior.announcementText">${esc(beh.announcementText)}</div>` : ""}
${beh.maintenanceMode ? `<div style="position:fixed;inset:0;z-index:99;background:rgba(255,253,247,.95);display:flex;align-items:center;justify-content:center;padding:20px;text-align:center;"><div class="card" style="max-width:360px;"><h2>Mode Maintenance Aktif</h2><p>${esc(beh.maintenanceMessage)}</p></div></div>` : ""}
<nav><div class="brand" data-edit="branding.name">${logoImg}<span>${esc(b.name)}</span></div><div class="links">${nav.map((n) => `<span>${esc(n.label)}</span>`).join("")}</div></nav>
<div class="wrap">
  ${secVisible("hero") ? `<section><span class="badge" data-edit="hero.badge">${esc(h.badge)}</span><h1 data-edit="hero.headline">${esc(h.headline)}</h1><p class="lead" data-edit="hero.subheadline">${esc(h.subheadline)}</p><div class="ctas"><span class="btn" data-edit="hero.primaryCtaLabel">${esc(h.primaryCtaLabel)}</span><span class="btn alt" data-edit="hero.secondaryCtaLabel">${esc(h.secondaryCtaLabel)}</span></div></section>` : ""}
  ${secVisible("stats") ? `<div class="stats">${stats.map((s) => `<div class="card" style="text-align:center;"><div style="font-size:24px;font-weight:900;">${esc(s.value)}${esc(s.suffix || "")}</div><div style="font-size:11px;font-weight:700;opacity:.8;">${esc(s.label)}</div></div>`).join("")}</div>` : ""}
  ${secVisible("fitur") ? `<h2 class="sec-title">Fitur Utama</h2><div class="grid">${features.map((f) => `<div class="card"><span class="tag">${esc(f.tag || "Fitur")}</span><div style="font-weight:800;margin-bottom:4px;">${esc(f.title)}</div><div style="font-size:12px;opacity:.85;">${esc(f.desc)}</div></div>`).join("")}</div>` : ""}
  ${secVisible("testimoni") && testi.length ? `<h2 class="sec-title">Kata Pengguna</h2><div class="grid">${testi.map((x) => `<div class="card" style="background:rgba(255,253,247,.9);"><p style="margin:0 0 8px;font-size:12.5px;">“${esc(x.quote)}”</p><strong>${esc(x.name)}</strong> <span style="font-size:11px;opacity:.7;">• ${esc(x.role)}</span></div>`).join("")}</div>` : ""}
  ${secVisible("faq") && faq.length ? `<h2 class="sec-title">FAQ</h2>${faq.map((q) => `<div class="card" style="margin-bottom:8px;"><div style="font-weight:800;font-size:13px;">${esc(q.q)}</div><div style="font-size:12px;margin-top:4px;opacity:.85;">${esc(q.a)}</div></div>`).join("")}` : ""}
</div>
<footer><div data-edit="footer.copyright" style="font-weight:800;">${esc(cfg.footer?.copyright)}</div><div data-edit="footer.note" style="opacity:.75;margin-top:4px;">${esc(cfg.footer?.note)}</div></footer>
<script>
  document.addEventListener("click", function(e){
    var el = e.target.closest("[data-edit]");
    if(el){ e.preventDefault(); parent.postMessage({ type:"IAN_PREVIEW_CLICK", path: el.getAttribute("data-edit") }, "*"); }
  });
</script></body></html>`;
}

export function renderVisualEditor(container, state, ctx) {
  const cfg = state.draftConfig;
  const vp = state.previewViewport || "mobile";
  const selPath = state.selectedEditPath || "hero.headline";
  const selVal = readDeep(cfg, selPath) ?? "";

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Live Visual Editor</h2>
          <p class="card-desc">Klik elemen langsung di preview buat edit cepat. Semua perubahan sinkron otomatis sama Form Editor.</p>
        </div>
        <div class="row">
          <button class="btn btn-sm ${vp === "mobile" ? "btn-mint" : "btn-ghost"}" data-vp="mobile">HP</button>
          <button class="btn btn-sm ${vp === "tablet" ? "btn-mint" : "btn-ghost"}" data-vp="tablet">Tablet</button>
          <button class="btn btn-sm ${vp === "desktop" ? "btn-mint" : "btn-ghost"}" data-vp="desktop">Desktop</button>
          <button class="btn btn-sm btn-blue" id="btn-ve-open-live">Buka Live Web ↗</button>
        </div>
      </div>
    </div>

    <div class="editor-shell mt-12">
      <div class="glass card">
        <div class="card-head">
          <div>
            <h3 class="card-title">Inspektor Cepat</h3>
            <p class="card-desc">Field aktif: <code>${esc(selPath)}</code></p>
          </div>
        </div>
        <div class="field">
          <label>Isi Konten</label>
          <textarea class="textarea" id="ve-quick-input">${esc(selVal)}</textarea>
        </div>
        <div class="field">
          <label>Pilih Cepat Elemen</label>
          <select class="select" id="ve-quick-select">
            ${[
              ["branding.name", "Nama Brand"],
              ["hero.badge", "Badge Hero"],
              ["hero.headline", "Headline Utama"],
              ["hero.subheadline", "Subheadline Hero"],
              ["hero.primaryCtaLabel", "Label Tombol Utama"],
              ["hero.secondaryCtaLabel", "Label Tombol Kedua"],
              ["behavior.announcementText", "Teks Pengumuman"],
              ["footer.copyright", "Copyright Footer"],
              ["footer.note", "Catatan Footer"],
            ].map(([p, lbl]) => `<option value="${p}" ${p === selPath ? "selected" : ""}>${lbl}</option>`).join("")}
          </select>
        </div>
        <div class="row mt-12">
          <button class="btn btn-mint" id="btn-ve-save-draft">Simpan Draft</button>
          <button class="btn btn-lavender" id="btn-ve-goto-form">Edit Lengkap</button>
        </div>

        <hr style="border:0;border-top:1px solid rgba(20,33,61,.12);margin:16px 0;" />
        <h4 class="card-title" style="font-size:13.5px;margin-bottom:8px;">Tampilkan / Sembunyikan Section</h4>
        ${(cfg.sections || []).map((s, idx) => `
          <div class="toggle-row" style="padding:8px 12px;margin-bottom:6px;">
            <span style="font-weight:700;font-size:12.5px;">${esc(s.title)}</span>
            <label class="switch">
              <input type="checkbox" data-sec-vis="${idx}" ${s.visible !== false ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>
        `).join("")}
      </div>

      <div class="preview-stage">
        <iframe id="ve-iframe" class="preview-frame vp-${vp}" title="Preview Live IAN Fintech" sandbox="allow-scripts"></iframe>
        <p class="muted mt-8">Mode preview sinkron real-time dengan <code>siteConfig</code> • Klik teks mana saja untuk mengedit</p>
      </div>
    </div>
  `;

  const iframe = container.querySelector("#ve-iframe");
  iframe.srcdoc = buildPreviewSrcDoc(cfg);

  const refreshFrame = () => {
    iframe.srcdoc = buildPreviewSrcDoc(state.draftConfig);
  };

  container.querySelectorAll("[data-vp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.previewViewport = btn.getAttribute("data-vp");
      renderVisualEditor(container, state, ctx);
    });
  });

  container.querySelector("#btn-ve-open-live").addEventListener("click", () => {
    window.open(cfg.branding?.websiteUrl || "https://y4nnluweh-prog.github.io/website-ianfinance/", "_blank", "noopener");
  });

  container.querySelector("#ve-quick-select").addEventListener("change", (e) => {
    state.selectedEditPath = e.target.value;
    renderVisualEditor(container, state, ctx);
  });

  container.querySelector("#ve-quick-input").addEventListener("input", (e) => {
    writeDeep(state.draftConfig, state.selectedEditPath || "hero.headline", e.target.value);
    ctx.markDirty();
    refreshFrame();
  });

  container.querySelectorAll("[data-sec-vis]").forEach((chk) => {
    chk.addEventListener("change", (e) => {
      const i = Number(e.target.getAttribute("data-sec-vis"));
      if (state.draftConfig.sections[i]) {
        state.draftConfig.sections[i].visible = e.target.checked;
        ctx.markDirty();
        refreshFrame();
      }
    });
  });

  container.querySelector("#btn-ve-save-draft").addEventListener("click", () => ctx.saveDraft());
  container.querySelector("#btn-ve-goto-form").addEventListener("click", () => ctx.navigate("editor"));

  if (!window.__ianPreviewBound) {
    window.__ianPreviewBound = true;
    window.addEventListener("message", (ev) => {
      if (ev.data && ev.data.type === "IAN_PREVIEW_CLICK" && ev.data.path) {
        state.selectedEditPath = ev.data.path;
        if (state.currentTab === "visual") {
          const panel = document.getElementById("main-view");
          if (panel) renderVisualEditor(panel, state, ctx);
          toast(`Dipilih: ${ev.data.path}`, "ok", 1800);
        }
      }
    });
  }
}

export function renderFormEditor(container, state, ctx) {
  const tab = state.editorSubTab || "branding";
  const cfg = state.draftConfig;

  const tabs = [
    ["branding", "Branding & Link"],
    ["theme", "Tema & Desain"],
    ["hero", "Hero & Footer"],
    ["features", "Fitur & Statistik"],
    ["nav", "Navigasi"],
    ["faq", "FAQ & Testimoni"],
    ["seo", "SEO & Perilaku"],
  ];

  const colorField = (label, path, val) => `
    <div class="field">
      <label>${label}</label>
      <div class="color-row">
        <input type="color" data-cfg-color="${path}" value="${esc(/^#[0-9a-f]{6}$/i.test(val) ? val : "#34D399")}" />
        <input class="input" data-cfg="${path}" value="${esc(val || "")}" />
      </div>
    </div>`;

  let bodyHtml = "";
  if (tab === "branding") {
    const b = cfg.branding || {};
    bodyHtml = `
      <div class="grid-2">
        <div class="field"><label>Nama Brand</label><input class="input" data-cfg="branding.name" value="${esc(b.name)}" /></div>
        <div class="field"><label>Nama Pendek</label><input class="input" data-cfg="branding.shortName" value="${esc(b.shortName)}" /></div>
        <div class="field"><label>Tagline</label><input class="input" data-cfg="branding.tagline" value="${esc(b.tagline)}" /></div>
        <div class="field"><label>Handle Owner</label><input class="input" data-cfg="branding.developerHandle" value="${esc(b.developerHandle)}" /></div>
        <div class="field"><label>URL Logo (R2 / HTTPS)</label><input class="input" data-cfg="branding.logoUrl" value="${esc(b.logoUrl)}" placeholder="https://.../media/branding/logo.png" /></div>
        <div class="field"><label>URL Favicon</label><input class="input" data-cfg="branding.faviconUrl" value="${esc(b.faviconUrl)}" placeholder="https://.../media/icons/favicon.png" /></div>
        <div class="field"><label>URL OG Image</label><input class="input" data-cfg="branding.ogImageUrl" value="${esc(b.ogImageUrl)}" /></div>
        <div class="field"><label>Link Live Demo APK</label><input class="input" data-cfg="branding.apkDemoUrl" value="${esc(b.apkDemoUrl)}" /></div>
        <div class="field"><label>Bot Utama</label><input class="input" data-cfg="branding.botHandle" value="${esc(b.botHandle)}" /></div>
        <div class="field"><label>Bot Notifikasi</label><input class="input" data-cfg="branding.notifyBotHandle" value="${esc(b.notifyBotHandle)}" /></div>
      </div>`;
  } else if (tab === "theme") {
    const t = cfg.theme || {};
    bodyHtml = `
      <p class="muted" style="margin-top:0;">Palet utama IAN Fintech (Mint, Baby Blue, Butter Yellow, Cream White, Soft Lavender, Dark Navy — tanpa pink di logo).</p>
      <div class="grid-3">
        ${colorField("Mint", "theme.mint", t.mint)}
        ${colorField("Baby Blue", "theme.babyBlue", t.babyBlue)}
        ${colorField("Butter Yellow", "theme.butterYellow", t.butterYellow)}
        ${colorField("Cream White", "theme.creamWhite", t.creamWhite)}
        ${colorField("Soft Lavender", "theme.softLavender", t.softLavender)}
        ${colorField("Dark Navy Outline", "theme.darkNavy", t.darkNavy)}
      </div>
      <div class="grid-3 mt-12">
        <div class="field"><label>Glass Blur (px)</label><input class="input" type="number" min="0" max="48" data-cfg-num="theme.glassBlurPx" value="${Number(t.glassBlurPx || 22)}" /></div>
        <div class="field"><label>Border Radius (px)</label><input class="input" type="number" min="6" max="36" data-cfg-num="theme.borderRadiusPx" value="${Number(t.borderRadiusPx || 22)}" /></div>
        <div class="field"><label>Tebal Outline (px)</label><input class="input" type="number" min="0" max="5" data-cfg-num="theme.outlineWidthPx" value="${Number(t.outlineWidthPx || 2)}" /></div>
      </div>`;
  } else if (tab === "hero") {
    const h = cfg.hero || {};
    bodyHtml = `
      <div class="grid-2">
        <div class="field"><label>Badge Hero</label><input class="input" data-cfg="hero.badge" value="${esc(h.badge)}" /></div>
        <div class="field"><label>Label CTA Utama</label><input class="input" data-cfg="hero.primaryCtaLabel" value="${esc(h.primaryCtaLabel)}" /></div>
        <div class="field"><label>Link CTA Utama</label><input class="input" data-cfg="hero.primaryCtaUrl" value="${esc(h.primaryCtaUrl)}" /></div>
        <div class="field"><label>Label CTA Kedua</label><input class="input" data-cfg="hero.secondaryCtaLabel" value="${esc(h.secondaryCtaLabel)}" /></div>
      </div>
      <div class="field"><label>Headline Utama</label><input class="input" data-cfg="hero.headline" value="${esc(h.headline)}" /></div>
      <div class="field"><label>Subheadline</label><textarea class="textarea" data-cfg="hero.subheadline">${esc(h.subheadline)}</textarea></div>
      <div class="field"><label>Link CTA Kedua</label><input class="input" data-cfg="hero.secondaryCtaUrl" value="${esc(h.secondaryCtaUrl)}" /></div>
      <div class="grid-2 mt-12">
        <div class="field"><label>Copyright Footer</label><input class="input" data-cfg="footer.copyright" value="${esc(cfg.footer?.copyright)}" /></div>
        <div class="field"><label>Catatan Footer</label><input class="input" data-cfg="footer.note" value="${esc(cfg.footer?.note)}" /></div>
      </div>`;
  } else if (tab === "features") {
    bodyHtml = `
      <div class="between mb-8"><strong>Daftar Fitur (${(cfg.features || []).length})</strong><button class="btn btn-sm btn-mint" id="btn-add-feat">+ Tambah Fitur</button></div>
      <div class="mt-8">
        ${(cfg.features || []).map((f, i) => `
          <div class="item-row">
            <div class="grid-2">
              <div class="field"><label>Judul</label><input class="input" data-arr="features.${i}.title" value="${esc(f.title)}" /></div>
              <div class="field"><label>Tag Singkat</label><input class="input" data-arr="features.${i}.tag" value="${esc(f.tag)}" /></div>
            </div>
            <div class="field"><label>Deskripsi</label><textarea class="textarea" style="min-height:66px;" data-arr="features.${i}.desc">${esc(f.desc)}</textarea></div>
            <div class="between">
              <label class="row" style="font-size:12.5px;font-weight:700;"><input type="checkbox" data-arr-bool="features.${i}.visible" ${f.visible !== false ? "checked" : ""} /> Tampilkan</label>
              <button class="btn btn-sm btn-danger" data-del-arr="features:${i}">Hapus</button>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="between mt-16"><strong>Statistik Counter</strong><button class="btn btn-sm btn-blue" id="btn-add-stat">+ Tambah Stat</button></div>
      <div class="grid-2 mt-8">
        ${(cfg.stats || []).map((s, i) => `
          <div class="item-row">
            <div class="grid-2">
              <div class="field"><label>Nilai</label><input class="input" data-arr="stats.${i}.value" value="${esc(s.value)}" /></div>
              <div class="field"><label>Akhiran (+/%/x)</label><input class="input" data-arr="stats.${i}.suffix" value="${esc(s.suffix || "")}" /></div>
            </div>
            <div class="between">
              <input class="input" style="flex:1;" data-arr="stats.${i}.label" value="${esc(s.label)}" />
              <button class="btn btn-sm btn-danger" data-del-arr="stats:${i}">×</button>
            </div>
          </div>
        `).join("")}
      </div>`;
  } else if (tab === "nav") {
    bodyHtml = `
      <div class="between"><strong>Menu Navigasi Header</strong><button class="btn btn-sm btn-mint" id="btn-add-nav">+ Tambah Menu</button></div>
      <div class="mt-12">
        ${(cfg.navigation || []).map((n, i) => `
          <div class="item-row">
            <div class="grid-3">
              <div class="field"><label>Label</label><input class="input" data-arr="navigation.${i}.label" value="${esc(n.label)}" /></div>
              <div class="field"><label>Target Link</label><input class="input" data-arr="navigation.${i}.href" value="${esc(n.href)}" /></div>
              <div class="field"><label>Badge (opsional)</label><input class="input" data-arr="navigation.${i}.badge" value="${esc(n.badge || "")}" /></div>
            </div>
            <div class="between">
              <label class="row" style="font-size:12.5px;font-weight:700;"><input type="checkbox" data-arr-bool="navigation.${i}.visible" ${n.visible !== false ? "checked" : ""} /> Tampilkan</label>
              <button class="btn btn-sm btn-danger" data-del-arr="navigation:${i}">Hapus</button>
            </div>
          </div>
        `).join("")}
      </div>`;
  } else if (tab === "faq") {
    bodyHtml = `
      <div class="between"><strong>FAQ</strong><button class="btn btn-sm btn-mint" id="btn-add-faq">+ Tambah FAQ</button></div>
      <div class="mt-8">
        ${(cfg.faq || []).map((f, i) => `
          <div class="item-row">
            <div class="field"><label>Pertanyaan</label><input class="input" data-arr="faq.${i}.q" value="${esc(f.q)}" /></div>
            <div class="field"><label>Jawaban</label><textarea class="textarea" style="min-height:66px;" data-arr="faq.${i}.a">${esc(f.a)}</textarea></div>
            <button class="btn btn-sm btn-danger" data-del-arr="faq:${i}">Hapus</button>
          </div>
        `).join("")}
      </div>
      <div class="between mt-16"><strong>Testimoni</strong><button class="btn btn-sm btn-blue" id="btn-add-testi">+ Tambah Testimoni</button></div>
      <div class="mt-8">
        ${(cfg.testimonials || []).map((x, i) => `
          <div class="item-row">
            <div class="grid-2">
              <div class="field"><label>Nama</label><input class="input" data-arr="testimonials.${i}.name" value="${esc(x.name)}" /></div>
              <div class="field"><label>Peran</label><input class="input" data-arr="testimonials.${i}.role" value="${esc(x.role)}" /></div>
            </div>
            <div class="field"><label>Kutipan</label><textarea class="textarea" style="min-height:60px;" data-arr="testimonials.${i}.quote">${esc(x.quote)}</textarea></div>
            <button class="btn btn-sm btn-danger" data-del-arr="testimonials:${i}">Hapus</button>
          </div>
        `).join("")}
      </div>`;
  } else if (tab === "seo") {
    const seo = cfg.seo || {};
    const beh = cfg.behavior || {};
    bodyHtml = `
      <div class="field"><label>Judul SEO (&lt;title&gt;)</label><input class="input" data-cfg="seo.title" value="${esc(seo.title)}" /></div>
      <div class="field"><label>Meta Description</label><textarea class="textarea" data-cfg="seo.description">${esc(seo.description)}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Keywords</label><input class="input" data-cfg="seo.keywords" value="${esc(seo.keywords)}" /></div>
        <div class="field"><label>Robots</label><select class="select" data-cfg="seo.robots"><option value="index, follow" ${seo.robots === "index, follow" ? "selected" : ""}>index, follow</option><option value="noindex, nofollow" ${seo.robots === "noindex, nofollow" ? "selected" : ""}>noindex, nofollow</option></select></div>
      </div>
      <hr style="border:0;border-top:1px solid rgba(20,33,61,.12);margin:16px 0;" />
      <div class="toggle-row"><div><strong>Mode Maintenance</strong><div class="muted">Tutup sementara landing page publik saat perbaikan.</div></div><label class="switch"><input type="checkbox" data-cfg-bool="behavior.maintenanceMode" ${beh.maintenanceMode ? "checked" : ""} /><span class="slider"></span></label></div>
      <div class="field"><label>Pesan Maintenance</label><input class="input" data-cfg="behavior.maintenanceMessage" value="${esc(beh.maintenanceMessage)}" /></div>
      <div class="toggle-row"><div><strong>Banner Pengumuman Atas</strong><div class="muted">Tampilkan bar info di bagian paling atas website.</div></div><label class="switch"><input type="checkbox" data-cfg-bool="behavior.announcementEnabled" ${beh.announcementEnabled ? "checked" : ""} /><span class="slider"></span></label></div>
      <div class="grid-2">
        <div class="field"><label>Teks Pengumuman</label><input class="input" data-cfg="behavior.announcementText" value="${esc(beh.announcementText)}" /></div>
        <div class="field"><label>Link Pengumuman</label><input class="input" data-cfg="behavior.announcementUrl" value="${esc(beh.announcementUrl)}" /></div>
      </div>
      <div class="toggle-row"><div><strong>Tampilkan Form Kotak Saran</strong></div><label class="switch"><input type="checkbox" data-cfg-bool="behavior.enableFeedbackForm" ${beh.enableFeedbackForm !== false ? "checked" : ""} /><span class="slider"></span></label></div>
      <div class="toggle-row"><div><strong>Auto-Commit JSON ke GitHub saat Publish</strong></div><label class="switch"><input type="checkbox" data-cfg-bool="behavior.autoPublishToGithub" ${beh.autoPublishToGithub !== false ? "checked" : ""} /><span class="slider"></span></label></div>
      <div class="toggle-row"><div><strong>Kirim Notif Telegram saat Publish</strong></div><label class="switch"><input type="checkbox" data-cfg-bool="behavior.notifyTelegramOnPublish" ${beh.notifyTelegramOnPublish !== false ? "checked" : ""} /><span class="slider"></span></label></div>`;
  }

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Form Editor Terkategori</h2>
          <p class="card-desc">Satu sumber data dengan Live Visual Editor. Ubah apa aja, lalu Simpan Draft atau Publish.</p>
        </div>
        <div class="row">
          <button class="btn btn-sm btn-ghost" id="btn-fe-preview">Lihat Live Preview</button>
          <button class="btn btn-sm btn-mint" id="btn-fe-save">Simpan Draft</button>
          <button class="btn btn-sm btn-butter" id="btn-fe-publish">Publish Live</button>
        </div>
      </div>
      <div class="tab-strip mt-12">
        ${tabs.map(([id, lbl]) => `<button class="tab-chip ${tab === id ? "active" : ""}" data-subtab="${id}">${lbl}</button>`).join("")}
      </div>
    </div>
    <div class="glass card mt-12">${bodyHtml}</div>
  `;

  container.querySelectorAll("[data-subtab]").forEach((b) =>
    b.addEventListener("click", () => { state.editorSubTab = b.getAttribute("data-subtab"); renderFormEditor(container, state, ctx); })
  );
  container.querySelector("#btn-fe-preview").addEventListener("click", () => ctx.navigate("visual"));
  container.querySelector("#btn-fe-save").addEventListener("click", () => ctx.saveDraft());
  container.querySelector("#btn-fe-publish").addEventListener("click", () => ctx.publishLive());

  container.querySelectorAll("[data-cfg]").forEach((el) => {
    el.addEventListener("input", () => { writeDeep(state.draftConfig, el.getAttribute("data-cfg"), el.value); ctx.markDirty(); });
  });
  container.querySelectorAll("[data-cfg-num]").forEach((el) => {
    el.addEventListener("input", () => { writeDeep(state.draftConfig, el.getAttribute("data-cfg-num"), Number(el.value)); ctx.markDirty(); });
  });
  container.querySelectorAll("[data-cfg-bool]").forEach((el) => {
    el.addEventListener("change", () => { writeDeep(state.draftConfig, el.getAttribute("data-cfg-bool"), el.checked); ctx.markDirty(); });
  });
  container.querySelectorAll("[data-cfg-color]").forEach((el) => {
    el.addEventListener("input", () => {
      const p = el.getAttribute("data-cfg-color");
      writeDeep(state.draftConfig, p, el.value);
      const txt = container.querySelector(`[data-cfg="${p}"]`);
      if (txt) txt.value = el.value;
      ctx.markDirty();
    });
  });

  const bindArr = (selector, isBool = false) => {
    container.querySelectorAll(selector).forEach((el) => {
      el.addEventListener(isBool ? "change" : "input", () => {
        const [arrName, idx, key] = el.getAttribute(isBool ? "data-arr-bool" : "data-arr").split(".");
        if (state.draftConfig[arrName]?.[Number(idx)]) {
          state.draftConfig[arrName][Number(idx)][key] = isBool ? el.checked : el.value;
          ctx.markDirty();
        }
      });
    });
  };
  bindArr("[data-arr]", false);
  bindArr("[data-arr-bool]", true);

  container.querySelectorAll("[data-del-arr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [arrName, idx] = btn.getAttribute("data-del-arr").split(":");
      state.draftConfig[arrName].splice(Number(idx), 1);
      ctx.markDirty();
      renderFormEditor(container, state, ctx);
    });
  });

  const addHook = (id, fn) => { const b = container.querySelector(id); if (b) b.addEventListener("click", () => { fn(); ctx.markDirty(); renderFormEditor(container, state, ctx); }); };
  addHook("#btn-add-feat", () => (cfg.features = cfg.features || []).push({ title: "Fitur Baru", desc: "Tulis penjelasan singkatnya di sini.", tag: "Baru", visible: true }));
  addHook("#btn-add-stat", () => (cfg.stats = cfg.stats || []).push({ label: "Stat Baru", value: "99", suffix: "%" }));
  addHook("#btn-add-nav", () => (cfg.navigation = cfg.navigation || []).push({ label: "Menu Baru", href: "#fitur", badge: "", visible: true }));
  addHook("#btn-add-faq", () => (cfg.faq = cfg.faq || []).push({ q: "Pertanyaan baru?", a: "Jawaban singkat dan jelas di sini." }));
  addHook("#btn-add-testi", () => (cfg.testimonials = cfg.testimonials || []).push({ name: "Pengguna", role: "User IAN Fintech", quote: "Ceritain pengalaman pakainya di sini." }));
}
