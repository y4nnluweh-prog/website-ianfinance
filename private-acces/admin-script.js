/**
 * Compatibility shim — versi lama mungkin masih memanggil admin-script.js.
 * Semua logika utama v5.0 sekarang berada di `admin-app.js`.
 */
(function () {
  if (!window.__IAN_ADMIN_APP_LOADED__) {
    var s = document.createElement('script');
    s.src = './admin-app.js';
    s.defer = true;
    document.head.appendChild(s);
  }
})();
