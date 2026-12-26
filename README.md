# Into Starlight · 药材能量蜡烛

Shop homepage for Into Starlight handcrafted herbal aroma candles. It covers the four series: 清静 Harmony · 晚安 Rest · 聚神 Focus · 丰盛 Abundance.

It's a static site with no build step: plain HTML, CSS and JavaScript, served by GitHub Pages.

## What shoppers can do
- Browse the collection: herbs, essential oil notes, crystals, and who each scent suits
- Pick a scent and size (小杯 55 g / 大杯 140 g). Focus is a small-cup trial for now
- Add candles or the four-scent Discovery Set to the cart
- Check out with their name, phone and address. This creates an order number, and they send the order to the shop on WhatsApp
- Look up orders they placed on the same device (查询订单)

## Settings
Change the settings in **`config.js`**:

| Setting | What it does |
|---|---|
| `prices.small` / `prices.large` | Price per candle |
| `setPrice` | Price of the four-cup Discovery Set |
| `whatsapp` | The number orders are sent to (country code + number, digits only, e.g. `60123456789`). If it's left empty, shoppers get a "copy order" button instead |
| `email`, `instagram` | Optional footer contact links |
| `announcement` | Text in the top bar |

Product copy (hexagram, wishes, scent impressions, herbs) is in the `PRODUCTS` list at the top of `app.js`.

## Files
- `index.html`: page structure
- `styles.css`: layout and the colour palette from the candle sheet (rose `#985C70`, lavender `#74618C`, amber `#9B6625`, teal `#416F64`, cream `#F0EBE4`)
- `app.js`: product data, candle illustrations (drawn in SVG), cart, checkout and order lookup
- `assets/labels/`: the 45 mm cup-bottom label artwork
- `assets/photos/`: product photos (placeholders). Replace `harmony.jpg`, `rest.jpg`, `abundance.jpg` and `focus.jpg` with real photos, plus the `-top.jpg` close-ups, keeping the same file names
