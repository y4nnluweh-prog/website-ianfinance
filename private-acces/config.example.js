/**
 * Konfigurasi Publik Non-Rahasia untuk IAN Fintech Master Control Panel
 * Copy / rename file ini menjadi `config.js` kalau mau override URL Worker default.
 * JANGAN PERNAH menyimpan admin_secret, github_token, telegram_bot_token,
 * atau supabase_service_role_key di file ini!
 */
window.IAN_PANEL_CONFIG = {
  apiBase: 'https://ian-fintech-admin-api.y4nnluweh.workers.dev',
  siteUrl: 'https://y4nnluweh-prog.github.io/website-ianfinance/',
  appDemoUrl: 'https://y4nnluweh-prog.github.io/IAN-Finance-apk/',
  defaultConfigPath: '../public-sync/site-config.default.json',
  repoLabel: 'y4nnluweh-prog/website-ianfinance',
  panelVersion: '5.0.0'
};
