/**
 * IAN Fintech Admin Control Panel — Enterprise Feature Catalog (124 Modules)
 * Di-mount secara non-destruktif tanpa mengubah kontrak endpoint & file asli v3.4.
 */
export const CATALOG_GROUPS = [
  'Executive Dashboard & Telemetry',
  'Logo, Brand & Visual Identity',
  'Navigation & Layout Architect',
  'CMS, Landing Sections & Copy',
  'Live Demo, PWA & APK Release Hub',
  'Telegram Bot & Sync Bridge',
  'AI Proxy & Prompt Governance',
  'Cloudflare R2 & Media Vault',
  'GitHub Actions & CI/CD Control',
  'Supabase DB, Auth & RLS Studio',
  'Security, Audit & Compliance',
  'Backup, Restore & System Ops',
];

const RAW_CATALOG = [
  // 1. Executive Dashboard & Telemetry (#001 - #010)
  ['exec-kpi-overview', 0, 'KPI Overview Live', 'Ringkasan status layanan, latensi API, dan identitas brand aktif.', 'dashboard', 'live'],
  ['exec-worker-uptime', 0, 'Worker Uptime Pulse', 'Pemantauan ketersediaan endpoint health Worker Admin & Notify.', 'monitoring', 'live'],
  ['exec-api-latency', 0, 'API Latency Snapshot', 'Pengukuran waktu respon /api/admin/health dan /health secara langsung.', 'monitoring', 'live'],
  ['exec-logo-health', 0, 'Active Logo Status', 'Indikator apakah logo kustom aktif atau memakai badge default IF.', 'dashboard', 'live'],
  ['exec-traffic-trend', 0, 'Traffic Trend View', 'Kerangka ringkasan tren kunjungan halaman utama.', 'dashboard', 'read-only'],
  ['exec-anomaly-alerts', 0, 'Anomaly Alert Rules', 'Catatan ambang peringatan lonjakan error HTTP 4xx/5xx.', 'monitoring', 'read-only'],
  ['exec-sla-tracker', 0, 'SLA Target Tracker', 'Target ketersediaan layanan Web, Worker, dan bot Telegram.', 'dashboard', 'read-only'],
  ['exec-quick-actions', 0, 'Quick Action Shortcuts', 'Akses cepat ke Ganti Logo, Refresh Health, dan Backup Snapshot.', 'dashboard', 'live'],
  ['exec-pinned-widgets', 0, 'Pinned Module Cards', 'Daftar modul yang sering dibuka oleh Super Admin.', 'dashboard', 'read-only'],
  ['exec-summary-export', 0, 'Executive Summary Export', 'Unduh ringkasan status modul dalam format JSON.', 'backups', 'live'],

  // 2. Logo, Brand & Visual Identity (#011 - #020)
  ['brand-logo-upload', 1, 'Logo Upload (256x256)', 'Upload PNG/JPG/WebP otomatis resize ke 256x256 px di Supabase.', 'logo', 'live'],
  ['brand-badge-reset', 1, 'Reset Badge Default (IF)', 'Kembalikan navbar dan admin badge ke teks IF default.', 'logo', 'live'],
  ['brand-favicon-matrix', 1, 'Favicon Multi-Size Matrix', 'Audit sinkronisasi favicon tab browser melalui brand-sync.js.', 'logo', 'live'],
  ['brand-variant-theme', 1, 'Logo Light/Dark Variant', 'Panduan kontras logo pada tema terang dan gelap.', 'identity', 'read-only'],
  ['brand-color-tokens', 1, 'Primary & Secondary Colors', 'Atur variabel CSS --mint dan --blue langsung ke website utama.', 'identity', 'live'],
  ['brand-glass-blur', 1, 'Glass Blur Intensity', 'Referensi token --blur (Liquid Glass) pada style.css.', 'identity', 'read-only'],
  ['brand-radius-scale', 1, 'Border Radius Scale', 'Referensi token sudut Soft Neo-Brutalism (--radius).', 'identity', 'read-only'],
  ['brand-font-pairing', 1, 'Font Pairing (Fredoka + Jakarta)', 'Daftar tipografi aktif untuk heading dan body landing page.', 'identity', 'read-only'],
  ['brand-live-preview', 1, 'Brand Live Preview', 'Pratinjau perubahan nama brand, tagline, dan footer.', 'identity', 'live'],
  ['brand-kit-json', 1, 'Brand Kit JSON Config', 'Ringkasan struktur objek identity di website_settings.', 'identity', 'live'],

  // 3. Navigation & Layout Architect (#021 - #030)
  ['nav-crud-manager', 2, 'Navigation CRUD Manager', 'Tambah, aktifkan, nonaktifkan, dan hapus menu navigasi.', 'navigation', 'live'],
  ['nav-sort-order', 2, 'Sort Order Sequencing', 'Atur urutan tampilan link di desktop dan mobile drawer.', 'navigation', 'live'],
  ['nav-device-target', 2, 'Desktop/Mobile Target', 'Filter visibilitas menu untuk desktop, mobile, atau keduanya.', 'navigation', 'live'],
  ['nav-badge-labels', 2, 'Menu Badge Flags', 'Rencana label penanda seperti Baru atau Beta pada item menu.', 'navigation', 'planned-backend'],
  ['nav-anchor-validator', 2, 'Anchor Link Validator', 'Validasi tautan #fitur, #galeri, #alur, #akses, #faq, dan #kontak.', 'navigation', 'read-only'],
  ['nav-drawer-physics', 2, 'Mobile Drawer Drag Rules', 'Dokumentasi interaksi geser atas/bawah drawer navigasi mobile.', 'navigation', 'read-only'],
  ['nav-megamenu-draft', 2, 'Mega Menu Draft', 'Kerangka pengelompokan tautan jika halaman berkembang.', 'navigation', 'planned-backend'],
  ['nav-header-cta', 2, 'Header CTA Rules', 'Aturan tombol aksi utama di bilah navigasi.', 'navigation', 'read-only'],
  ['nav-breadcrumb-map', 2, 'Breadcrumb Map', 'Struktur jalur navigasi antar bagian landing page.', 'navigation', 'read-only'],
  ['nav-rollback-state', 2, 'Navigation Backup Rollback', 'Pulihkan daftar menu melalui snapshot website_backups.', 'backups', 'live'],

  // 4. CMS, Landing Sections & Copy (#031 - #042)
  ['cms-hero-editor', 3, 'Hero Section Copy', 'Kelola judul, subjudul, dan data JSON hero melalui website_pages.', 'content', 'live'],
  ['cms-strip-counters', 3, 'Strip Counters (12/6/100/3)', 'Daftar angka ringkas yang ditampilkan di bawah hero.', 'content', 'read-only'],
  ['cms-gallery-carousel', 3, 'Gallery Carousel Slides', 'Kelola deskripsi cuplikan Beranda, Telegram, dan Laporan PDF.', 'content', 'live'],
  ['cms-category-chips', 3, '12 Category Chips', 'Daftar 12 kategori harian pada simulator chat Telegram.', 'content', 'read-only'],
  ['cms-faq-manager', 3, 'FAQ CRUD Items', 'Simpan draf pertanyaan dan jawaban umum dalam JSON CMS.', 'content', 'live'],
  ['cms-testimonials', 3, 'Testimonials & Quotes', 'Daftar catatan pengguna pada landing page.', 'content', 'live'],
  ['cms-cta-block', 3, 'CTA Conversion Block', 'Atur teks ajakan utama menuju Live Demo & Repo GitHub.', 'content', 'live'],
  ['cms-seo-meta', 3, 'SEO Meta & OpenGraph', 'Sinkronisasi deskripsi meta dari Identity & Branding.', 'identity', 'live'],
  ['cms-canonical-check', 3, 'Canonical URL Audit', 'Verifikasi URL kanonis y4nnluweh-prog.github.io/website-ianfinance/.', 'content', 'read-only'],
  ['cms-locale-id', 3, 'Bahasa Indonesia Copy Rules', 'Standar gaya bahasa ramah dan jelas untuk IAN Fintech.', 'settings', 'read-only'],
  ['cms-draft-publish', 3, 'Draft vs Published Filter', 'Kontrol status publikasi halaman pada tabel website_pages.', 'content', 'live'],
  ['cms-version-diff', 3, 'Content Diff Notes', 'Catatan perubahan sebelum memperbarui konten publik.', 'content', 'planned-backend'],

  // 5. Live Demo, PWA & APK Release Hub (#043 - #052)
  ['apk-demo-url', 4, 'Fullscreen Demo URL Control', 'Referensi URL Live Demo IAN-Finance-apk/fullscreen-demo/.', 'dashboard', 'read-only'],
  ['apk-iframe-sandbox', 4, 'Iframe Sandbox Policies', 'Parameter keamanan iframe dan referrerpolicy="no-referrer".', 'security', 'read-only'],
  ['apk-offline-fallback', 4, 'Offline Fallback Card', 'Pratinjau status fallback saat koneksi pengguna terputus.', 'content', 'read-only'],
  ['apk-pwa-manifest', 4, 'PWA Manifest Metadata', 'Daftar metadata nama aplikasi, ikon, dan theme-color.', 'identity', 'read-only'],
  ['apk-release-changelog', 4, 'APK Release Changelog', 'Pencatatan versi rilis APK dalam modul CMS JSON.', 'content', 'live'],
  ['apk-sha256-registry', 4, 'SHA-256 Checksum Registry', 'Penyimpanan hash verifikasi file APK rilis.', 'content', 'planned-backend'],
  ['apk-deeplink-tester', 4, 'Deep-Link Reference', 'Daftar tautan cepat web, demo layar penuh, dan repo GitHub.', 'navigation', 'read-only'],
  ['apk-cache-bust', 4, 'Cache-Busting Tag Notes', 'Strategi query parameter ?t= timestamp pada brand-sync.js.', 'settings', 'read-only'],
  ['apk-device-matrix', 4, 'Responsive Device Matrix', 'Catatan kompatibilitas layar mobile (360px+) dan desktop.', 'dashboard', 'read-only'],
  ['apk-release-notes', 4, 'Release Notes Draft', 'Draf catatan pembaruan untuk pengguna APK Android.', 'content', 'live'],

  // 6. Telegram Bot & Sync Bridge (#053 - #064)
  ['tg-bot-status', 5, '@IANFintechBot Status', 'Informasi koneksi bot pencatat transaksi utama.', 'telegram', 'live'],
  ['tg-notify-health', 5, '@IANFintechNotifyBot Health', 'Pengecekan endpoint /health Worker notifikasi existing.', 'telegram', 'live'],
  ['tg-queue-inspector', 5, 'IAN_TX_QUEUE Inspector', 'Dokumentasi antrean transaksi berbasis Cloudflare KV.', 'telegram', 'read-only'],
  ['tg-webhook-readiness', 5, 'Webhook Readiness Check', 'Verifikasi jalur webhook terpisah tanpa mengganggu bot lama.', 'telegram', 'live'],
  ['tg-ocr-parser', 5, 'Receipt OCR Parser Rules', 'Aturan deteksi nominal dan kategori dari foto struk.', 'telegram', 'read-only'],
  ['tg-merchant-alias', 5, 'Merchant Alias Mapping', 'Daftar pemetaan nama toko ke 12 kategori harian.', 'telegram', 'planned-backend'],
  ['tg-feedback-topics', 5, 'Feedback Topic Filter', 'Kategori: Saran Fitur, Laporan Bug, Kritik & Masukan, Tanya Umum.', 'telegram', 'read-only'],
  ['tg-owner-guard', 5, 'Owner ID Guard (7334836777)', 'Proteksi routing laporan kotak saran ke Telegram owner.', 'telegram', 'live'],
  ['tg-rate-limit', 5, 'Notify Rate-Limit Notes', 'Kebijakan pencegahan spam pada endpoint /feedback.', 'security', 'read-only'],
  ['tg-retry-policy', 5, 'Retry & Timeout Policy', 'Batas timeout 12 detik pada form kotak saran frontend.', 'monitoring', 'read-only'],
  ['tg-payload-redactor', 5, 'Payload Redaction Guard', 'Memastikan token bot tidak pernah terekspos ke frontend.', 'security', 'read-only'],
  ['tg-incident-log', 5, 'Telegram Incident Log', 'Catatan gangguan konektivitas webhook dan notifikasi.', 'security', 'live'],

  // 7. AI Proxy & Prompt Governance (#065 - #072)
  ['ai-proxy-endpoint', 6, 'Gemini Proxy Endpoint', 'Status Worker proxy ian-finance-apk.y4nnluweh.workers.dev.', 'monitoring', 'read-only'],
  ['ai-local-fallback', 6, 'Local Fallback Analysis', 'Kebijakan analisis lokal saat proxy remote tidak merespons.', 'monitoring', 'read-only'],
  ['ai-token-budget', 6, 'Token Budget Cap', 'Perencanaan batas pemakaian token harian asisten AI.', 'settings', 'planned-backend'],
  ['ai-cat-confidence', 6, 'Category Confidence Rules', 'Ambang keyakinan klasifikasi otomatis 12 kategori.', 'settings', 'planned-backend'],
  ['ai-safety-filter', 6, 'Safety Filter Notes', 'Panduan validasi input pengguna sebelum diteruskan ke AI.', 'security', 'read-only'],
  ['ai-prompt-version', 6, 'Prompt Version Tag', 'Pencatatan versi instruksi sistem asisten keuangan.', 'content', 'planned-backend'],
  ['ai-latency-hist', 6, 'AI Latency Overview', 'Kerangka metrik waktu respon analisis AI.', 'monitoring', 'read-only'],
  ['ai-error-bucket', 6, 'AI Error Bucket Notes', 'Klasifikasi error jaringan, kuota, dan format JSON.', 'monitoring', 'read-only'],

  // 8. Cloudflare R2 & Media Vault (#073 - #082)
  ['r2-bucket-browser', 7, 'R2 MEDIA_BUCKET Browser', 'Daftar file yang tersimpan di binding R2 Cloudflare Worker.', 'media', 'live'],
  ['r2-supabase-fallback', 7, 'Supabase Media Fallback', 'Otomatis memakai key media_library jika R2 belum di-bind.', 'media', 'live'],
  ['r2-set-as-logo', 7, 'One-Click Set as Logo', 'Terapkan aset media langsung sebagai logo website utama.', 'media', 'live'],
  ['r2-mime-allowlist', 7, 'MIME Allowlist Guard', 'Hanya mengizinkan PNG, JPG, WebP, dan SVG yang valid.', 'media', 'live'],
  ['r2-max-size-guard', 7, 'Upload Size Guard (4 MB)', 'Batas ukuran file sebelum kompresi kanvas 256x256 px.', 'media', 'live'],
  ['r2-orphan-scanner', 7, 'Orphan Media Audit', 'Identifikasi file media yang tidak lagi dipakai sebagai logo.', 'media', 'read-only'],
  ['r2-cache-purge-log', 7, 'CDN Cache Purge Log', 'Catatan pembaruan cache aset gambar.', 'media', 'planned-backend'],
  ['r2-alt-text-audit', 7, 'Alt-Text Accessibility Audit', 'Memastikan setiap gambar memiliki atribut alt deskriptif.', 'content', 'read-only'],
  ['r2-webp-ratio', 7, 'Compression Ratio Notes', 'Ringkasan efisiensi ukuran hasil kompresi logo.', 'media', 'read-only'],
  ['r2-delete-guard', 7, 'Safe Delete Confirmation', 'Konfirmasi wajib sebelum menghapus file media.', 'media', 'live'],

  // 9. GitHub Actions & CI/CD Control (#083 - #092)
  ['gh-workflow-dispatch', 8, 'Workflow Dispatch (deploy.yml)', 'Trigger deployment GitHub Actions langsung dari panel.', 'deployment', 'live'],
  ['gh-branch-guard', 8, 'Branch Guard (main)', 'Pembatasan default branch deployment ke main.', 'deployment', 'live'],
  ['gh-run-history', 8, 'Actions Run History', 'Lihat 10 eksekusi workflow terbaru dari GitHub API.', 'deployment', 'live'],
  ['gh-conclusion-filter', 8, 'Run Status Filter', 'Status queued, in_progress, completed, success, atau error.', 'deployment', 'live'],
  ['gh-secret-check', 8, 'GITHUB_TOKEN Presence Check', 'Indikator kesiapan secret token di Worker Admin API.', 'monitoring', 'live'],
  ['gh-pages-tracker', 8, 'GitHub Pages Build Tracker', 'Referensi status publikasi y4nnluweh-prog.github.io.', 'deployment', 'read-only'],
  ['gh-artifact-notes', 8, 'Artifact Retention Notes', 'Kebijakan penyimpanan hasil build sementara.', 'deployment', 'read-only'],
  ['gh-lock-indicator', 8, 'Deploy Lock Indicator', 'Panduan menghindari trigger ganda saat build berjalan.', 'deployment', 'read-only'],
  ['gh-rollback-guide', 8, 'Rollback Checklist', 'Langkah cepat mengembalikan commit sebelumnya di main.', 'deployment', 'read-only'],
  ['gh-webhook-audit', 8, 'CI/CD Audit Trail', 'Pencatatan otomatis TRIGGER_DEPLOY ke admin_audit_logs.', 'security', 'live'],

  // 10. Supabase DB, Auth & RLS Studio (#093 - #102)
  ['db-schema-inspector', 9, 'Schema Inspector', 'Referensi tabel website_settings, navigation, pages, backups.', 'settings', 'read-only'],
  ['db-auth-session', 9, 'Supabase Auth Session TTL', 'Informasi masa berlaku sesi token di sessionStorage.', 'security', 'read-only'],
  ['db-rbac-matrix', 9, 'RBAC Role Matrix (4 Roles)', 'Super Admin, Admin Editor, Admin Viewer, Admin Support.', 'security', 'read-only'],
  ['db-token-rotation', 9, 'Key Rotation Checklist', 'Panduan rotasi berkala SUPABASE_SERVICE_ROLE_KEY.', 'security', 'read-only'],
  ['db-cors-verifier', 9, 'CORS Origin Verifier', 'Validasi ALLOWED_ORIGINS di Worker Admin API.', 'monitoring', 'read-only'],
  ['db-query-latency', 9, 'REST Query Latency View', 'Estimasi waktu respon REST Supabase via Worker.', 'monitoring', 'read-only'],
  ['db-index-notes', 9, 'Index & Constraint Notes', 'Daftar primary key dan unique constraint schema v3.', 'settings', 'read-only'],
  ['db-drift-check', 9, 'Schema Drift Checklist', 'Verifikasi kecocokan tabel produksi dengan 001_initial_schema.sql.', 'settings', 'read-only'],
  ['db-rls-policy', 9, 'RLS Policy Reference', 'Prinsip akses ketat melalui service role di backend Worker.', 'security', 'read-only'],
  ['db-health-summary', 9, 'Supabase Health Summary', 'Status env SUPABASE_URL, ANON_KEY, dan SERVICE_ROLE_KEY.', 'monitoring', 'live'],

  // 11. Security, Audit & Compliance (#103 - #112)
  ['sec-audit-explorer', 10, 'Audit Log Explorer', 'Tampilkan 50 aktivitas perubahan terbaru dari admin_audit_logs.', 'security', 'live'],
  ['sec-ip-masking', 10, 'IP Masking Policy', 'Prinsip privasi alamat IP pada penyimpanan log.', 'security', 'read-only'],
  ['sec-bruteforce-alert', 10, 'Login Failure Guard', 'Peringatan autentikasi gagal pada endpoint /auth/login.', 'security', 'read-only'],
  ['sec-csp-checker', 10, 'Security Headers Check', 'Verifikasi header X-Content-Type-Options: nosniff.', 'security', 'read-only'],
  ['sec-xss-escape', 10, 'XSS Escape Verifier', 'Seluruh output dinamis di-render lewat escapeHtml().', 'security', 'read-only'],
  ['sec-session-policy', 10, 'sessionStorage Policy', 'Token tidak disimpan permanen di localStorage atau repo.', 'security', 'read-only'],
  ['sec-export-logs', 10, 'Export Audit Logs (JSON)', 'Rencana unduhan riwayat log untuk arsip keamanan.', 'security', 'planned-backend'],
  ['sec-retention-policy', 10, 'Log Retention Policy', 'Panduan pembersihan berkala log lebih dari 90 hari.', 'settings', 'read-only'],
  ['sec-incident-playbook', 10, 'Incident Response Playbook', 'Langkah penanganan jika terjadi error atau kebocoran sesi.', 'security', 'read-only'],
  ['sec-compliance-list', 10, 'Compliance Checklist', 'Daftar periksa keamanan aplikasi & privasi pengguna.', 'security', 'read-only'],

  // 12. Backup, Restore & System Ops (#113 - #124)
  ['ops-snapshot-create', 11, 'Create Snapshot Backup', 'Simpan snapshot settings, navigation, dan pages ke Supabase.', 'backups', 'live'],
  ['ops-snapshot-list', 11, 'Snapshot History List', 'Lihat 20 snapshot terakhir di tabel website_backups.', 'backups', 'live'],
  ['ops-json-diff', 11, 'Snapshot Diff Preview', 'Rencana pembandingan isi antar versi snapshot JSON.', 'backups', 'planned-backend'],
  ['ops-selective-restore', 11, 'Selective Restore Plan', 'Panduan pemulihan parsial untuk identity atau navigasi.', 'backups', 'read-only'],
  ['ops-maintenance-bar', 11, 'Maintenance Banner Control', 'Atur banner pengumuman atas website melalui System Settings.', 'settings', 'live'],
  ['ops-timezone', 11, 'Timezone (Asia/Jakarta)', 'Konfigurasi zona waktu standar sistem.', 'settings', 'live'],
  ['ops-locale', 11, 'Locale (id-ID)', 'Konfigurasi format tanggal dan angka Indonesia.', 'settings', 'live'],
  ['ops-cache-guide', 11, 'Browser Cache Clear Guide', 'Panduan muat ulang cache untuk pengguna halaman utama.', 'settings', 'read-only'],
  ['ops-dr-drill', 11, 'Disaster Recovery Drill', 'Prosedur uji pemulihan layanan Worker & GitHub Pages.', 'backups', 'read-only'],
  ['ops-config-validator', 11, 'Config Parity Validator', 'Cek kesesuaian admin-config.example.js dengan environment.', 'monitoring', 'read-only'],
  ['ops-health-schedule', 11, 'Health Check Cadence', 'Rekomendasi jadwal pengecekan manual endpoint /health.', 'monitoring', 'read-only'],
  ['ops-decommission', 11, 'Decommission Safety Guard', 'Proteksi agar Worker Telegram lama tidak ikut terhapus.', 'settings', 'read-only'],
];

export const EXTRA_MODULES = RAW_CATALOG.map(([id, gIdx, label, desc, view, mode], i) => ({
  id,
  code: `#${String(i + 1).padStart(3, '0')}`,
  group: CATALOG_GROUPS[gIdx],
  label,
  desc,
  view,
  mode,
}));
