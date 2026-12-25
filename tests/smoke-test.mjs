// Jalankan di lokal dengan Node.js 18+: `node tests/smoke-test.mjs`
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const requiredFiles = [
  "private-acces/admin.html",
  "private-acces/admin-only.html",
  "private-acces/admin-style.css",
  "private-acces/admin-app.js",
  "private-acces/admin-script.js",
  "private-acces/modules/core.js",
  "private-acces/modules/api.js",
  "private-acces/modules/editors.js",
  "private-acces/modules/sync-media.js",
  "private-acces/modules/bots-inbox.js",
  "private-acces/modules/github-ops.js",
  "private-acces/modules/anti-slop.js",
  "public-sync/brand-sync.js",
  "public-sync/site-config.example.json",
  "public-sync/feedback-widget-patch.js",
  "backend/worker/worker.js",
  "backend/wrangler.toml",
  "backend/.dev.vars.example",
  "backend/migrations/001_initial_schema.sql",
  "backend/migrations/002_v5_master_control_schema.sql",
  ".github/workflows/deploy.yml",
];

for (const f of requiredFiles) {
  assert.ok(fs.existsSync(path.join(root, f)), `File hilang: ${f}`);
}

const cfg = JSON.parse(fs.readFileSync(path.join(root, "public-sync/site-config.example.json"), "utf8"));
assert.equal(cfg.branding.name, "IAN Fintech");
assert.ok(Array.isArray(cfg.features) && cfg.features.length > 0);

// Pastikan tidak ada token Telegram bocor di seluruh codebase
const scan = (dir) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) scan(p);
    else if (/\.(js|mjs|html|css|json|toml|sql|md|yml)$/.test(ent.name)) {
      const txt = fs.readFileSync(p, "utf8");
      assert.ok(!/\b\d{8,11}:AA[A-Za-z0-9_-]{30,}\b/.test(txt), `Potensi token Telegram terdeteksi di ${p}`);
      assert.ok(!/\bghp_[A-Za-z0-9]{30,}\b/.test(txt), `Potensi GitHub PAT terdeteksi di ${p}`);
    }
  }
};
scan(root);
console.log(`✅ Smoke test lulus! (${requiredFiles.length} file lengkap, JSON valid, 0 secret bocor.)`);
