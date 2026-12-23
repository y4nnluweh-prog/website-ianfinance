# Panduan Update — IAN Fintech Admin Control Panel v3.0

## Yang Diaktifkan di v3.0
- `Identity & Branding` (`GET/PUT /api/admin/identity`) -> tersimpan ke `website_settings`
- `Navigation Manager` (`GET/POST/PATCH/DELETE /api/admin/navigation`) -> tersimpan ke `website_navigation`
- `CMS & Section Builder` (`GET/POST/DELETE /api/admin/content`) -> tersimpan ke `website_pages`
- `System Settings` (`GET/PUT /api/admin/settings`) -> tersimpan ke `website_settings`
- `Security & Audit Logs` (`GET /api/admin/security/logs`) -> tercatat otomatis ke `admin_audit_logs`
- `Backup & Restore` (`GET/POST /api/admin/backups`) -> snapshot ke `website_backups`
- `Worker & API Monitor` -> cek `/api/admin/health` dan `ian-fintech-notify/health`

## Langkah Update (Cepat)
1. **Cloudflare Worker (`ian-fintech-admin-api`):**
   - Buka Cloudflare Dashboard -> Workers & Pages -> `ian-fintech-admin-api` -> Edit Code.
   - Ganti isinya dengan `backend/worker/admin-api-worker.js` versi v3 dari ZIP ini, lalu klik **Deploy**.
   - Secrets (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_ORIGINS`) tidak perlu diubah.
2. **GitHub Pages (`website-ianfinance`):**
   - Upload/timpa isi folder `private-acces/` dengan versi v3 dari ZIP ini.
3. **Worker notifikasi existing (`ian-fintech-notify.y4nnluweh.workers.dev`)** tidak perlu disentuh.
