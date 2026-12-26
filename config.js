/* ============================================================
   Into Starlight — shop settings
   Edit this file to change prices and where orders are sent.
   ============================================================ */
window.SHOP_CONFIG = {
  currency: "RM",

  // Prices per candle
  prices: {
    small: 139,  // 小杯 55 g
    large: 189   // 大杯 140 g
  },

  // Discovery set: one small cup of each of the four series.
  // Leave as null to charge the full price of four small cups (4 × small);
  // set a number (e.g. 499) to offer the set at a lower price.
  setPrice: null,

  // Orders are sent to this WhatsApp number when the shopper taps "Send".
  // Use country code + number, digits only, e.g. "60123456789".
  // Leave empty and the shopper gets a "copy order" button instead.
  whatsapp: "60133941033",

  // Tracking. Paste your IDs here; leave empty to switch a tracker off.
  // Meta Pixel ID: Meta Events Manager > Data sources > your pixel (a 15–16 digit number).
  metaPixelId: "",
  // Google Analytics 4 Measurement ID: Analytics > Admin > Data streams > your web stream ("G-XXXXXXXXXX").
  ga4Id: "G-5BS562S3PY",

  // Optional contact links shown in the footer (leave empty to hide)
  email: "",
  instagram: "",   // handle without @, e.g. "intostarlight"

  announcement: "一烛一卦，一念一境",
  announcementEn: "One candle, one hexagram. One thought, one world."
};
