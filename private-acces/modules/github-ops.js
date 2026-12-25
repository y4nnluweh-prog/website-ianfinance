/**
 * GitHub Repo File Manager, Commit Log, Actions Workflow Trigger,
 * Pusat Integrasi 9 Binding Cloudflare, & Team/RBAC/Audit Log.
 */
import { esc, timeAgo, toast, hasRole, RBAC_MATRIX } from "./core.js";
import { API, getApiBase, setApiBase } from "./api.js";

export function renderGithubOps(container, state, ctx) {
  const canWrite = hasRole(state.user, "super_admin");
  const curPath = state.ghPath || "";
  const items = state.ghItems || [];
  const file = state.ghFile || null;
  const runs = state.ghRuns || [];
  const commits = state.ghCommits || [];

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">GitHub Control & Deploy Actions</h2>
          <p class="card-desc">Kelola file repo <code>y4nnluweh-prog/website-ianfinance</code>, commit langsung, & trigger <code>deploy.yml</code>.</p>
        </div>
        <div class="row">
          <button class="btn btn-sm btn-blue" id="btn-gh-load">Muat Repo & Runs</button>
          <button class="btn btn-sm btn-butter" id="btn-gh-deploy" ${!canWrite ? "disabled" : ""}>▶ Trigger Deploy</button>
        </div>
      </div>
    </div>

    <div class="grid-2 mt-12">
      <div class="glass card">
        <div class="between">
          <h3 class="card-title">Browser File ${curPath ? `/ <code>${esc(curPath)}</code>` : "(Root)"}</h3>
          ${curPath ? `<button class="btn btn-sm btn-ghost" id="btn-gh-up">← Atas</button>` : ""}
        </div>
        <div class="mt-8">
          ${items.length === 0 ? `<div class="empty-state">Klik “Muat Repo & Runs” untuk mengambil daftar file dari GitHub API.</div>` :
            items.map((it) => `
              <div class="between item-row" style="padding:9px 12px;margin-bottom:6px;">
                <span style="font-size:13px;font-weight:700;">${it.type === "dir" ? "📁" : "📄"} ${esc(it.name)}</span>
                <button class="btn btn-sm btn-ghost" data-gh-open="${esc(it.path)}" data-gh-type="${esc(it.type)}">${it.type === "dir" ? "Buka" : "Edit"}</button>
              </div>`).join("")}
        </div>
      </div>

      <div class="glass card">
        <h3 class="card-title">Riwayat Workflow GitHub Actions</h3>
        ${runs.length === 0 ? `<div class="empty-state">Belum dimuat.</div>` :
          runs.slice(0, 8).map((r) => `
            <div class="item-row" style="padding:9px 12px;margin-bottom:6px;">
              <div class="between">
                <strong style="font-size:12.5px;">${esc(r.name)} #${r.run_number}</strong>
                <span class="pill ${r.conclusion === "success" ? "sync-ok" : r.conclusion === "failure" ? "sync-err" : "sync-warn"}">${esc(r.conclusion || r.status)}</span>
              </div>
              <div class="muted">${timeAgo(r.created_at)} • ${esc(r.head_branch)}</div>
            </div>`).join("")}
      </div>
    </div>

    ${file ? `
    <div class="glass card mt-12">
      <div class="between">
        <h3 class="card-title">Edit File: <code>${esc(file.path)}</code></h3>
        <button class="btn btn-sm btn-ghost" id="btn-gh-close-file">Tutup</button>
      </div>
      <textarea class="code-box mt-8" id="inp-gh-content" style="min-height:280px;" ${!canWrite ? "readonly" : ""}>${esc(file.content)}</textarea>
      <div class="grid-2 mt-8">
        <input class="input" id="inp-gh-msg" value="Update ${esc(file.path)} dari IAN Fintech Panel" />
        <button class="btn btn-mint" id="btn-gh-commit" ${!canWrite ? "disabled" : ""}>Commit ke Branch main</button>
      </div>
    </div>` : ""}

    <div class="glass card mt-12">
      <h3 class="card-title">Commit Terbaru</h3>
      ${commits.length === 0 ? `<div class="empty-state">Belum dimuat.</div>` :
        commits.slice(0, 8).map((c) => `
          <div class="item-row" style="padding:9px 12px;margin-bottom:6px;">
            <div class="between"><strong style="font-size:12.5px;">${esc(c.commit?.message?.split("\n")[0] || "-")}</strong><code>${esc((c.sha || "").slice(0, 7))}</code></div>
            <div class="muted">${esc(c.commit?.author?.name || "-")} • ${timeAgo(c.commit?.author?.date)}</div>
          </div>`).join("")}
    </div>
  `;

  const loadAll = async (path = state.ghPath || "") => {
    try {
      const [tree, wf, cm] = await Promise.all([
        API.ghTree(path),
        API.ghWorkflows().catch(() => ({ runs: [] })),
        API.ghCommits().catch(() => ({ commits: [] })),
      ]);
      state.ghPath = path;
      state.ghItems = tree.items || [];
      state.ghRuns = wf.runs || [];
      state.ghCommits = cm.commits || [];
      renderGithubOps(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  };

  container.querySelector("#btn-gh-load").addEventListener("click", () => loadAll(curPath));
  const up = container.querySelector("#btn-gh-up");
  if (up) up.addEventListener("click", () => loadAll(curPath.split("/").slice(0, -1).join("/")));

  container.querySelector("#btn-gh-deploy").addEventListener("click", async () => {
    try {
      await API.ghDeploy("Trigger deploy manual dari Master Control Panel");
      toast("Workflow deploy.yml berhasil dipicu!", "ok");
      setTimeout(() => loadAll(curPath), 1500);
    } catch (err) {
      toast(err.message, "err");
    }
  });

  container.querySelectorAll("[data-gh-open]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const p = btn.getAttribute("data-gh-open");
      const tp = btn.getAttribute("data-gh-type");
      if (tp === "dir") return loadAll(p);
      try {
        state.ghFile = await API.ghFile(p);
        renderGithubOps(container, state, ctx);
      } catch (err) {
        toast(err.message, "err");
      }
    });
  });

  const closeF = container.querySelector("#btn-gh-close-file");
  if (closeF) closeF.addEventListener("click", () => { state.ghFile = null; renderGithubOps(container, state, ctx); });

  const commitBtn = container.querySelector("#btn-gh-commit");
  if (commitBtn) {
    commitBtn.addEventListener("click", async () => {
      try {
        const res = await API.ghSaveFile(
          state.ghFile.path,
          container.querySelector("#inp-gh-content").value,
          state.ghFile.sha,
          container.querySelector("#inp-gh-msg").value
        );
        state.ghFile.sha = res.content?.sha || state.ghFile.sha;
        toast(`Berhasil commit (${(res.commit?.sha || "").slice(0, 7)})!`, "ok");
        loadAll(curPath);
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }
}

export function renderIntegrations(container, state, ctx) {
  const rep = state.integrations || null;
  const bindings = rep?.bindings || [
    { key: "admin_secret", type: "secret", required: true, desc: "Kunci bootstrap Owner" },
    { key: "allowed_origins", type: "var", required: true, desc: "Whitelist CORS domain" },
    { key: "github_token", type: "secret", required: false, desc: "GitHub PAT" },
    { key: "owner_chat_id", type: "secret", required: false, desc: "Telegram Chat ID Owner" },
    { key: "supabase_anon_key", type: "secret", required: false, desc: "Supabase anon key" },
    { key: "supabase_service_role_key", type: "secret", required: true, desc: "Supabase service role key" },
    { key: "supabase_url", type: "secret", required: true, desc: "Supabase URL" },
    { key: "telegram_bot_token", type: "secret", required: false, desc: "Token @IANFintechNotifyBot" },
    { key: "media_bucket", type: "r2", required: false, desc: "Cloudflare R2 Bucket" },
  ];

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Pusat Integrasi & Diagnostik Binding</h2>
          <p class="card-desc">Status real semua 9 binding Cloudflare Worker (nilai secret tidak pernah dikirim ke browser).</p>
        </div>
        <button class="btn btn-sm btn-mint" id="btn-int-check">Tes Semua Koneksi</button>
      </div>
      <div class="grid-2 mt-12">
        <div class="field" style="margin-bottom:0;"><label>URL Cloudflare Worker API</label><input class="input" id="inp-api-base" value="${esc(getApiBase())}" /></div>
        <div class="row" style="align-items:end;"><button class="btn btn-blue" id="btn-save-api-base">Simpan Endpoint</button></div>
      </div>
    </div>

    <div class="glass card mt-12">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Binding</th><th>Tipe</th><th>Status</th><th>Fungsi</th></tr></thead>
          <tbody>
            ${bindings.map((b) => `
              <tr>
                <td><code>${esc(b.key)}</code>${b.required ? ` <span class="pill pill-butter">Wajib</span>` : ""}</td>
                <td>${esc(b.type)}</td>
                <td><span class="pill ${b.configured === true ? "sync-ok" : b.configured === false ? "sync-err" : ""}">${b.configured === true ? "Terpasang" : b.configured === false ? "Belum diset" : "Cek dulu"}</span></td>
                <td>${esc(b.desc)}</td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <p class="muted mt-12">Snippet integrasi live untuk <code>index.html</code> website-ianfinance:</p>
      <pre class="code-box">&lt;script src="./public-sync/brand-sync.js" data-api="${esc(getApiBase())}" defer&gt;&lt;/script&gt;</pre>
    </div>
  `;

  container.querySelector("#btn-save-api-base").addEventListener("click", () => {
    setApiBase(container.querySelector("#inp-api-base").value);
    toast("Endpoint Worker disimpan!", "ok");
  });

  container.querySelector("#btn-int-check").addEventListener("click", async () => {
    try {
      state.integrations = await API.integrations();
      toast("Diagnostik binding selesai!", "ok");
      renderIntegrations(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  });
}

export function renderTeamAndAudit(container, state, ctx) {
  const canAccounts = hasRole(state.user, "owner");
  const canSessions = hasRole(state.user, "super_admin");
  const accounts = state.accounts || [];
  const sessions = state.sessions || [];
  const logs = state.auditLogs || [];

  container.innerHTML = `
    <div class="glass-neo card">
      <div class="between">
        <div>
          <h2 class="card-title">Tim Admin, RBAC & Audit Log</h2>
          <p class="card-desc">Akses berjenjang: Owner → Super Admin → Admin → Staff.</p>
        </div>
        <button class="btn btn-sm btn-mint" id="btn-team-refresh">Muat Ulang</button>
      </div>
    </div>

    <div class="glass card mt-12">
      <h3 class="card-title">Matrix Izin Role</h3>
      <div class="table-wrap mt-8">
        <table class="data-table">
          <thead><tr><th>Fitur</th><th>Staff</th><th>Admin</th><th>Super Admin</th><th>Owner</th></tr></thead>
          <tbody>
            ${RBAC_MATRIX.map((r) => `<tr><td>${esc(r.feature)}</td><td>${r.staff ? "✅" : "—"}</td><td>${r.admin ? "✅" : "—"}</td><td>${r.super_admin ? "✅" : "—"}</td><td>${r.owner ? "✅" : "—"}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>

    ${canAccounts ? `
    <div class="glass card mt-12">
      <h3 class="card-title">Tambah Akun Admin Baru</h3>
      <div class="grid-4 mt-8">
        <input class="input" id="acc-user" placeholder="username" />
        <input class="input" id="acc-name" placeholder="Nama tampil" />
        <select class="select" id="acc-role"><option value="staff">staff</option><option value="admin">admin</option><option value="super_admin">super_admin</option><option value="owner">owner</option></select>
        <input class="input" type="password" id="acc-pass" placeholder="Password min 8 karakter" />
      </div>
      <button class="btn btn-mint mt-8" id="btn-acc-create">Buat Akun</button>
      <div class="table-wrap mt-12">
        <table class="data-table">
          <thead><tr><th>Username</th><th>Role</th><th>Status</th><th>Login Terakhir</th></tr></thead>
          <tbody>${accounts.map((a) => `<tr><td><strong>${esc(a.username)}</strong><div class="muted">${esc(a.display_name)}</div></td><td><span class="pill pill-blue">${esc(a.role)}</span></td><td>${a.is_active ? "Aktif" : "Nonaktif"}</td><td>${timeAgo(a.last_login_at)}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">Belum ada akun DB (login awal pakai admin_secret).</td></tr>`}</tbody>
        </table>
      </div>
    </div>` : ""}

    ${canSessions ? `
    <div class="glass card mt-12">
      <h3 class="card-title">Sesi Aktif (${sessions.filter((s) => !s.is_revoked).length})</h3>
      <div class="table-wrap mt-8">
        <table class="data-table">
          <thead><tr><th>User</th><th>IP</th><th>Aktivitas</th><th>Aksi</th></tr></thead>
          <tbody>${sessions.slice(0, 12).map((s) => `<tr><td><strong>${esc(s.subject_username)}</strong> (${esc(s.subject_role)})</td><td><code>${esc(s.ip_address || "-")}</code></td><td>${timeAgo(s.last_seen_at)}</td><td>${s.is_revoked ? `<span class="muted">Dicabut</span>` : `<button class="btn btn-sm btn-danger" data-revoke="${esc(s.id)}">Cabut</button>`}</td></tr>`).join("")}</tbody>
        </table>
      </div>
    </div>` : ""}

    <div class="glass card mt-12">
      <h3 class="card-title">Audit Log Terbaru</h3>
      <div class="table-wrap mt-8">
        <table class="data-table">
          <thead><tr><th>Waktu</th><th>Aktor</th><th>Aksi</th><th>Ringkasan</th></tr></thead>
          <tbody>${logs.slice(0, 25).map((l) => `<tr><td>${timeAgo(l.created_at)}</td><td><strong>${esc(l.actor_username)}</strong><div class="muted">${esc(l.actor_role)}</div></td><td><code>${esc(l.action)}</code></td><td>${esc(l.summary)}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">Belum ada log.</td></tr>`}</tbody>
        </table>
      </div>
    </div>
  `;

  const reload = async () => {
    try {
      const [a, s, l] = await Promise.all([
        canAccounts ? API.accounts().catch(() => ({ accounts: [] })) : { accounts: [] },
        canSessions ? API.sessions().catch(() => ({ sessions: [] })) : { sessions: [] },
        hasRole(state.user, "admin") ? API.auditLogs().catch(() => ({ logs: [] })) : { logs: [] },
      ]);
      state.accounts = a.accounts || [];
      state.sessions = s.sessions || [];
      state.auditLogs = l.logs || [];
      renderTeamAndAudit(container, state, ctx);
    } catch (err) {
      toast(err.message, "err");
    }
  };

  container.querySelector("#btn-team-refresh").addEventListener("click", reload);
  const createBtn = container.querySelector("#btn-acc-create");
  if (createBtn) {
    createBtn.addEventListener("click", async () => {
      try {
        await API.createAccount({
          username: container.querySelector("#acc-user").value.trim(),
          display_name: container.querySelector("#acc-name").value.trim(),
          role: container.querySelector("#acc-role").value,
          password: container.querySelector("#acc-pass").value,
        });
        toast("Akun baru berhasil dibuat!", "ok");
        reload();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }
  container.querySelectorAll("[data-revoke]").forEach((b) =>
    b.addEventListener("click", async () => {
      try {
        await API.revokeSession(b.getAttribute("data-revoke"));
        toast("Sesi dicabut.", "ok");
        reload();
      } catch (err) {
        toast(err.message, "err");
      }
    })
  );
}
