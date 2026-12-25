/*!
 * IAN Fintech Kotak Saran Connector (Zero Exposed Bot Token!)
 * Kirim pesan pengunjung ke Worker endpoint: POST /api/public/feedback
 * Worker otomatis simpan ke Supabase `feedback_tickets` + teruskan ke @IANFintechNotifyBot.
 */
(function () {
  "use strict";
  const API_BASE = (window.IAN_ADMIN_API_URL || "https://ian-fintech-admin-api.y4nnluweh.workers.dev").replace(/\/+$/, "");

  window.submitIanFeedback = async function submitIanFeedback(payload) {
    const body = {
      category: String(payload.category || "Tanya Umum"),
      sender_name: String(payload.sender_name || payload.name || "Anonim").slice(0, 80),
      sender_contact: String(payload.sender_contact || payload.contact || "").slice(0, 120),
      subject: String(payload.subject || "").slice(0, 140),
      message: String(payload.message || "").trim().slice(0, 2500),
      page_url: window.location.href,
    };

    if (!body.message || body.message.length < 4) {
      throw new Error("Tulis pesannya dulu minimal 4 karakter ya.");
    }

    const res = await fetch(`${API_BASE}/api/public/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || "Gagal kirim pesan. Coba lagi sebentar ya.");
    }
    return data;
  };
})();
