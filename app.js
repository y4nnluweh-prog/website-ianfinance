(() => {
  'use strict';

  const IAN_FINTECH_CONFIG = {
    brandName: 'IAN Fintech',
    workerUrl: 'https://ian-finance-apk.y4nnluweh.workers.dev',
    telegramBot: '@IANFintechBot',
    notifyBot: '@IANFintechNotifyBot',
    categories: [
      'Belanja Harian',
      'Cicilan / Utang',
      'Sekolah / Pendidikan',
      'Hiburan / Nongkrong',
      'Jajan / Ngemil',
      'Servis Kendaraan',
      'Pulsa / Kuota / Wifi',
      'Lainnya',
      'Makan & Minum',
      'Kesehatan / Obat',
      'Tagihan / Listrik',
      'Transportasi / Bensin',
    ],
    feedbackTopics: [
      'Saran Fitur',
      'Laporan Bug',
      'Kritik & Masukan',
      'Tanya Umum',
    ],
  };

  window.IANFintechApp = Object.freeze({
    ...IAN_FINTECH_CONFIG,
    getQueuedFeedback() {
      try {
        return JSON.parse(localStorage.getItem('ian_notify_feedback_queue') || '[]');
      } catch {
        return [];
      }
    },
    clearQueuedFeedback() {
      try {
        localStorage.removeItem('ian_notify_feedback_queue');
      } catch {}
    },
  });
})();
