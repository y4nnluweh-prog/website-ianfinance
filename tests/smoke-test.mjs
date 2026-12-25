#!/usr/bin/env node
/**
 * IAN Fintech Master Control Panel — Automated Smoke & Security Test
 * Jalankan: node tests/smoke-test.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.cwd());
const mustExist = [
  'private-acces/admin.html',
  'private-acces/admin-only.html',
  'private-acces/admin-style.css',
  'private-acces/admin-app.js',
  'private-acces/admin-script.js',
  'private-acces/config.example.js',
  'public-sync/site-config.default.json',
  'public-sync/site-sync.js',
  'worker/admin-api-worker.js',
  'worker/wrangler.toml',
  'supabase/002_v5_master_control_schema.sql',
  '.github/workflows/deploy.yml',
  'assets/icons/logo-ian-fintech.svg',
  'assets/icons/favicon.svg',
  'assets/icons/mascot-notebook.svg',
  'README.md'
];

let failed = 0;
function ok(msg) { console.log('✅', msg); }
function fail(msg) { console.error('❌', msg); failed++; }

for (const rel of mustExist) {
  if (fs.existsSync(path.join(root, rel))) ok(`Ada file: ${rel}`);
  else fail(`Hilang file: ${rel}`);
}

// 1. Validate JSON single source of truth
try {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, 'public-sync/site-config.default.json'), 'utf8'));
  if (cfg.brand && cfg.theme && cfg.sections && cfg.hero && cfg.feedbackForm) ok('site-config.default.json valid & lengkap');
  else fail('site-config.default.json ada section wajib yang kurang');
} catch (err) {
  fail(`JSON parse error: ${err.message}`);
}

// 2. Validate exact Cloudflare binding names exist in wrangler.toml & worker
const requiredBindings = [
  'admin_secret',
  'allowed_origins',
  'github_token',
  'owner_chat_id',
  'supabase_anon_key',
  'supabase_service_role_key',
  'supabase_url',
  'telegram_bot_token',
  'media_bucket'
];
const wrangler = fs.readFileSync(path.join(root, 'worker/wrangler.toml'), 'utf8');
const worker = fs.readFileSync(path.join(root, 'worker/admin-api-worker.js'), 'utf8');
for (const b of requiredBindings) {
  if (wrangler.includes(b) && worker.includes(b)) ok(`Binding tetap terjaga: ${b}`);
  else fail(`Binding hilang: ${b}`);
}

// 3. Scan for accidental leaked secrets
const patterns = [
  { name: 'Telegram Bot Token', re: /\b\d{8,11}:[A-Za-z0-9_-]{35}\b/ },
  { name: 'GitHub Classic PAT', re: /\bghp_[A-Za-z0-9]{36}\b/ },
  { name: 'GitHub Fine-grained PAT', re: /\bgithub_pat_[A-Za-z0-9_]{22,}\b/ },
  { name: 'Google API Key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Supabase JWT', re: /\beyJhbGciOi[A-Za-z0-9_-]{20,}\b/ }
];

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

for (const file of walk(root)) {
  const content = fs.readFileSync(file, 'utf8');
  for (const p of patterns) {
    if (p.re.test(content)) fail(`Terdeteksi ${p.name} di ${path.relative(root, file)}!`);
  }
}
ok('Scan keamanan secret selesai (tidak ada token bocor di paket)');

// 4. DOM ID cross-check
const html = fs.readFileSync(path.join(root, 'private-acces/admin.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'private-acces/admin-app.js'), 'utf8');
const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
const dynIds = new Set([...app.matchAll(/id="([a-zA-Z0-9_-]+)"/g)].map((m) => m[1]));
const refs = [...new Set([...app.matchAll(/\$\('#([a-zA-Z0-9_-]+)'\)/g)].map((m) => m[1]))];
const missing = refs.filter((id) => !htmlIds.has(id) && !dynIds.has(id));
if (missing.length === 0) ok(`Semua ${refs.length} DOM ID di admin-app.js cocok dengan admin.html`);
else fail(`DOM ID tidak ketemu: ${missing.join(', ')}`);

if (failed > 0) {
  console.error(`\nTotal gagal: ${failed}`);
  process.exit(1);
}
console.log('\n🎉 Semua smoke test lulus!');
