/**
 * Sync, Draft/Live Diff, Versioning/Rollback, JSON Backup,
 * dan Cloudflare R2 `media_bucket` Uploader & Library.
 */
import { esc, flattenDiff, formatBytes, timeAgo, toast, downloadFile, hasRole, safeUrl } from "./core.js";
import { API } from "./api.js";
import { runAntiSlopAudit } from "./anti-slop.js";

export function renderSyncCenter(container, state, ctx) {
  const diffs = flattenDiff(state.publishedConfig || {}, state.draftConfig || {});
  const audit = runAntiSlopAudit(state.draftConfig);
  const canPublish = hasRole(state.user, "admin");
  const canRollback = hasRole(state.user, "super_admin");

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Auto Sync, Publish & Riwayat Versi</h2>
          <p class="card-desc">Bandingin perubahan Draft vs Live, cek kualitas anti-slop, lalu publish atau rollback 1 klik.</p>
        </div>
        <div class="row">
          <button class="btn btn-sm btn-ghost" id="btn-sync-export">Export JSON</button>
          <label class="btn btn-sm btn-lavender" style="cursor:pointer;">Import JSON<input type="file" id="inp-sync-import" accept=".json,application/json" hidden /></label>
          <button class="btn btn-sm btn-mint" id="btn-sync-save">Simpan Draft</button>
          <button class="btn btn-sm btn-butter" id="btn-sync-publish" ${!canPublish ? "disabled" : ""}>🚀 Publish v${(state.liveVersion || 0) + 1}</button>
        </div>
      </div>
      <div class="row mt-12">
        <span class="pill ${diffs.length ? "sync-warn" : "sync-ok"}">${diffs.length ? `${diffs.length} perubahan belum live` : "Draft & Live sama"}</span>
        <span class="pill pill-blue">Versi Live: v${state.liveVersion || 0}</span>
        <span class="pill ${audit.some((a) => a.level === "error") ? "pill-danger" : "pill-mint"}">Cek Kualitas: ${audit.length} catatan</span>
      </div>
    </div>

    <div class="grid-2 mt-12">
      <div class="glass card">
        <div class="card-head">
          <h3 class="card-title">Perubahan Draft vs Live (${diffs.length})</h3>
        </div>
        ${diffs.length === 0 ? `<div class="empty-state">Semua perubahan sudah sinkron dengan versi live.</div>` : `
          <div class="code-box">${diffs.map((d) => {
            const cls = d.type === "add" ? "diff-add" : d.type === "del" ? "diff-del" : "diff-mod";
            const sym = d.type === "add" ? "+" : d.type === "del" ? "-" : "~";
            return `<div class="${cls}">${sym} <strong>${esc(d.path)}</strong>\n   live : ${esc(JSON.stringify(d.before))}\n   draft: ${esc(JSON.stringify(d.after))}</div>`;
          }).join("\n")}</div>`}
        <div class="field mt-12">
          <label>Catatan Perubahan Publish</label>
          <input class="input" id="inp-pub-summary" placeholder="Contoh: Ganti headline hero & update warna mint" />
        </div>
      </div>

      <div class="glass card">
        <div class="card-head">
          <h3 class="card-title">Cek Kualitas & Pre-Publish Gate</h3>
        </div>
        ${audit.length === 0 ? `<div class="empty-state" style="color:#047857;">✅ Bersih! Nggak ada placeholder, link aneh, atau warna pink yang lolos.</div>` :
          audit.map((a) => `<div class="item-row" style="margin-bottom:8px;"><span class="pill ${a.level === "error" ? "pill-danger" : "pill-butter"}">${esc(a.area)}</span><div style="font-size:12.5px;margin-top:6px;">${esc(a.msg)}</div></div>`).join("")}
      </div>
    </div>

    <div class="glass card mt-12">
      <div class="between">
        <div>
          <h3 class="card-title">Riwayat Versi & Rollback</h3>
          <p class="card-desc">Tersimpan di tabel <code>ian_fintech.website_versions</code> (Supabase).</p>
        </div>
        <button class="btn btn-sm btn-ghost" id="btn-reload-versions">Muat Ulang</button>
      </div>
      <div class="table-wrap mt-12">
        ${!state.versions?.length ? `<div class="empty-state">Belum ada riwayat versi dari server. Pastikan Supabase sudah terhubung dan klik Publish minimal 1x.</div>` : `
        <table class="data-table">
          <thead><tr><th>Versi</th><th>Label / Ringkasan</th><th>Sumber</th><th>Waktu</th><th>Aksi</th></tr></thead>
          <tbody>
            ${state.versions.map((v) => `
              <tr>
                <td><strong>v${v.version_number}</strong> ${v.is_active ? `<span class="pill pill-mint">Aktif</span>` : ""}</td>
                <td><strong>${esc(v.label)}</strong><div class="muted">${esc(v.change_summary || "-")}</div></td>
                <td><code>${esc(v.source)}</code>${v.github_commit_sha ? `<div class="muted">${esc(v.github_commit_sha.slice(0, 7))}</div>` : ""}</td>
                <td>${timeAgo(v.created_at)}<div class="muted">oleh ${esc(v.created_by || "-")}</div></td>
                <td><button class="btn btn-sm btn-lavender" data-rollback="${esc(v.id)}" ${!canRollback || v.is_active ? "disabled" : ""}>Rollback</button></td>
              </tr>`).join("")}
          </tbody>
        </table>`}
      </div>
    </div>
  `;

  container.querySelector("#btn-sync-export").addEventListener("click", () => {
    downloadFile(`ian-fintech-site-config-v${state.liveVersion || 1}.json`, JSON.stringify(state.draftConfig, null, 2));
    toast("File JSON config berhasil di-download!", "ok");
  });

  container.querySelector("#inp-sync-import").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== "object" || !parsed.branding) throw new Error("Format JSON tidak sesuai schema IAN Fintech.");
      state.draftConfig = parsed;
      ctx.markDirty();
      toast("JSON berhasil di-import ke Draft Lokal! Cek diff lalu Simpan Draft.", "ok");
      renderSyncCenter(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  });

  container.querySelector("#btn-sync-save").addEventListener("click", () => ctx.saveDraft());
  container.querySelector("#btn-sync-publish").addEventListener("click", () => {
    const sum = container.querySelector("#inp-pub-summary").value.trim();
    ctx.publishLive(sum);
  });

  container.querySelector("#btn-reload-versions").addEventListener("click", async () => {
    try {
      const res = await API.versions();
      state.versions = res.versions || [];
      toast("Riwayat versi diperbarui.", "ok");
      renderSyncCenter(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  });

  container.querySelectorAll("[data-rollback]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Yakin mau rollback website live ke versi ini?")) return;
      try {
        const res = await API.rollback(btn.getAttribute("data-rollback"));
        state.draftConfig = res.config;
        state.publishedConfig = JSON.parse(JSON.stringify(res.config));
        state.liveVersion = res.version;
        ctx.clearDirty();
        toast(`Berhasil rollback! Live sekarang v${res.version}.`, "ok");
        const vr = await API.versions().catch(() => ({ versions: [] }));
        state.versions = vr.versions || [];
        renderSyncCenter(container, state, ctx);
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });
}

export function renderMediaLibrary(container, state, ctx) {
  const folderFilter = state.mediaFolder || "";
  const items = state.mediaItems || [];
  const canEdit = hasRole(state.user, "admin");

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Media Library (Cloudflare R2)</h2>
          <p class="card-desc">Upload logo, ikon 192/512, banner, dan galeri langsung ke binding <code>media_bucket</code>.</p>
        </div>
        <button class="btn btn-sm btn-ghost" id="btn-media-refresh">Muat Ulang</button>
      </div>
      <div class="grid-3 mt-12">
        <div class="field"><label>Folder Tujuan</label>
          <select class="select" id="inp-media-folder">
            <option value="branding">branding (logo & maskot)</option>
            <option value="icons">icons (192x192 / 512x512)</option>
            <option value="banners">banners (hero & OG)</option>
            <option value="gallery">gallery (screenshot app)</option>
            <option value="misc">misc</option>
          </select>
        </div>
        <div class="field"><label>Alt Text (opsional)</label><input class="input" id="inp-media-alt" placeholder="Logo notebook kawaii IAN Fintech" /></div>
        <div class="field"><label>Pilih File (PNG/JPG/WebP/GIF/ICO ≤ 10MB)</label>
          <input class="input" type="file" id="inp-media-file" accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,.json,.woff2" ${!canEdit ? "disabled" : ""} />
        </div>
      </div>
      <button class="btn btn-mint" id="btn-media-upload" ${!canEdit ? "disabled" : ""}>Upload ke R2 media_bucket</button>
    </div>

    <div class="glass card mt-12">
      <div class="tab-strip">
        ${[["", "Semua"], ["branding", "Branding"], ["icons", "Icons"], ["banners", "Banners"], ["gallery", "Gallery"], ["misc", "Misc"]].map(([k, l]) =>
          `<button class="tab-chip ${folderFilter === k ? "active" : ""}" data-mf="${k}">${l}</button>`
        ).join("")}
      </div>
      ${items.length === 0 ? `<div class="empty-state">Belum ada file media. Pastikan R2 <code>media_bucket</code> terhubung lalu upload file pertamamu.</div>` : `
      <div class="media-grid">
        ${items.map((m) => `
          <div class="media-card">
            <div class="media-thumb">${String(m.mime_type || "").startsWith("image/") || /\.(png|jpe?g|webp|gif|ico)$/i.test(m.file_name || "") ? `<img src="${esc(safeUrl(m.public_url))}" alt="${esc(m.alt_text || m.file_name)}" loading="lazy" />` : `<span>📄</span>`}</div>
            <div class="media-meta">
              <div class="media-name" title="${esc(m.file_name)}">${esc(m.file_name)}</div>
              <div class="muted">${esc(m.folder)} • ${formatBytes(m.size_bytes)}</div>
              <div class="row" style="gap:4px;">
                <button class="btn btn-sm btn-ghost" style="flex:1;padding:0 6px;" data-copy-url="${esc(m.public_url)}">Salin</button>
                <button class="btn btn-sm btn-mint" style="flex:1;padding:0 6px;" data-set-logo="${esc(m.public_url)}">Logo</button>
                ${canEdit ? `<button class="btn btn-sm btn-danger" style="padding:0 8px;" data-del-media="${esc(m.id || m.object_key)}">×</button>` : ""}
              </div>
            </div>
          </div>`).join("")}
      </div>`}
    </div>
  `;

  const reload = async (folder = state.mediaFolder || "") => {
    try {
      const res = await API.mediaList(folder);
      state.mediaItems = res.media || [];
      renderMediaLibrary(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  };

  container.querySelector("#btn-media-refresh").addEventListener("click", () => reload());
  container.querySelectorAll("[data-mf]").forEach((b) =>
    b.addEventListener("click", () => { state.mediaFolder = b.getAttribute("data-mf"); reload(state.mediaFolder); })
  );

  container.querySelector("#btn-media-upload").addEventListener("click", async () => {
    const file = container.querySelector("#inp-media-file").files?.[0];
    if (!file) return toast("Pilih file dulu ya.", "warn");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", container.querySelector("#inp-media-folder").value);
    fd.append("alt_text", container.querySelector("#inp-media-alt").value.trim());
    try {
      toast("Lagi upload ke R2...", "warn", 2000);
      await API.mediaUpload(fd);
      toast("Mantap! File berhasil masuk ke R2 media_bucket.", "ok");
      reload();
    } catch (err) {
      toast(err.message, "err");
    }
  });

  container.querySelectorAll("[data-copy-url]").forEach((b) =>
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(b.getAttribute("data-copy-url")); toast("URL publik disalin!", "ok"); }
      catch { toast("Gagal menyalin otomatis, salin manual dari preview.", "warn"); }
    })
  );

  container.querySelectorAll("[data-set-logo]").forEach((b) =>
    b.addEventListener("click", () => {
      state.draftConfig.branding.logoUrl = b.getAttribute("data-set-logo");
      ctx.markDirty();
      toast("Logo brand diperbarui di Draft! Klik Simpan/Publish di Sync Center.", "ok");
    })
  );

  container.querySelectorAll("[data-del-media]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirm("Hapus file ini dari R2 dan database?")) return;
      try {
        await API.mediaDelete(b.getAttribute("data-del-media"));
        toast("File dihapus.", "ok");
        reload();
      } catch (err) {
        toast(err.message, "err");
      }
    })
  );
}
