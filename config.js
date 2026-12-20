/* ============================================================
   Into Starlight — shop settings
   Edit this file to change prices and where orders are sent.
   ============================================================ */
window.SHOP_CONFIG = {
  currency: "RM",

  // Prices per candle (placeholder figures — set your real prices here)
  prices: {
    small: 39,   // 小杯 55 g
    large: 79    // 大杯 140 g
  },

  // Discovery set: one small cup of each of the four scents
  setPrice: 139,

  // Orders are sent to this WhatsApp number when the shopper taps "Send".
  // Use country code + number, digits only, e.g. "60123456789".
  // Leave empty and the shopper gets a "copy order" button instead.
  whatsapp: "",

  // Optional contact links shown in the footer (leave empty to hide)
  email: "",
  instagram: "",   // handle without @, e.g. "intostarlight"

  announcement: "手工小批量制作 · Handcrafted in small batches"
};
