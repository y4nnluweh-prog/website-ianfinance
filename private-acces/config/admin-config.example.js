/**
 * IAN Fintech Admin Control Panel — Configuration (v3.3.0)
 * Salin file ini menjadi `admin-config.js` di folder `/private-acces/config/`
 * JANGAN PERNAH menyimpan secret token, password, atau service key di file ini.
 */
window.IAN_ADMIN_CONFIG = Object.freeze({
  appName: 'IAN Fintech Admin Control Panel',
  appVersion: '3.5-Enterprise',
  mainSiteUrl: 'https://y4nnluweh-prog.github.io/website-ianfinance/',
  adminPageUrl: 'https://y4nnluweh-prog.github.io/website-ianfinance/private-acces/admin-only.html',

  // Existing Telegram & Kotak Saran Worker (TIDAK DIUBAH / TETAP AMAN)
  existingNotifyWorkerUrl: 'https://ian-fintech-notify.y4nnluweh.workers.dev',
  existingNotifyHealthUrl: 'https://ian-fintech-notify.y4nnluweh.workers.dev/health',
  existingBotUsernames: ['@IANFintechBot', '@IANFintechNotifyBot'],
  ownerTelegramId: '7334836777',

  // Admin Backend API (Cloudflare Worker terpisah yang terhubung ke Supabase Auth + PostgreSQL)
  adminApiBaseUrl: 'https://ian-fintech-admin-api.y4nnluweh.workers.dev',

  // GitHub Metadata (token GitHub HANYA di Cloudflare Worker secrets)
  githubRepo: 'y4nnluweh-prog/website-ianfinance',
  githubBranch: 'main',

  defaultTheme: 'light',
  timezone: 'Asia/Jakarta',
  locale: 'id-ID',
  sessionTimeoutMinutes: 60,
});
