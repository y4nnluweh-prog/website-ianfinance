/**
 * Kotak Saran / Visitor Report Inbox & Dual Telegram Bot Controls
 * (@IANFintechNotifyBot + @IANFintechBot).
 */
import { esc, timeAgo, toast, hasRole, downloadFile } from "./core.js";
import { API } from "./api.js";

export function renderInbox(container, state, ctx) {
  const fStatus = state.inboxStatus || "";
  const fCat = state.inboxCat || "";
  const tickets = (state.tickets || []).filter((t) => {
    if (fStatus && t.status !== fStatus) return false;
    if (fCat && t.category !== fCat) return false;
    return true;
  });
  const canDelete = hasRole(state.user, "super_admin");

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Kotak Saran & Laporan Pengunjung</h2>
          <p class="card-desc">Laporan dari website otomatis masuk ke Supabase & diteruskan ke <code>@IANFintechNotifyBot</code>.</p>
        </div>
        <div class="row">
          <button class="btn btn-sm btn-ghost" id="btn-ib-export">Export CSV</button>
          <button class="btn btn-sm btn-mint" id="btn-ib-refresh">Muat Ulang</button>
        </div>
      </div>
      <div class="grid-2 mt-12">
        <select class="select" id="flt-ib-status">
          <option value="">Semua Status</option>
          ${["baru", "diproses", "selesai", "arsip"].map((s) => `<option value="${s}" ${fStatus === s ? "selected" : ""}>${s.toUpperCase()}</option>`).join("")}
        </select>
        <select class="select" id="flt-ib-cat">
          <option value="">Semua Kategori</option>
          ${["Saran Fitur", "Laporan Bug", "Kritik & Masukan", "Tanya Umum"].map((c) => `<option value="${c}" ${fCat === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
      </div>
    </div>

    <div class="mt-12">
      ${tickets.length === 0 ? `<div class="glass card empty-state">Belum ada pesan yang cocok dengan filter ini.</div>` :
        tickets.map((t) => `
          <div class="glass card" style="margin-bottom:10px;">
            <div class="between">
              <div class="row">
                <span class="pill ${t.category === "Laporan Bug" ? "pill-danger" : t.category === "Saran Fitur" ? "pill-mint" : "pill-blue"}">${esc(t.category)}</span>
                <code>${esc(t.ticket_code)}</code>
                <span class="pill ${t.status === "selesai" ? "pill-mint" : t.status === "baru" ? "pill-butter" : ""}">${esc(t.status)}</span>
              </div>
              <span class="muted">${timeAgo(t.created_at)}</span>
            </div>
            <div class="mt-8" style="font-size:13.5px;font-weight:700;">${esc(t.sender_name || "Anonim")} ${t.sender_contact ? `<span class="muted">(${esc(t.sender_contact)})</span>` : ""}</div>
            <p style="margin:6px 0 10px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;">${esc(t.message)}</p>
            <div class="grid-2">
              <div class="field" style="margin-bottom:0;"><label>Status</label>
                <select class="select" data-tk-status="${esc(t.id)}">
                  ${["baru", "diproses", "selesai", "arsip"].map((s) => `<option value="${s}" ${t.status === s ? "selected" : ""}>${s}</option>`).join("")}
                </select>
              </div>
              <div class="field" style="margin-bottom:0;"><label>Catatan Internal Admin</label>
                <input class="input" data-tk-note="${esc(t.id)}" value="${esc(t.admin_notes || "")}" placeholder="Tulis progres atau tindak lanjut..." />
              </div>
            </div>
            <div class="row mt-8">
              <button class="btn btn-sm btn-mint" data-tk-save="${esc(t.id)}">Simpan Update</button>
              ${canDelete ? `<button class="btn btn-sm btn-danger" data-tk-del="${esc(t.id)}">Hapus</button>` : ""}
            </div>
          </div>`).join("")}
    </div>
  `;

  const reload = async () => {
    try {
      const res = await API.tickets();
      state.tickets = res.tickets || [];
      renderInbox(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  };

  container.querySelector("#btn-ib-refresh").addEventListener("click", reload);
  container.querySelector("#flt-ib-status").addEventListener("change", (e) => { state.inboxStatus = e.target.value; renderInbox(container, state, ctx); });
  container.querySelector("#flt-ib-cat").addEventListener("change", (e) => { state.inboxCat = e.target.value; renderInbox(container, state, ctx); });

  container.querySelector("#btn-ib-export").addEventListener("click", () => {
    const header = "kode,kategori,status,nama,kontak,pesan,waktu\n";
    const rows = tickets.map((t) =>
      [t.ticket_code, t.category, t.status, t.sender_name, t.sender_contact, t.message, t.created_at]
        .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")
    ).join("\n");
    downloadFile("kotak-saran-ian-fintech.csv", header + rows, "text/csv;charset=utf-8");
    toast("Export CSV berhasil!", "ok");
  });

  container.querySelectorAll("[data-tk-save]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-tk-save");
      const status = container.querySelector(`[data-tk-status="${id}"]`).value;
      const admin_notes = container.querySelector(`[data-tk-note="${id}"]`).value;
      try {
        await API.updateTicket(id, { status, admin_notes });
        toast("Tiket berhasil di-update!", "ok");
        reload();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });

  container.querySelectorAll("[data-tk-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Hapus tiket ini permanen?")) return;
      try {
        await API.deleteTicket(btn.getAttribute("data-tk-del"));
        toast("Tiket dihapus.", "ok");
        reload();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });
}

export function renderBotsManager(container, state, ctx) {
  const notify = state.botStatus?.notify || null;
  const main = state.botStatus?.main || null;
  const canWebhook = hasRole(state.user, "super_admin");
  const ev = state.draftConfig.bots?.notifyEvents || {};

  container.innerHTML = `
    <div class="glass-neo card">
      <h2 class="card-title">Kontrol Dual Bot Telegram</h2>
      <p class="card-desc">Dipisah biar nggak bentrok webhook: <code>@IANFintechNotifyBot</code> buat notifikasi admin & Kotak Saran, <code>@IANFintechBot</code> buat bot utama transaksi.</p>
    </div>

    <div class="grid-2 mt-12">
      <div class="glass card">
        <div class="between">
          <div>
            <h3 class="card-title">1. @IANFintechNotifyBot</h3>
            <p class="card-desc">Binding: <code>telegram_bot_token</code> + <code>owner_chat_id</code></p>
          </div>
          <span class="pill ${notify?.ok ? "sync-ok" : "sync-warn"}">${notify?.ok ? "Online" : "Belum Dicek"}</span>
        </div>
        ${notify?.ok ? `<div class="item-row mt-12" style="font-size:12.5px;"><strong>@${esc(notify.me?.username)}</strong><div class="muted">Webhook: ${esc(notify.webhook?.url || "(belum dipasang)")}</div><div class="muted">Pending update: ${notify.webhook?.pending_update_count ?? 0}</div></div>` :
          notify?.error ? `<div class="item-row mt-12" style="color:#991b1b;font-size:12.5px;">${esc(notify.error)}</div>` : ""}
        <div class="field mt-12"><label>Pesan Test Ping</label><input class="input" id="inp-tg-msg-notify" value="Tes koneksi dari IAN Fintech Master Control Panel v5 ✅" /></div>
        <div class="row">
          <button class="btn btn-sm btn-blue" data-bot-check="notify">Cek Status</button>
          <button class="btn btn-sm btn-mint" data-bot-test="notify">Kirim Test Ping</button>
          <button class="btn btn-sm btn-butter" id="btn-set-wh" ${!canWebhook ? "disabled" : ""}>Set Webhook</button>
        </div>
      </div>

      <div class="glass card">
        <div class="between">
          <div>
            <h3 class="card-title">2. @IANFintechBot (Opsional)</h3>
            <p class="card-desc">Binding terpisah: <code>telegram_main_bot_token</code></p>
          </div>
          <span class="pill ${main?.ok ? "sync-ok" : "pill-lavender"}">${main?.ok ? "Online" : "Opsional"}</span>
        </div>
        ${main?.ok ? `<div class="item-row mt-12" style="font-size:12.5px;"><strong>@${esc(main.me?.username)}</strong><div class="muted">Webhook: ${esc(main.webhook?.url || "(managed terpisah)")}</div></div>` :
          `<p class="muted mt-12">Kalau @IANFintechBot jalan di Worker lain, biarkan binding <code>telegram_main_bot_token</code> kosong supaya tetap aman dan nggak saling timpa webhook.</p>`}
        <div class="row mt-12">
          <button class="btn btn-sm btn-blue" data-bot-check="main">Cek Status</button>
          <button class="btn btn-sm btn-lavender" data-bot-test="main">Kirim Test Ping</button>
        </div>
      </div>
    </div>

    <div class="glass card mt-12">
      <h3 class="card-title">Aturan Notifikasi Otomatis</h3>
      <div class="mt-8">
        ${[
          ["feedbackTicket", "Kotak Saran / Laporan Bug masuk"],
          ["publishLive", "Website berhasil di-Publish ke Live"],
          ["rollback", "Rollback versi website"],
          ["loginAlert", "Alert login panel admin"],
          ["deployStatus", "Trigger GitHub Actions Deploy"],
        ].map(([k, lbl]) => `
          <div class="toggle-row">
            <span style="font-weight:700;font-size:13px;">${lbl}</span>
            <label class="switch"><input type="checkbox" data-ev-toggle="${k}" ${ev[k] !== false ? "checked" : ""} /><span class="slider"></span></label>
          </div>`).join("")}
      </div>
    </div>
  `;

  container.querySelectorAll("[data-bot-check]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const t = btn.getAttribute("data-bot-check");
      state.botStatus = state.botStatus || {};
      try {
        state.botStatus[t] = await API.botInfo(t);
        toast(`Bot ${t} terhubung!`, "ok");
      } catch (err) {
        state.botStatus[t] = { ok: false, error: err.message };
        toast(err.message, "err");
      }
      renderBotsManager(container, state, ctx);
    });
  });

  container.querySelectorAll("[data-bot-test]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const t = btn.getAttribute("data-bot-test");
      const msg = t === "notify" ? container.querySelector("#inp-tg-msg-notify").value : "Test ping bot utama IAN Fintech";
      try {
        await API.botTest(t, msg);
        toast(`Test ping terkirim ke Telegram Owner!`, "ok");
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });

  container.querySelector("#btn-set-wh").addEventListener("click", async () => {
    try {
      const res = await API.botSetWebhook();
      toast(`Webhook dipasang ke ${res.webhookUrl}`, "ok");
      state.botStatus = state.botStatus || {};
      state.botStatus.notify = await API.botInfo("notify").catch(() => null);
      renderBotsManager(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  });

  container.querySelectorAll("[data-ev-toggle]").forEach((chk) => {
    chk.addEventListener("change", () => {
      state.draftConfig.bots = state.draftConfig.bots || { notifyEvents: {} };
      state.draftConfig.bots.notifyEvents[chk.getAttribute("data-ev-toggle")] = chk.checked;
      ctx.markDirty();
    });
  });
}
