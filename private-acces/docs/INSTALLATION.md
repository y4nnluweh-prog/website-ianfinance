# Panduan Instalasi — IAN Fintech Admin Control Panel

## Struktur Folder
- `private-acces/admin-only.html` : Halaman utama Admin Control Panel.
- `private-acces/admin-style.css` : Stylesheet Liquid Glass & Pastel Slate (Light/Dark).
- `private-acces/admin-script.js` : Entry point ES Module.
- `private-acces/modules/` : Modul `core.js` dan `api.js`.
- `private-acces/config/admin-config.example.js` : Contoh konfigurasi tanpa secret.
- `backend/worker/admin-api-worker.js` : Cloudflare Worker terpisah untuk auth & API admin.
- `backend/migrations/001_initial_schema.sql` : Migrasi PostgreSQL (Supabase).

## Langkah Deployment
1. **Jangan mengubah** Worker notifikasi existing (`ian-fintech-notify.y4nnluweh.workers.dev`) agar Kotak Saran & bot Telegram tetap 100% berjalan.
2. Buat project **Supabase**, jalankan `backend/migrations/001_initial_schema.sql` di SQL Editor, lalu buat akun admin pertama melalui Supabase Authentication.
3. Deploy `backend/worker/admin-api-worker.js` sebagai Cloudflare Worker baru dan set secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `ALLOWED_ORIGINS`.
4. Copy folder `private-acces/` ke root repository `website-ianfinance` dan push ke GitHub Pages.
5. Akses: `https://y4nnluweh-prog.github.io/website-ianfinance/private-acces/admin-only.html`.
