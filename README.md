# Into Starlight · 药材能量蜡烛

Shop homepage for Into Starlight handcrafted herbal aroma candles. It covers the four series: 清静 Harmony · 晚安 Rest · 聚神 Focus · 丰盛 Abundance.

It's a static site with no build step: plain HTML, CSS and JavaScript, served by GitHub Pages.

## What shoppers can do
- Browse the collection: herbs, essential oil notes, crystals, and who each scent suits
- Pick a scent and size (小杯 55 g / 大杯 140 g). Focus is a small-cup trial for now
- Add candles or the four-scent Discovery Set to the cart
- Check out with their name, phone and address. This creates an order number, and they send the order to the shop on WhatsApp
- Look up orders they placed on the same device (查询订单)

## Scent quiz and gifting
- **心境测试 / Find your candle:** four questions that recommend one of the four series, with add-to-cart on the result. Change the questions or answer weights in the `QUIZ` list in `app.js`.
- **Gift option:** "This is a gift" on the product, and "Make it a gift" in the cart. It adds a card message, gift wrap and a no-prices option, and checkout then asks for the recipient. Gift details appear in the WhatsApp message and in the Notes column of the Orders sheet. `giftWrapPrice` in `config.js` is 0 (free). Set a number to charge for wrapping.

## Languages
The 中 / EN switch in the header changes the whole page, including cart, checkout and order messages. Shoppers can tap it or swipe it left or right, and the site remembers their choice. A link can also open straight in English with `?lang=en`.

## Settings
Change the settings in **`config.js`**:

| Setting | What it does |
|---|---|
| `prices.small` / `prices.large` | Price per candle (currently RM 139 small, RM 189 large) |
| `shipping` | Flat shipping per region (currently RM 8 Peninsular, RM 18 East Malaysia), free once candles reach `freeFrom` (currently RM 250). Meet-up has no fee |
| `setPrice` | Price of the four-cup Discovery Set (currently RM 499). `null` charges 4 × the small price |
| `whatsapp` | The number orders are sent to (country code + number, digits only, e.g. `60123456789`). If it's left empty, shoppers get a "copy order" button instead |
| `metaPixelId` | Meta Pixel ID. When set, the site tracks PageView, ViewContent, AddToCart, InitiateCheckout, Lead (order submitted) and Contact (WhatsApp tapped) |
| `ga4Id` | Google Analytics 4 Measurement ID (`G-…`). The matching GA4 events are sent too |
| `email`, `instagram` | Optional footer contact links |
| `announcement` / `announcementEn` | Text in the top bar, in Chinese and English |

Product copy (hexagram, wishes, scent impressions, herbs) is in the `PRODUCTS` list at the top of `app.js`.

## Tracking and cookies
Trackers load only after the visitor taps Accept on the cookie notice. The notice only appears once a tracking ID is set.

## Files
- `index.html`: page structure
- `styles.css`: layout and the colour palette from the candle sheet (rose `#985C70`, lavender `#74618C`, amber `#9B6625`, teal `#416F64`, cream `#F0EBE4`)
- `app.js`: product data, candle illustrations (drawn in SVG), cart, checkout and order lookup
- `assets/labels/`: the 45 mm cup-bottom label artwork
- `assets/photos/`: product photos (placeholders). Replace `harmony.jpg`, `rest.jpg`, `abundance.jpg` and `focus.jpg` with real photos, plus the `-top.jpg` close-ups, keeping the same file names

## Colour themes (prototype)
A 配色主题 / Colour theme bar at the very top of the page switches the whole site between five themes:
星光粉 Starlight Rose (default), 暮紫 Twilight, 墨绿金 Jade & Gold, 星夜 Starry Night, 月白 Moonlit Sand.
Each visitor's choice is remembered. A theme can also be opened by link, e.g. `?theme=jade`.
In `config.js`, `defaultTheme` sets what first-time visitors see, and `showThemePicker: false` hides the bar once a theme is chosen.
The four series colours stay the same in every theme.
