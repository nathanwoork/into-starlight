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
  setPrice: 499,

  // Orders are sent to this WhatsApp number when the shopper taps "Send".
  // Use country code + number, digits only, e.g. "60123456789".
  // Leave empty and the shopper gets a "copy order" button instead.
  whatsapp: "60133941033",

  // Shipping (RM): flat rate per region; free once candles reach freeFrom.
  shipping: { west: 8, east: 18, freeFrom: 250 },

  // Tracking. Paste your IDs here; leave empty to switch a tracker off.
  // Meta Pixel ID: Meta Events Manager > Data sources > your pixel (a 15–16 digit number).
  metaPixelId: "",
  // Google Analytics 4 Measurement ID: Analytics > Admin > Data streams > your web stream ("G-XXXXXXXXXX").
  ga4Id: "G-5BS562S3PY",

  // Order log: every submitted order is also saved to the "Into Starlight Orders"
  // Google Sheet (via its linked Google Form). Clear orderFormUrl to switch this off.
  orderFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLScxb_leHrxRfNKWXL3ui5lgJk13RfYUXdaeiNszZasKYQgZog/formResponse",
  orderFormFields: {
    id: "entry.1826143451",
    lang: "entry.916922027",
    name: "entry.1311850019",
    phone: "entry.1778758160",
    delivery: "entry.712333932",
    address: "entry.1496166669",
    items: "entry.1624084712",
    count: "entry.100924964",
    subtotal: "entry.1056329438",
    notes: "entry.2125842075"
  },

  // Gift wrap: 0 = free. A number (e.g. 10) is added to the total;
  // null shows "price confirmed on WhatsApp".
  giftWrapPrice: 0,

  // Optional contact links shown in the footer (leave empty to hide)
  email: "",
  instagram: "",   // handle without @, e.g. "intostarlight"

  // Colour themes (prototype): "rose", "twilight", "jade", "night" or "moon".
  // defaultTheme is what first-time visitors see; set showThemePicker to false to hide the picker.
  defaultTheme: "rose",
  showThemePicker: true,

  announcement: "一烛一卦，一念一境 · 满 RM 250 全马免运费",
  announcementEn: "One candle, one hexagram · Free shipping in Malaysia from RM 250"
};
