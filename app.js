/* Into Starlight — storefront logic (no build step, no dependencies) */
(function () {
  "use strict";
  const CFG = window.SHOP_CONFIG || {};
  const CUR = CFG.currency || "RM";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  let LANG = (() => {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q === "en" || q === "zh") return q;
      return localStorage.getItem("is_lang") || "zh";
    } catch (e) { return "zh"; }
  })();
  const T = (zh, en) => (LANG === "en" ? en : zh);
  const F = (p, k) => (LANG === "en" && p.en_ && p.en_[k] !== undefined ? p.en_[k] : p[k]);
  const fullName = (p) => T(`${p.zh} ${p.en}`, p.en);

  /* ---------------- Tracking (Meta Pixel / Google Analytics 4) ----------------
     Loads only when an ID is set in config.js AND the visitor accepts the cookie notice. */
  const TRACK = { meta: (CFG.metaPixelId || "").trim(), ga: (CFG.ga4Id || "").trim(), on: false };
  const consentKey = "is_consent";
  function loadTrackers() {
    if (TRACK.on || (!TRACK.meta && !TRACK.ga)) return;
    TRACK.on = true;
    if (TRACK.meta) {
      /* Meta Pixel base code */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", TRACK.meta);
      window.fbq("track", "PageView");
    }
    if (TRACK.ga) {
      const g = document.createElement("script"); g.async = true; g.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(TRACK.ga)}`; document.head.appendChild(g);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", TRACK.ga);
    }
  }
  // name: Meta standard event; ga: GA4 event name; data: { value, items: [{id, name, price, qty}] }
  function track(name, ga, data = {}) {
    if (!TRACK.on) return;
    const items = data.items || [];
    try {
      if (TRACK.meta && window.fbq && name) {
        const p = { currency: "MYR", content_type: "product" };
        if (data.value != null) p.value = data.value;
        if (items.length) { p.content_ids = items.map((i) => i.id); p.contents = items.map((i) => ({ id: i.id, quantity: i.qty || 1 })); p.num_items = items.reduce((n, i) => n + (i.qty || 1), 0); }
        window.fbq("track", name, p);
      }
      if (TRACK.ga && window.gtag && ga) {
        const params = Object.assign({}, data.extra || {});
        if (data.value != null) { params.currency = "MYR"; params.value = data.value; }
        if (items.length) params.items = items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.qty || 1 }));
        window.gtag("event", ga, params);
      }
    } catch (e) { /* never let tracking break the shop */ }
  }
  const SHIP = Object.assign({ west: 0, east: 0, freeFrom: 0 }, CFG.shipping || {});
  const money = (n) => `${CUR} ${Number(n).toFixed(Number.isInteger(n) ? 0 : 2)}`;

  /* ---------------- Product data (from the candle sheet) ---------------- */
  const PRODUCTS = [
    {
      id: "harmony", zh: "清静", en: "Harmony", code: "H3",
      c: "#985C70", soft: "#F8ECF0", label: "assets/labels/harmony.png",
      gua: "地天泰", guaQuote: "天地交，泰。", guaLines: [0, 0, 0, 1, 1, 1],
      lines: ["地天通泰，磁场澄净。", "草本相伴，寄寓一份由外而内的守护。"],
      intents: ["净化空间，舒缓不安。", "守护一方，心有所安。", "心生爱意，学会接纳。"],
      wish: "愿你在这一方清静之中，感受到被守护的安心，让爱与接纳在心中自然生长，回归内在的平衡与和谐。",
      scent: "薰衣草的柔和花香，轻轻绕在雪松与檀香的木香里。",
      herbs: ["艾草", "玫瑰", "岩兰草", "甘草"],
      intro: "安顿空间",
      en_: {
        gua: "Tai · Peace (Earth over Heaven)", guaQuote: "Heaven and earth unite: Peace.",
        lines: ["Earth and heaven in harmony; the space made clear.", "Herbs keep you company, a protection that moves from the outside in."],
        intents: ["Purify the space, ease unease.", "Guard your corner of the world; let the heart rest.", "Let love grow, and learn to accept."],
        wish: "May you, in this quiet space, feel the comfort of being protected, and let love and acceptance grow naturally within, returning to your inner balance and harmony.",
        scent: "The soft floral note of lavender, curling gently through the woods of cedar and sandalwood.",
        herbs: ["Mugwort", "Rose", "Vetiver", "Licorice root"]
      },
      chips: ["#A57CC0", "#86C2A2", "#ECE6F2", "#D597A9", "#F0CF77", "#92B8DB", "#DB8C7D"],
      herbsC: ["#7C8B4E", "#C25A70", "#A8946A", "#E39A52"]
    },
    {
      id: "rest", zh: "晚安", en: "Rest", code: "R4-B",
      c: "#74618C", soft: "#F2EEF7", label: "assets/labels/rest.png",
      gua: "地雷复", guaQuote: "雷在地中，复。", guaLines: [0, 0, 0, 0, 0, 1],
      lines: ["一阳来复，夜养其根。", "草本相伴，寄寓一段由松至静的过程。"],
      intents: ["放松身心，舒缓不安。", "感受安稳，温柔安抚。", "心神安宁，安然入眠。"],
      wish: "愿你在柔和的烛光与草本的安抚中，卸下一日的疲惫，放下心中的牵挂，在安心与宁静中沉沉睡去，迎接明日的新生。",
      scent: "薰衣草与橙花交织，温暖的雪松下，隐约透出一缕泥土气息。",
      herbs: ["薰衣草", "洋甘菊", "岩兰草"],
      note: "请在睡前熄灭蜡烛。",
      intro: "静养身心",
      en_: {
        gua: "Fu · Return (Earth over Thunder)", guaQuote: "Thunder within the earth: Return.",
        lines: ["One yang line returns; the night nourishes its roots.", "Herbs keep you company, a passage from release to stillness."],
        intents: ["Relax body and mind, ease unease.", "Feel steady, gently soothed.", "Settle the spirit, and drift into sleep."],
        wish: "May you, in soft candlelight and the comfort of herbs, set down the day's weariness and the worries you carry, sink into deep sleep in peace and quiet, and greet tomorrow renewed.",
        scent: "Lavender woven with neroli; beneath warm cedar, a faint breath of earth.",
        herbs: ["Lavender", "Chamomile", "Vetiver"],
        note: "Please put the candle out before you sleep."
      },
      chips: ["#8E6BB4", "#B79DD3", "#2F4C9F", "#3F60BC", "#CDBDE3", "#6E55A0"],
      herbsC: ["#8C78B8", "#E7CF84", "#D98A3D", "#B5876B"]
    },
    {
      id: "focus", zh: "聚神", en: "Focus", code: "F9", trial: true,
      c: "#416F64", soft: "#EAF3F0", label: "assets/labels/focus.png",
      gua: "艮为山", guaQuote: "兼山，艮。", guaLines: [1, 0, 0, 1, 0, 0],
      lines: ["山静心定，神凝意专。", "草本相伴，寄寓一份由定而明的力量。"],
      intents: ["断除杂念，收摄心神。", "醒脑凝神，专注当下。", "稳定思绪，内在自明。"],
      wish: "愿你在纷繁的日常中，寻得一份如山的沉稳，让思绪在安定中渐渐清晰，让内在的直觉自然浮现。",
      scent: "柠檬的明亮衬着迷迭香的清新，一丝薄荷微凉，落在沉静的木香里。",
      herbs: ["迷迭香", "岩兰草", "广藿香"],
      intro: "凝聚心神",
      en_: {
        gua: "Gen · Keeping Still (Mountain over Mountain)", guaQuote: "Mountains joined: Keeping Still.",
        lines: ["Still as the mountain, the mind settles and the spirit gathers.", "Herbs keep you company, a strength that turns stillness into clarity."],
        intents: ["Cut through distraction, gather your mind.", "Wake the mind, stay with the present.", "Steady your thoughts; let clarity come from within."],
        wish: "May you find, amid the busyness of daily life, a mountain-like calm, so your thoughts grow clearer as they settle, and your inner intuition rises naturally.",
        scent: "Bright lemon against fresh rosemary, a cool touch of mint, settling into quiet woods.",
        herbs: ["Rosemary", "Vetiver", "Patchouli"]
      },
      chips: ["#8DCBB3", "#B79CD8", "#E5F1EC", "#73A9CB", "#A07FC2", "#5FAE95"],
      herbsC: ["#6E8B4E", "#8A6A45", "#A7B86A", "#B5876B"]
    },
    {
      id: "abundance", zh: "丰盛", en: "Abundance", code: "F1",
      c: "#9B6625", soft: "#FAF1E5", label: "assets/labels/abundance.png",
      gua: "火天大有", guaQuote: "火在天上，大有。", guaLines: [1, 0, 1, 1, 1, 1],
      lines: ["如日中天，光照万物。", "三味草本，寄寓三重祝愿。"],
      intents: ["广结善缘，迎来机遇。", "思绪清明，明辨取舍。", "财富扎根，长久丰盈。"],
      wish: "愿你在人与人的相遇中遇见契机，于纷繁的选择中看清方向，让每一份耕耘所得的财富，都能扎根、累积，长久丰盈。",
      scent: "佛手柑为沉稳的雪松添了一抹明亮，檀香与岩兰草留下温润的余韵。",
      herbs: ["桂花", "迷迭香", "岩兰草"],
      intro: "走向丰盛",
      en_: {
        gua: "Da You · Great Possession (Fire over Heaven)", guaQuote: "Fire in the heavens: Great Possession.",
        lines: ["Like the sun at its height, its light falls on all things.", "Three herbs, three blessings."],
        intents: ["Make good connections, welcome opportunity.", "Think clearly, choose wisely.", "Let wealth take root, and abundance last."],
        wish: "May you meet opportunity in the people you encounter, see your direction clearly among many choices, and may every fortune earned through your work take root, grow and last.",
        scent: "Bergamot lends a touch of brightness to steady cedar; sandalwood and vetiver leave a warm, gentle finish.",
        herbs: ["Osmanthus", "Rosemary", "Vetiver"]
      },
      chips: ["#E8B544", "#F4D47F", "#7B4A21", "#5B3517", "#F8E8B4", "#A5652B"],
      herbsC: ["#E9A23B", "#6E8B4E", "#C98A3A", "#B5876B"]
    }
  ];
  // Hexagram glyph: lines listed top to bottom, 1 = solid (阳), 0 = broken (阴)
  const guaSVG = (p, w = 72) => `<svg class="gua" viewBox="0 0 72 60" width="${w}" aria-label="${F(p, "gua")}" role="img">${p.guaLines.map((l, i) => {
    const y = i * 10 + 1;
    return l ? `<rect x="0" y="${y}" width="72" height="5.5" fill="${p.c}"/>` : `<rect x="0" y="${y}" width="31" height="5.5" fill="${p.c}"/><rect x="41" y="${y}" width="31" height="5.5" fill="${p.c}"/>`;
  }).join("")}</svg>`;
  PRODUCTS.forEach((p) => { p.photo = `assets/photos/${p.id}.jpg`; p.top = `assets/photos/${p.id}-top.jpg`; });
  const P = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const SIZES = {
    small: { zh: "小杯", en: "Small", g: "55 g", note: "初次尝试 · 送礼 · 小空间", noteEn: "First try · gifts · small spaces" },
    large: { zh: "大杯", en: "Large", g: "140 g", note: "日常长期使用 · 客厅卧室", noteEn: "Everyday use · living room & bedroom" }
  };
  const priceOf = (size) => (CFG.prices || {})[size] || 0;
  const sizesFor = (p) => (p.trial ? ["small"] : ["small", "large"]);

  /* ---------------- Icons ---------------- */
  const ICON = {
    candle: '<svg viewBox="0 0 32 32"><path d="M9 13h14v14a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z"/><path d="M9 13c0 1.5 3 2.5 7 2.5s7-1 7-2.5"/><path d="M16 12.5V9"/><path d="M16 3c1.8 2 2.4 3.2 2.4 4.2A2.4 2.4 0 0 1 16 9.6a2.4 2.4 0 0 1-2.4-2.4C13.6 6.2 14.2 5 16 3z"/></svg>',
    leaf: '<svg viewBox="0 0 32 32"><path d="M6 26C6 13 14 6 27 5c0 13-7 21-20 21z"/><path d="M6 26c5-7 10-11 15-14"/></svg>',
    drop: '<svg viewBox="0 0 32 32"><path d="M16 4s-8 9.5-8 15a8 8 0 0 0 16 0c0-5.5-8-15-8-15z"/><path d="M12.5 20.5a3.5 3.5 0 0 0 3.5 3.5"/></svg>',
    crystal: '<svg viewBox="0 0 32 32"><path d="M10 6h12l5 7-11 14L5 13z"/><path d="M5 13h22M13 6l-2 7 5 14 5-14-2-7"/></svg>',
    herb: '<svg viewBox="0 0 32 32"><path d="M16 29V10"/><path d="M16 18c-5 0-8-3-8-8 5 0 8 3 8 8zM16 14c4 0 7-2.5 7-7-4 0-7 2.5-7 7z"/></svg>',
    home: '<svg viewBox="0 0 72 72"><path d="M10 34 36 12l26 22"/><path d="M17 29v30h38V29"/><path d="M30 59V44h12v15"/><path class="acc" d="M50 8l1.4 3.6L55 13l-3.6 1.4L50 18l-1.4-3.6L45 13l3.6-1.4z"/></svg>',
    book: '<svg viewBox="0 0 72 72"><path d="M8 18c9-3 19-3 28 3 9-6 19-6 28-3v38c-9-3-19-3-28 3-9-6-19-6-28-3z"/><path d="M36 21v38"/><path class="acc" d="M36 4c2.5 2.8 3.4 4.5 3.4 6a3.4 3.4 0 0 1-6.8 0c0-1.5.9-3.2 3.4-6z"/></svg>',
    gift: '<svg viewBox="0 0 72 72"><rect x="12" y="26" width="48" height="12" rx="2"/><path d="M16 38v22h40V38"/><path d="M36 26v34"/><path class="acc" d="M36 26c-4-8-14-12-14-5 0 4 6 5 14 5zM36 26c4-8 14-12 14-5 0 4-6 5-14 5z"/></svg>'
  };
  const fillIcons = (root = document) => $$("[data-icon]", root).forEach((el) => (el.innerHTML = ICON[el.dataset.icon] || ""));

  /* ---------------- Drawing helpers ---------------- */
  let UID = 0;
  function rng(seed) {
    let a = 0; for (const ch of String(seed)) a = (a * 31 + ch.charCodeAt(0)) >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const star4 = (x, y, r, fill) => `<path d="M${x} ${y - r}C${x + r * .18} ${y - r * .18} ${x + r * .18} ${y - r * .18} ${x + r} ${y}C${x + r * .18} ${y + r * .18} ${x + r * .18} ${y + r * .18} ${x} ${y + r}C${x - r * .18} ${y + r * .18} ${x - r * .18} ${y + r * .18} ${x - r} ${y}C${x - r * .18} ${y - r * .18} ${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${fill}"/>`;
  const goldDefs = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#F3D58F"/><stop offset=".42" stop-color="#C9974A"/><stop offset=".72" stop-color="#94601F"/><stop offset="1" stop-color="#D7AA5C"/></linearGradient>`;

  // Brand mark (circle, star, flame, three 乾 lines) drawn inside a 100x100 box
  function markShapes(g) {
    const arc = (a0, a1, r = 37) => {
      const p = (a) => [50 + r * Math.cos(a * Math.PI / 180), 47 + r * Math.sin(a * Math.PI / 180)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `<path d="M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" fill="none" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/>`;
    };
    return [
      arc(-76, -9), arc(9, 62), arc(118, 171), arc(189, 256),
      `<path d="M83 47h8M9 47h8" stroke="${g}" stroke-width="1.5" stroke-linecap="round"/>`,
      `<circle cx="80" cy="47" r="1.7" fill="${g}"/><circle cx="20" cy="47" r="1.7" fill="${g}"/>`,
      star4(50, 9, 8, g), star4(27, 27, 2.6, g), star4(73, 25, 2.2, g), star4(76, 64, 1.8, g), star4(25, 64, 1.6, g),
      `<path d="M50 17c6.5 9 17 15.5 17 30.5 0 10.5-7 18.5-17 18.5s-17-7.5-17-17c0-8.5 6-12.5 8.5-21 3 5 4.4 8.6 5.6 11.4 1.4-8.8.4-15.3 2.9-22.4z" fill="${g}"/>`,
      `<path d="M51.5 39c5 6.6 8 10.7 7 17-.8 5-4.4 7.6-8.5 7.6-4.4 0-7.5-3-7.5-7.3 0-5 5.5-8 9-17.3z" fill="#FFF8EA" opacity=".55"/>`,
      `<path d="M43 47c-3.5 4-5 7.2-4.6 11.2" stroke="#FFF8EA" stroke-width="1.2" fill="none" opacity=".5" stroke-linecap="round"/>`,
      `<rect x="32" y="69" width="36" height="3.6" rx="1.8" fill="${g}"/><rect x="32" y="75.5" width="36" height="3.6" rx="1.8" fill="${g}"/><rect x="32" y="82" width="36" height="3.6" rx="1.8" fill="${g}"/>`
    ].join("");
  }
  function logoSVG() {
    const id = "lg" + ++UID;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>${goldDefs(id)}</defs>${markShapes(`url(#${id})`)}</svg>`;
  }

  function surfaceBits(p, cx, cy, rx, ry, count, rand, sc = 1) {
    let s = "";
    for (let i = 0; i < count * 0.55; i++) { // herb slivers
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * .92;
      const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      const len = (4 + rand() * 9) * sc, ang = rand() * Math.PI;
      const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2 * (ry / rx + .25);
      s += `<path d="M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}" stroke="${p.herbsC[i % p.herbsC.length]}" stroke-width="${(1.3 + rand() * 1.2) * sc}" stroke-linecap="round" opacity=".9"/>`;
    }
    for (let i = 0; i < count; i++) { // crystal chips
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * .9;
      const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      const r = (2.4 + rand() * (i < 3 ? 6 : 3.4)) * sc, n = 5 + Math.floor(rand() * 2);
      const flat = ry / rx * 1.6 + .2;
      let pts = [];
      for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2 + rand() * .6; const rr = r * (.7 + rand() * .45); pts.push(`${(x + Math.cos(t) * rr).toFixed(1)},${(y + Math.sin(t) * rr * flat).toFixed(1)}`); }
      const col = p.chips[Math.floor(rand() * p.chips.length)];
      s += `<polygon points="${pts.join(" ")}" fill="${col}" stroke="rgba(0,0,0,.12)" stroke-width=".4"/>`;
      s += `<ellipse cx="${(x - r * .25).toFixed(1)}" cy="${(y - r * .25 * flat).toFixed(1)}" rx="${(r * .32).toFixed(1)}" ry="${(r * .18 * flat + .3).toFixed(1)}" fill="#fff" opacity=".55"/>`;
    }
    return s;
  }

  function flameSVG(x, y, s = 1) {
    const id = "fl" + ++UID;
    return `<g transform="translate(${x} ${y}) scale(${s})"><defs><radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE6A8" stop-opacity=".85"/><stop offset="1" stop-color="#FFC56B" stop-opacity="0"/></radialGradient><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F59B3A"/><stop offset=".35" stop-color="#FFD46E"/><stop offset="1" stop-color="#FFF7DA"/></linearGradient></defs>
      <circle class="flame-glow" cx="0" cy="-12" r="26" fill="url(#${id}g)"/>
      <g class="flame"><path d="M0 -30C5 -20 8 -13 8 -7.5 8 -2.6 4.4 0 0 0-4.4 0-8-2.6-8-7.5-8-13-5-20 0-30z" fill="url(#${id})"/><path d="M0 -12C2 -8 3 -5.5 3 -3.6 3 -1.6 1.6-.4 0-.4s-3-1.2-3-3.2C-3-5.5-2-8 0-12z" fill="#6E8FD6" opacity=".55"/></g></g>`;
  }

  // Front view of a frosted tumbler candle. viewBox 0 0 200 240
  function candleSVG(p, o = {}) {
    const u = "c" + ++UID, rand = rng(p.id + (o.seed || ""));
    const attrs = o.attrs || "";
    const bits = surfaceBits(p, 100, 59, 67, 13, o.chips || 34, rand, 1.15);
    return `<svg viewBox="0 0 200 240" ${attrs} aria-hidden="true"><defs>
      ${goldDefs(u + "g")}
      <linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFCF6"/><stop offset="1" stop-color="#F3EADF"/></linearGradient>
      <linearGradient id="${u}f" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".12" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#fff" stop-opacity=".1"/><stop offset=".9" stop-color="#D9CFC6" stop-opacity=".28"/><stop offset="1" stop-color="#CFC3B9" stop-opacity=".45"/></linearGradient>
      <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#EEE6DD" stop-opacity=".8"/></linearGradient>
      <clipPath id="${u}s"><ellipse cx="100" cy="59" rx="75" ry="15.5"/></clipPath>
    </defs>
    <ellipse cx="100" cy="229" rx="82" ry="8" fill="rgba(70,40,40,.14)"/>
    <ellipse cx="100" cy="34" rx="80" ry="17" fill="#F4EFEA" stroke="#E2D8CF" stroke-width="1"/>
    <path d="M24.6 59L31 208Q32 220 45 220L155 220Q168 220 169 208L175.4 59Z" fill="url(#${u}w)"/>
    <ellipse cx="100" cy="59" rx="75" ry="15.5" fill="#FCF7EF"/>
    <g clip-path="url(#${u}s)">${bits}</g>
    <rect x="98.6" y="${o.lit ? 49 : 46}" width="2.8" height="${o.lit ? 10 : 13}" rx="1.2" fill="${o.lit ? "#3B2A22" : "#EDE3D2"}" stroke="#CBBBA3" stroke-width=".5"/>
    <path d="M20 34A80 17 0 0 0 180 34L172 210Q171 224 156 224L44 224Q29 224 28 210Z" fill="url(#${u}f)"/>
    <path d="M20 34A80 17 0 0 0 180 34L172 210Q171 224 156 224L44 224Q29 224 28 210Z" fill="rgba(255,255,255,.28)"/>
    <path d="M29 196L172.6 196 172 210Q171 224 156 224L44 224Q29 224 28 210Z" fill="url(#${u}b)"/>
    <path d="M20 34A80 17 0 0 0 180 34L172 210Q171 224 156 224L44 224Q29 224 28 210Z" fill="none" stroke="rgba(190,176,164,.55)" stroke-width="1"/>
    <ellipse cx="100" cy="34" rx="80" ry="17" fill="none" stroke="#fff" stroke-width="2.2"/>
    <ellipse cx="100" cy="34" rx="80" ry="17" fill="none" stroke="rgba(170,155,140,.5)" stroke-width=".7"/>
    <path d="M34 66L39 200" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/>
    <g transform="translate(60 100) scale(.8)">${markShapes(`url(#${u}g)`)}</g>
    <text x="100" y="${o.noWord ? 0 : 196}" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="600" font-size="13.5" letter-spacing="1.3" fill="url(#${u}g)">${o.noWord ? "" : "INTO STARLIGHT"}</text>
    ${o.lit ? flameSVG(100, 50, o.flameScale || 1) : ""}
    </svg>`;
  }

  // Top-down view of the wax surface. viewBox 0 0 200 200
  function topSVG(p, o = {}) {
    const u = "t" + ++UID, rand = rng(p.id + "top");
    return `<svg viewBox="0 0 200 200" ${o.attrs || ""} aria-hidden="true"><defs><radialGradient id="${u}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FFFCF5"/><stop offset="1" stop-color="#F1E7DA"/></radialGradient><clipPath id="${u}c"><circle cx="100" cy="100" r="80"/></clipPath></defs>
      <circle cx="100" cy="104" r="94" fill="rgba(70,40,40,.12)"/>
      <circle cx="100" cy="100" r="92" fill="#F3EEE9" stroke="#fff" stroke-width="3"/>
      <circle cx="100" cy="100" r="82" fill="none" stroke="rgba(170,155,140,.4)"/>
      <circle cx="100" cy="100" r="80" fill="url(#${u})"/>
      <g clip-path="url(#${u}c)">${surfaceBits(p, 100, 100, 74, 74, 70, rand, 1.25)}</g>
      <circle cx="100" cy="100" r="3.2" fill="#EDE3D2" stroke="#CBBBA3"/>
      <path d="M100 100l5-4" stroke="#CBBBA3" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }

  /* ---------------- Static sections ---------------- */
  $$("[data-logo]").forEach((el) => (el.innerHTML = logoSVG()));
  fillIcons();
  $("#year").textContent = new Date().getFullYear();

  // hero sparkle stars
  (() => {
    $$(".hero-stars").forEach((box, k) => {
      const r = rng("stars" + k);
      for (let i = 0; i < 26; i++) {
        const s = document.createElement("i");
        s.textContent = "✦";
        s.style.cssText = `left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;font-size:${(6 + r() * 10).toFixed(0)}px;animation-delay:${(r() * 4).toFixed(2)}s`;
        box.appendChild(s);
      }
    });
  })();

  // split 1 visual
  (() => {
    const m = $("#splitCandle");
    m.classList.remove("media-cream"); m.classList.add("photo");
    m.innerHTML = `<img src="${P.abundance.photo}" alt="丰盛 Abundance" loading="lazy"><img class="sticker" src="${P.abundance.label}" alt="" loading="lazy">`;
  })();

  // collection: tabs + cards
  function renderCollection() {
    $("#collTabs").innerHTML = PRODUCTS.map((p) => `<a href="#s-${p.id}" style="--c:${p.c}">${T(p.zh, p.en)}</a>`).join("");
    $("#collGrid").innerHTML = PRODUCTS.map((p) => `
    <article class="card reveal in" id="s-${p.id}" style="--c:${p.c};--c-soft:${p.soft}">
      ${p.trial ? `<span class="badge">${T("小杯试作", "Small-cup trial")}</span>` : ""}
      ${guaSVG(p)}
      <h3>${T(`${p.zh} <em>${p.en}</em>`, `${p.en} <em>${p.zh}</em>`)}</h3>
      <p class="gua-line">${F(p, "gua")}<span>${T(`「${p.guaQuote}」`, `“${F(p, "guaQuote")}”`)}</span></p>
      <p class="c-lines">${F(p, "lines").join("<br>")}</p>
      <hr>
      <p class="c-intents">${F(p, "intents").join("<br>")}</p>
      <hr>
      <p class="c-wish">${F(p, "wish")}</p>
      <hr>
      <dl class="c-facts"><dt>${T("香气印象", "Scent impression")}</dt><dd>${F(p, "scent")}</dd><dt>${T("选用草本", "Herbs used")}</dt><dd>${F(p, "herbs").join(T("、", ", "))}</dd></dl>
      ${p.note ? `<p class="c-note">${F(p, "note")}</p>` : ""}
      <button class="pick" data-pick="${p.id}">${T(`选购${p.zh}`, `Shop ${p.en}`)} · ${T(`${money(priceOf("small"))} 起`, `from ${money(priceOf("small"))}`)}</button>
    </article>`).join("");
    $$("[data-pick]").forEach((b) => b.addEventListener("click", () => { select(b.dataset.pick); $("#shop").scrollIntoView({ behavior: "smooth" }); }));
  }

  /* ---------------- Buy box ---------------- */
  const state = { pid: "harmony", size: "small", qty: 1, view: "photo", tab: "scent" };
  const VIEWS = [["photo", "产品照", "Photo"], ["top", "蜡面细节", "Wax top"], ["front", "插画", "Illustration"], ["label", "杯底标签", "Label"]];

  function stageHTML(p, v) {
    if (v === "label") return `<img class="label-view" src="${p.label}" alt="${p.en} label">`;
    if (v === "photo") return `<img class="photo-view" src="${p.photo}" alt="${fullName(p)}">`;
    if (v === "top") return `<img class="photo-view" src="${p.top}" alt="${fullName(p)} · ${T("蜡面细节", "wax top")}">`;
    return candleSVG(p, { lit: v === "lit", chips: 34, attrs: 'class="big-candle"' });
  }
  function renderGallery() {
    const p = P[state.pid], stage = $("#stage");
    stage.style.setProperty("--c", p.c); stage.style.setProperty("--c-soft", p.soft);
    stage.classList.toggle("photo", state.view === "photo" || state.view === "top");
    stage.innerHTML = `<span class="tag">${T(`${p.zh} · ${p.en}`, p.en)}</span>` + stageHTML(p, state.view);
    $("#thumbs").innerHTML = VIEWS.map(([v, zh, en]) => `<button role="tab" aria-selected="${v === state.view}" aria-label="${T(zh, en)}" data-view="${v}" style="background:${p.soft}">${v === "label" ? `<img src="${p.label}" alt="">` : v === "photo" ? `<img src="${p.photo}" alt="">` : v === "top" ? `<img src="${p.top}" alt="">` : candleSVG(p, { lit: true, chips: 20 })}</button>`).join("");
    $$("#thumbs [data-view]").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; renderGallery(); }));
  }
  function renderTab() {
    const p = P[state.pid];
    $$(".tab-head button").forEach((b) => b.classList.toggle("active", b.dataset.tab === state.tab));
    let h = "";
    if (state.tab === "scent") h = `<p class="who">${F(p, "scent")}</p>`;
    if (state.tab === "herbs") h = F(p, "herbs").map((n) => `<div class="note-row"><span class="dot"></span><span><b>${n}</b></span><span></span></div>`).join("");
    if (state.tab === "gua") h = `<div class="gua-tab">${guaSVG(p, 54)}<p class="who"><b>${F(p, "gua")}</b>${T(`「${p.guaQuote}」`, `“${F(p, "guaQuote")}”`)}<br>${F(p, "lines").join("<br>")}</p></div>`;
    $("#tabBody").innerHTML = h;
  }
  function renderBuy() {
    const p = P[state.pid], box = $(".buybox");
    if (!sizesFor(p).includes(state.size)) state.size = "small";
    box.style.setProperty("--pc", p.c); box.style.setProperty("--pc-soft", p.soft);
    $("#pCode").innerHTML = `${guaSVG(p, 22)}${F(p, "gua")}　${T(`「${p.guaQuote}」`, `“${F(p, "guaQuote")}”`)}`;
    $("#pTrial").hidden = !p.trial; $("#pTrial").textContent = T("小杯试作", "Small-cup trial");
    $("#pZh").textContent = T(p.zh, p.en); $("#pEn").textContent = T(p.en, p.zh);
    $("#pPrice").textContent = money(priceOf(state.size));
    $("#pPriceNote").textContent = `${T(SIZES[state.size].zh, SIZES[state.size].en)} ${SIZES[state.size].g}`;
    $("#pTagline").textContent = F(p, "lines")[0];
    $("#pBullets").innerHTML = F(p, "intents").map((t) => `<li>${t}</li>`).join("");
    $("#scentName").textContent = fullName(p);
    $("#swatches").innerHTML = PRODUCTS.map((q) => `<button class="swatch" role="radio" aria-checked="${q.id === p.id}" aria-label="${fullName(q)}" style="--c:${q.c};--c-soft:${q.soft}" data-scent="${q.id}"><span>${T(q.zh, q.en)}</span></button>`).join("");
    $$("[data-scent]").forEach((b) => b.addEventListener("click", () => select(b.dataset.scent)));
    $("#sizes").innerHTML = Object.entries(SIZES).map(([k, s]) => {
      const off = !sizesFor(p).includes(k);
      return `<button class="size" role="radio" aria-checked="${k === state.size}" data-size="${k}" ${off ? "disabled" : ""}>
        ${k === "large" && !off ? `<span class="flag">${T("更耐用", "Lasts longer")}</span>` : ""}
        <span class="radio"></span><span><b>${T(s.zh, s.en)} · ${s.g}</b><small>${off ? T("聚神目前为小杯试作，大杯即将推出", "Focus is a small-cup trial for now; the large cup is coming soon") : T(s.note, s.noteEn)}</small></span>
        <span class="sp">${off ? "—" : money(priceOf(k))}</span></button>`;
    }).join("");
    $$("[data-size]").forEach((b) => b.addEventListener("click", () => { if (b.disabled) return; state.size = b.dataset.size; renderBuy(); }));
    $("#pQuote").innerHTML = `${F(p, "wish")}${p.note ? `<small>${F(p, "note")}</small>` : ""}`;
    renderTab();
  }
  function select(id, silent) {
    state.pid = id; state.view = "photo"; renderGallery(); renderBuy();
    if (!silent) track("ViewContent", "view_item", { value: priceOf(state.size), items: [{ id: `${id}-${state.size}`, name: P[id].en, price: priceOf(state.size), qty: 1 }] });
  }
  $$(".tab-head button").forEach((b) => b.addEventListener("click", () => { state.tab = b.dataset.tab; renderTab(); }));
  const qtyInput = $("#qty");
  const setQty = (n) => { state.qty = Math.max(1, Math.min(20, n || 1)); qtyInput.value = state.qty; };
  $("#qMinus").addEventListener("click", () => setQty(state.qty - 1));
  $("#qPlus").addEventListener("click", () => setQty(state.qty + 1));
  qtyInput.addEventListener("change", () => setQty(parseInt(qtyInput.value, 10)));
  $("#addCart").addEventListener("click", () => { addToCart(state.pid, state.size, state.qty); toast(`${T("已加入购物车", "Added to cart")} · ${fullName(P[state.pid])} ${T(SIZES[state.size].zh, SIZES[state.size].en)} × ${state.qty}`); });
  $("#buyNow").addEventListener("click", () => { addToCart(state.pid, state.size, state.qty, true); openCheckout(); });

  // Discovery set
  function renderSet() {
    const full = priceOf("small") * PRODUCTS.length, sp = CFG.setPrice || full;
    $("#setCard").innerHTML = `
      <div class="set-art">${PRODUCTS.map((p) => `<img src="${p.top}" alt="${fullName(p)}">`).join("")}</div>
      <div><h3>${T("四大系列小杯组合 <small>The Discovery Set</small>", "The Discovery Set <small>四大系列小杯组合</small>")}</h3>
      <p>${T("清静、晚安、聚神、丰盛各一杯（小杯 55 g）。送给自己，也送给心中惦念的人。", "One small cup (55 g) each of Harmony, Rest, Focus and Abundance. For yourself, and for the people you hold dear.")}</p></div>
      <div class="set-buy"><p>${sp < full ? `<span class="set-was">${money(full)}</span>` : ""}<span class="set-price">${money(sp)}</span></p>
      <button class="btn btn-dark" id="addSet" style="margin-top:8px">${T("加入购物车", "Add to cart")}</button></div>`;
    $("#addSet").addEventListener("click", () => { addToCart("set", "small", 1); toast(T("已加入购物车 · 四大系列小杯组合", "Added to cart · The Discovery Set")); });
  }

  /* ---------------- FAQ ---------------- */
  const FAQ = [
    ["什么是药材能量蜡烛？", "融合东方中草药智慧与西方植物精油，以天然大豆蜡为载体，结合水晶的传统能量寓意，融入《易经》的卦象与哲理。在烛光、草本与香气的相互呼应中，营造一个调频、转念与自我疗愈的空间。",
      "What is a herbal energy candle?", "It brings together the wisdom of Eastern herbal medicine and Western plant essential oils, carried in natural soy wax, joined with the traditional meanings of crystals and the hexagrams and philosophy of the I Ching. Where candlelight, herbs and fragrance answer one another, it creates a space to retune, shift your mindset and heal yourself."],
    ["四大系列该怎么选？", "清静（地天泰）安顿空间；晚安（地雷复）静养身心；聚神（艮为山）凝聚心神；丰盛（火天大有）走向丰盛。循着古老的东方智慧，寻找此刻与你心境相应的那一盏烛光。",
      "How do I choose between the four series?", "Harmony (Tai · Peace) settles your space; Rest (Fu · Return) rests body and mind; Focus (Gen · Keeping Still) gathers your focus; Abundance (Da You · Great Possession) walks you toward abundance. Following ancient Eastern wisdom, find the candlelight that answers your state of mind right now."],
    ["小杯和大杯有什么不同？", "小杯 55 g，大杯 140 g。聚神 Focus 目前为小杯试作款。",
      "What’s the difference between small and large?", "The small cup holds 55 g and the large cup 140 g. Focus is a small-cup trial for now."],
    ["点燃时要注意什么？", "第一次点燃时，请让表面的蜡完全融化至杯缘再熄灭。每次点燃前把烛芯修剪至约 5 mm。蜡面的草本或水晶若靠近火焰，请先用镊子轻轻移开。请勿让蜡烛在无人看管时燃烧，并远离儿童、宠物及易燃物。晚安系列请在睡前熄灭蜡烛。",
      "What should I know when lighting it?", "On the first burn, let the top layer of wax melt all the way to the edge before putting it out. Trim the wick to about 5 mm before each lighting. If herbs or crystals on the wax drift close to the flame, move them away gently with tweezers first. Never leave a burning candle unattended, and keep it away from children, pets and anything flammable. Please put the Rest candle out before you sleep."],
    ["如何下单与付款？", "选好系列和尺寸后加入购物车，填写联系方式与地址并提交。我们会通过 WhatsApp 与你确认订单与付款方式。",
      "How do I order and pay?", "Choose a series and size, add it to your cart, then fill in your contact details and address and submit. We’ll confirm your order and payment with you on WhatsApp."],
    ["运费怎么算？", `寄往西马（半岛）运费 ${money(SHIP.west)}，寄往东马（沙巴、砂拉越、纳闽）${money(SHIP.east)}。蜡烛金额满 ${money(SHIP.freeFrom)} 即享全马免运费。也可选择约定面交。礼品包装免费。`,
      "How much is shipping?", `${money(SHIP.west)} to Peninsular Malaysia and ${money(SHIP.east)} to East Malaysia (Sabah, Sarawak, Labuan). Orders of ${money(SHIP.freeFrom)} or more in candles ship free anywhere in Malaysia. You can also choose a meet-up. Gift wrap is free.`],
    ["可以作为礼物吗？", "一盏烛光，一份祝愿。送给自己，也送给心中惦念的人。下单时可在备注中写下送礼需求，我们会在确认订单时与你沟通。",
      "Can I send one as a gift?", "One candle, one wish. For yourself, and for the people you hold dear. Add your gift request in the order notes and we’ll talk it through when we confirm your order."],
    ["香气与卦象寓意", "香气描述为主观印象。草本与卦象承载传统寓意与美好祝愿，个人感受因人而异。",
      "About scents and hexagram meanings", "Scent descriptions are subjective impressions. The herbs and hexagrams carry traditional meanings and good wishes; each person’s experience is their own."]
  ];
  function renderFAQ() {
    $("#faqList").innerHTML = FAQ.map(([qz, az, qe, ae], i) => `
    <div class="qa"><button aria-expanded="false" aria-controls="ans${i}"><span class="qmark">?</span>${T(qz, qe)}<svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="ans" id="ans${i}" role="region"><div>${T(az, ae)}</div></div></div>`).join("");
    $$(".qa button").forEach((b) => b.addEventListener("click", () => {
      const qa = b.parentElement, open = !qa.classList.contains("open");
      qa.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
    }));
  }

  // Footer contact
  (() => {
    const links = [];
    if (CFG.whatsapp) links.push(`<a href="https://wa.me/${CFG.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`);
    if (CFG.instagram) links.push(`<a href="https://instagram.com/${CFG.instagram}" target="_blank" rel="noopener">Instagram</a>`);
    if (CFG.email) links.push(`<a href="mailto:${CFG.email}">${CFG.email}</a>`);
    $("#contactLinks").innerHTML = links.join("");
  })();

  /* ---------------- Cart ---------------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  let cart = store.get("is_cart", []);
  const itemPrice = (it) => (it.pid === "set" ? (CFG.setPrice || priceOf("small") * 4) : priceOf(it.size));
  const itemName = (it) => (it.pid === "set" ? T("四大系列小杯组合", "The Discovery Set") : fullName(P[it.pid]));
  const itemSub = (it) => (it.pid === "set" ? T("清静 · 晚安 · 聚神 · 丰盛 各 55 g", "Harmony · Rest · Focus · Abundance, 55 g each") : `${T(SIZES[it.size].zh, SIZES[it.size].en)} ${SIZES[it.size].g}`);
  const itemThumb = (it) => (it.pid === "set" ? PRODUCTS.map((p) => `<img src="${p.top}" alt="">`).join("") : `<img src="${P[it.pid].top}" alt="">`);
  const subtotal = () => cart.reduce((s, it) => s + itemPrice(it) * it.qty, 0);
  const count = () => cart.reduce((s, it) => s + it.qty, 0);

  function saveCart() { store.set("is_cart", cart); renderCart(); }
  function addToCart(pid, size, qty, silent) {
    { const price = pid === "set" ? (CFG.setPrice || priceOf("small") * 4) : priceOf(size);
      track("AddToCart", "add_to_cart", { value: price * qty, items: [{ id: `${pid}-${size}`, name: pid === "set" ? "Discovery Set" : P[pid].en, price, qty }] }); }
    const key = pid + ":" + size, ex = cart.find((i) => i.key === key);
    if (ex) ex.qty = Math.min(20, ex.qty + qty); else cart.push({ key, pid, size, qty });
    saveCart();
    const cc = $("#cartCount"); cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump");
  }
  function renderCart() {
    const n = count(), cc = $("#cartCount");
    cc.hidden = n === 0; cc.textContent = n;
    const body = $("#cartBody"), foot = $("#cartFoot");
    if (!cart.length) {
      body.innerHTML = `<div class="empty"><svg viewBox="0 0 64 64"><path d="M14 24h36l-3 32H17z"/><path d="M24 24v-5a8 8 0 0 1 16 0v5"/></svg>${T("购物车还是空的", "Your cart is empty")}<br><a href="#shop" data-close style="color:var(--rose);text-decoration:underline">${T("去挑一款蜡烛", "Find a candle")}</a></div>`;
      foot.innerHTML = ""; bindClose(body); return;
    }
    body.innerHTML = cart.map((it, i) => {
      const p = it.pid === "set" ? { soft: "#FAF1E5" } : P[it.pid];
      return `<div class="line-item"><div class="thumb${it.pid === "set" ? " grid" : ""}" style="--c-soft:${p.soft}">${itemThumb(it)}</div>
        <div><b>${itemName(it)}</b><small>${itemSub(it)} · ${money(itemPrice(it))}</small>
        <span class="mini-qty"><button aria-label="${T("减少", "Decrease")}" data-dec="${i}">−</button><span>${it.qty}</span><button aria-label="${T("增加", "Increase")}" data-inc="${i}">+</button></span></div>
        <div class="lp">${money(itemPrice(it) * it.qty)}<button class="rm" data-rm="${i}">${T("移除", "Remove")}</button></div></div>`;
    }).join("");
    foot.innerHTML = `${freeShipBarHTML()}${giftPanelHTML()}
      <div class="sum-row"><span>${T("小计", "Subtotal")}</span><span>${money(subtotal())}</span></div>
      ${gift.on && gift.wrap ? `<div class="sum-row"><span>${T("礼品包装", "Gift wrap")}</span><span>${wrapText()}</span></div>` : ""}
      <div class="sum-row"><span>${T("运费", "Shipping")}</span><span>${freeShip() ? T("免运费", "Free") : T(`西马 ${money(SHIP.west)} · 东马 ${money(SHIP.east)}`, `${money(SHIP.west)} Peninsular · ${money(SHIP.east)} East`)}</span></div>
      <div class="sum-row total"><span>${freeShip() ? T("合计", "Total") : T("合计（未含运费）", "Total (excl. shipping)")}</span><span>${money(orderTotal())}</span></div>
      <button class="btn btn-dark wide" id="toCheckout">${T("去结账", "Checkout")}</button>`;
    bindGiftPanel(foot);
    $$("[data-dec]", body).forEach((b) => b.addEventListener("click", () => { const it = cart[b.dataset.dec]; it.qty--; if (it.qty < 1) cart.splice(b.dataset.dec, 1); saveCart(); }));
    $$("[data-inc]", body).forEach((b) => b.addEventListener("click", () => { const it = cart[b.dataset.inc]; it.qty = Math.min(20, it.qty + 1); saveCart(); }));
    $$("[data-rm]", body).forEach((b) => b.addEventListener("click", () => { cart.splice(b.dataset.rm, 1); saveCart(); }));
    $("#toCheckout").addEventListener("click", openCheckout);
  }

  /* ---------------- Gift option ---------------- */
  let gift = Object.assign({ on: false, to: "", toPhone: "", msg: "", wrap: false, hidePrice: true }, store.get("is_gift", {}));
  const GIFT_MSG_MAX = 200;
  const wrapFee = () => (gift.on && gift.wrap && typeof CFG.giftWrapPrice === "number" ? CFG.giftWrapPrice : 0);
  const orderTotal = () => subtotal() + wrapFee();
  // Shipping: flat rate per region, free once the candles reach the threshold
  let region = store.get("is_region", "west");
  const freeShip = () => SHIP.freeFrom > 0 && subtotal() >= SHIP.freeFrom;
  const shipFee = (del = delivery) => (del !== "ship" || freeShip() ? 0 : (region === "east" ? SHIP.east : SHIP.west));
  const grandTotal = () => orderTotal() + shipFee();
  const wrapText = () => (CFG.giftWrapPrice === 0 ? T("免费", "Free") : typeof CFG.giftWrapPrice === "number" ? money(CFG.giftWrapPrice) : T("确认订单时告知", "Confirmed with your order"));
  const regionName = (r) => (r === "east" ? T("东马（沙巴、砂拉越、纳闽）", "East Malaysia (Sabah, Sarawak, Labuan)") : T("西马（半岛）", "Peninsular Malaysia"));
  function freeShipBarHTML() {
    if (!SHIP.freeFrom) return "";
    const sub = subtotal(), left = SHIP.freeFrom - sub, pct = Math.min(100, Math.round((sub / SHIP.freeFrom) * 100));
    return `<div class="ship-bar${left <= 0 ? " done" : ""}"><p>${left > 0
      ? T(`再买 <b>${money(left)}</b> 即享全马免运费`, `Add <b>${money(left)}</b> more for free shipping in Malaysia`)
      : T("✓ 已享全马免运费", "✓ You get free shipping in Malaysia")}</p><span class="ship-track"><span style="width:${pct}%"></span></span></div>`;
  }
  function setGift(patch, silent) {
    const was = gift.on;
    Object.assign(gift, patch);
    store.set("is_gift", gift);
    if (!was && gift.on) track(null, "gift_option_on", {});
    const pdp = $("#giftPdp"); if (pdp) pdp.checked = gift.on;
    if (!silent) renderCart();
  }
  function wrapLabel() {
    return CFG.giftWrapPrice === 0 ? T("免费", "free") : typeof CFG.giftWrapPrice === "number" ? `+ ${money(CFG.giftWrapPrice)}` : T("费用于确认订单时告知", "price confirmed on WhatsApp");
  }
  function giftPanelHTML() {
    return `<div class="gift-panel${gift.on ? " on" : ""}">
      <label class="gift-check"><input type="checkbox" id="giftOn" ${gift.on ? "checked" : ""}><span class="gc-box" aria-hidden="true"></span>
        <span class="gc-text"><b>${T("作为礼物送出", "Make it a gift")}</b><small>${T("附上祝福卡，可选礼品包装", "Add a card message, with optional gift wrap")}</small></span></label>
      <div class="gift-fields" ${gift.on ? "" : "hidden"}>
        <div class="field"><label for="giftMsg">${T("祝福卡内容", "Card message")} <span class="gift-count" id="giftCount">${gift.msg.length}/${GIFT_MSG_MAX}</span></label>
          <textarea id="giftMsg" maxlength="${GIFT_MSG_MAX}" rows="3" placeholder="${T("例如：愿你在烛光中好好休息。生日快乐！", "e.g. Rest well by candlelight. Happy birthday!")}">${esc(gift.msg)}</textarea></div>
        <label class="gift-check small"><input type="checkbox" id="giftWrap" ${gift.wrap ? "checked" : ""}><span class="gc-box" aria-hidden="true"></span><span class="gc-text">${T("礼品包装", "Gift wrap")} <small class="inline">(${wrapLabel()})</small></span></label>
        <label class="gift-check small"><input type="checkbox" id="giftHide" ${gift.hidePrice ? "checked" : ""}><span class="gc-box" aria-hidden="true"></span><span class="gc-text">${T("包裹内不附价格", "Leave prices out of the parcel")}</span></label>
        <p class="gift-hint">${T("收件人姓名与地址在结账时填写。", "You'll add the recipient's name and address at checkout.")}</p>
      </div>
    </div>`;
  }
  function bindGiftPanel(root) {
    const on = $("#giftOn", root);
    if (!on) return;
    on.addEventListener("change", () => setGift({ on: on.checked }));
    const msg = $("#giftMsg", root);
    msg.addEventListener("input", () => { setGift({ msg: msg.value.slice(0, GIFT_MSG_MAX) }, true); $("#giftCount", root).textContent = `${msg.value.length}/${GIFT_MSG_MAX}`; });
    $("#giftWrap", root).addEventListener("change", (e) => setGift({ wrap: e.target.checked }));
    $("#giftHide", root).addEventListener("change", (e) => setGift({ hidePrice: e.target.checked }, true));
  }
  function giftSummaryHTML() {
    if (!gift.on) return "";
    return `<div class="gift-summary"><b>${T("礼物", "Gift")}</b>
      ${gift.msg ? `<p class="gift-card-preview">“${esc(gift.msg)}”</p>` : `<p class="fine">${T("未填写祝福卡内容", "No card message yet")}</p>`}
      <p class="fine">${[gift.wrap ? `${T("礼品包装", "Gift wrap")} (${wrapLabel()})` : "", gift.hidePrice ? T("包裹内不附价格", "No prices in the parcel") : ""].filter(Boolean).join(" · ")}</p></div>`;
  }
  function giftOrderLines(g) {
    if (!g) return [];
    return [T("【礼物 Gift】", "[Gift]"),
      T(`收件人：${g.to}`, `Recipient: ${g.to}`),
      g.toPhone ? T(`收件人电话：${g.toPhone}`, `Recipient phone: ${g.toPhone}`) : "",
      g.msg ? T(`祝福卡：${g.msg}`, `Card message: ${g.msg}`) : "",
      g.wrap ? T("礼品包装：要", "Gift wrap: yes") : "",
      g.hidePrice ? T("包裹内不附价格", "Leave prices out of the parcel") : ""].filter(Boolean);
  }
  const pdpGift = $("#giftPdp");
  if (pdpGift) {
    pdpGift.checked = gift.on;
    pdpGift.addEventListener("change", () => {
      setGift({ on: pdpGift.checked });
      if (pdpGift.checked) toast(T("已开启送礼选项，可在购物车填写祝福卡", "Gift option on. Write your card message in the cart"));
    });
  }
  $$("[data-gift-on]").forEach((a) => a.addEventListener("click", () => setGift({ on: true })));

  /* ---------------- Overlays ---------------- */
  const scrim = $("#scrim");
  let openEl = null;
  function openLayer(el) {
    closeLayer(true);
    openEl = el; scrim.hidden = false; el.classList.add("open"); el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => { const f = el.querySelector("input,button:not(.modal-x):not([data-close])"); f && f.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(keepScrim) {
    if (openEl) { openEl.classList.remove("open"); openEl.setAttribute("aria-hidden", "true"); }
    openEl = null;
    if (!keepScrim) { scrim.hidden = true; document.body.style.overflow = ""; }
  }
  function bindClose(root = document) { $$("[data-close]", root).forEach((b) => b.addEventListener("click", () => closeLayer())); }
  bindClose();
  scrim.addEventListener("click", () => closeLayer());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && openEl) closeLayer(); });
  $$("[data-open]").forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault();
    const w = b.dataset.open;
    if (w === "cart") openLayer($("#cartDrawer"));
    if (w === "menu") openLayer($("#menuDrawer"));
    if (w === "track") { renderTrack(); openLayer($("#trackModal")); }
  }));

  /* ---------------- Checkout ---------------- */
  let delivery = "ship";
  const cartItems = () => cart.map((it) => ({ id: `${it.pid}-${it.size}`, name: it.pid === "set" ? "Discovery Set" : P[it.pid].en, price: itemPrice(it), qty: it.qty }));
  function openCheckout() {
    if (!cart.length) { toast(T("购物车还是空的", "Your cart is empty")); return; }
    track("InitiateCheckout", "begin_checkout", { value: subtotal(), items: cartItems() });
    const saved = store.get("is_customer", {});
    $("#checkoutView").innerHTML = `
      <h3 id="coTitle">${T("填写订单资料", "Your details")}</h3>
      <p class="lead">${T("提交后，我们会通过 WhatsApp 与你确认订单与付款方式。", "After you submit, we’ll confirm your order and payment with you on WhatsApp.")}</p>
      <div class="co-grid">
        <form id="coForm" novalidate>
          <div class="field"><label for="fName">${T("姓名", "Name")} <i>*</i></label><input id="fName" autocomplete="name" value="${esc(saved.name || "")}" required><span class="err">${T("请填写姓名", "Please enter your name")}</span></div>
          <div class="field"><label for="fPhone">${T("手机 / WhatsApp", "Phone / WhatsApp")} <i>*</i></label><input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="${T("例如", "e.g.")} 012-345 6789" value="${esc(saved.phone || "")}" required><span class="err">${T("请填写有效的手机号码", "Please enter a valid phone number")}</span></div>
          <div class="field"><label>${T("取货方式", "Delivery")}</label><div class="seg" role="radiogroup"><button type="button" role="radio" data-del="ship" aria-checked="${delivery === "ship"}">${T("邮寄配送", "Ship to me")}</button><button type="button" role="radio" data-del="pickup" aria-checked="${delivery === "pickup"}">${T("约定面交", "Meet-up")}</button></div></div>
          ${gift.on ? `<div class="co-gift-head">${T("收件人（礼物寄往）", "Recipient (where the gift goes)")}</div>
          <div class="field"><label for="fTo">${T("收件人姓名", "Recipient's name")} <i>*</i></label><input id="fTo" value="${esc(gift.to || "")}"><span class="err">${T("请填写收件人姓名", "Please enter the recipient's name")}</span></div>
          <div class="field"><label for="fToPhone">${T("收件人电话（选填，方便快递联系）", "Recipient's phone (optional, for the courier)")}</label><input id="fToPhone" type="tel" inputmode="tel" value="${esc(gift.toPhone || "")}"></div>` : ""}
          <div class="field" id="regionField"><label>${T("寄往", "Shipping to")}</label><div class="seg" role="radiogroup"><button type="button" role="radio" data-region="west" aria-checked="${region === "west"}">${T("西马（半岛）", "Peninsular")}</button><button type="button" role="radio" data-region="east" aria-checked="${region === "east"}">${T("东马", "East Malaysia")}</button></div><small class="field-hint">${freeShip() ? T("本单已享全马免运费", "This order ships free anywhere in Malaysia") : T(`运费：西马 ${money(SHIP.west)}，东马 ${money(SHIP.east)}；满 ${money(SHIP.freeFrom)} 免运费`, `Shipping: ${money(SHIP.west)} Peninsular, ${money(SHIP.east)} East Malaysia; free from ${money(SHIP.freeFrom)}`)}</small></div>
          <div class="field" id="addrField"><label for="fAddr">${gift.on ? T("收件人地址", "Recipient's address") : T("收件地址", "Delivery address")} <i>*</i></label><textarea id="fAddr" autocomplete="${gift.on ? "off" : "street-address"}" placeholder="${T("门牌、街道、邮编、城市、州属", "Unit, street, postcode, city, state")}">${gift.on ? "" : esc(saved.addr || "")}</textarea><span class="err">${T("请填写收件地址", "Please enter your address")}</span></div>
          <div class="field"><label for="fNote">${T("备注（选填）", "Notes (optional)")}</label><textarea id="fNote" placeholder="${gift.on ? T("例如：希望在某日前送达", "e.g. please deliver before a certain date") : T("希望收到的日期等", "Preferred delivery date, etc.")}"></textarea></div>
          <button class="btn btn-dark wide" type="submit">${T("提交订单", "Place order")}</button>
        </form>
        <aside class="co-summary"><h4>${T("订单明细", "Order summary")}</h4>
          ${cart.map((it) => { const p = it.pid === "set" ? { soft: "#FAF1E5" } : P[it.pid]; return `<div class="line-item"><div class="thumb${it.pid === "set" ? " grid" : ""}" style="--c-soft:${p.soft}">${itemThumb(it)}</div><div><b>${itemName(it)}</b><small>${itemSub(it)} × ${it.qty}</small></div><div class="lp">${money(itemPrice(it) * it.qty)}</div></div>`; }).join("")}
          <div class="sum-row" style="margin-top:12px"><span>${T("小计", "Subtotal")}</span><span>${money(subtotal())}</span></div>
          ${gift.on && gift.wrap ? `<div class="sum-row"><span>${T("礼品包装", "Gift wrap")}</span><span>${wrapText()}</span></div>` : ""}
          <div class="sum-row"><span>${T("运费", "Shipping")}</span><span id="coShip"></span></div>
          <div class="sum-row total"><span>${T("合计", "Total")}</span><span id="coTotal"></span></div>
          ${giftSummaryHTML()}
          <p class="fine">${T(`西马运费 ${money(SHIP.west)}，东马 ${money(SHIP.east)}，满 ${money(SHIP.freeFrom)} 全马免运费。确认订单与付款后安排出货。`, `Shipping is ${money(SHIP.west)} in Peninsular Malaysia and ${money(SHIP.east)} to East Malaysia, free from ${money(SHIP.freeFrom)}. We ship once your order and payment are confirmed.`)}</p>
        </aside>
      </div>`;
    const syncAddr = () => {
      const ship = delivery === "ship";
      $("#addrField").style.display = ship ? "" : "none";
      $("#regionField").style.display = ship ? "" : "none";
      const fee = shipFee();
      $("#coShip").textContent = !ship ? T("面交，无运费", "Meet-up, no shipping") : fee === 0 ? T("免运费", "Free") : `${money(fee)} · ${region === "east" ? T("东马", "East") : T("西马", "Peninsular")}`;
      $("#coTotal").textContent = money(grandTotal());
    };
    syncAddr();
    $$("[data-del]").forEach((b) => b.addEventListener("click", () => { delivery = b.dataset.del; $$("[data-del]").forEach((x) => x.setAttribute("aria-checked", x === b)); syncAddr(); }));
    $$("[data-region]").forEach((b) => b.addEventListener("click", () => { region = b.dataset.region; store.set("is_region", region); $$("[data-region]").forEach((x) => x.setAttribute("aria-checked", x === b)); syncAddr(); }));
    $("#coForm").addEventListener("submit", submitOrder);
    openLayer($("#checkoutModal"));
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function submitOrder(e) {
    e.preventDefault();
    const name = $("#fName").value.trim(), phone = $("#fPhone").value.trim(), addr = $("#fAddr").value.trim(), note = $("#fNote").value.trim();
    const to = gift.on ? $("#fTo").value.trim() : "", toPhone = gift.on ? $("#fToPhone").value.trim() : "";
    const checks = [["#fName", !!name], ["#fPhone", /^[+\d][\d\s-]{7,}$/.test(phone)], ["#fAddr", delivery !== "ship" || addr.length > 6]];
    if (gift.on) checks.push(["#fTo", !!to]);
    let ok = true;
    checks.forEach(([s, v]) => { $(s).closest(".field").classList.toggle("invalid", !v); if (!v) ok = false; });
    if (!ok) { const bad = $(".field.invalid input, .field.invalid textarea"); bad && bad.focus(); return; }
    store.set("is_customer", gift.on ? Object.assign(store.get("is_customer", {}), { name, phone }) : { name, phone, addr });

    const d = new Date(), pad = (n) => String(n).padStart(2, "0");
    const id = `IS${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const order = {
      id, at: d.toISOString(), name, phone, delivery, addr: delivery === "ship" ? addr : "", note,
      items: cart.map((it) => ({ name: itemName(it), sub: itemSub(it), qty: it.qty, price: itemPrice(it) })),
      goods: subtotal(), wrapFee: wrapFee(), shipping: shipFee(), region: delivery === "ship" ? region : "",
      subtotal: grandTotal(), status: "submitted",
      gift: gift.on ? { to, toPhone, msg: gift.msg, wrap: gift.wrap, hidePrice: gift.hidePrice, wrapPriceTbc: gift.wrap && typeof CFG.giftWrapPrice !== "number" } : null
    };
    if (gift.on) track(null, "gift_order", { value: order.subtotal });
    track("Lead", "generate_lead", { value: order.subtotal, items: cartItems() });
    logOrder(order);
    const orders = store.get("is_orders", []); orders.unshift(order); store.set("is_orders", orders.slice(0, 30));
    cart = []; setGift({ on: false, to: "", toPhone: "", msg: "", wrap: false, hidePrice: true }, true); saveCart();

    const text = orderText(order);
    const wa = CFG.whatsapp ? `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}` : "";
    $("#checkoutView").innerHTML = `<div class="done">
      <div class="seal">${logoSVG()}</div>
      <h3>${T("订单已生成", "Order created")}</h3>
      <div class="order-id">${id}</div>
      <p class="lead">${wa ? T("最后一步：点击下方按钮，把订单发送到我们的 WhatsApp，我们会尽快回复确认。", "Last step: tap the button below to send your order to our WhatsApp. We’ll reply to confirm as soon as we can.") : T("请复制下方订单内容并发送给我们，我们会尽快回复确认。", "Please copy the order below and send it to us. We’ll reply to confirm as soon as we can.")}</p>
      <pre>${esc(text)}</pre>
      <div class="btns">
        ${wa ? `<a class="btn btn-dark wide" href="${wa}" target="_blank" rel="noopener">${T("发送订单到 WhatsApp", "Send order on WhatsApp")}</a>` : ""}
        <button class="btn btn-outline wide" id="copyOrder">${T("复制订单内容", "Copy order")}</button>
        <button class="btn wide" data-close style="color:var(--ink-2)">${T("继续逛逛", "Keep browsing")}</button>
      </div></div>`;
    $("#copyOrder").addEventListener("click", () => copy(text));
    const waBtn = $("#checkoutView a[href^='https://wa.me']");
    if (waBtn) waBtn.addEventListener("click", () => track("Contact", "contact_whatsapp", { value: order.subtotal }));
    bindClose($("#checkoutView"));
  }
  // Save the order to the Google Sheet through its Google Form (fire-and-forget)
  function logOrder(o) {
    const url = CFG.orderFormUrl, f = CFG.orderFormFields;
    if (!url || !f) return;
    const body = new URLSearchParams();
    const put = (k, v) => { if (f[k]) body.append(f[k], v == null ? "" : String(v)); };
    put("id", o.id);
    put("lang", LANG === "en" ? "English" : "中文");
    put("name", o.name);
    put("phone", o.phone);
    put("delivery", o.delivery === "ship" ? `邮寄 Ship · ${o.region === "east" ? "东马 East" : "西马 West"} · ${o.shipping ? "运费 RM " + o.shipping : "免运费 Free"}` : "面交 Meet-up");
    put("address", o.addr);
    put("items", o.items.map((i) => `${i.name} (${i.sub}) × ${i.qty} = ${money(i.price * i.qty)}`).join("\n"));
    put("count", o.items.reduce((n, i) => n + i.qty, 0));
    put("subtotal", o.subtotal);
    const giftNote = o.gift ? `【礼物 GIFT】收件人 To: ${o.gift.to}${o.gift.toPhone ? " · " + o.gift.toPhone : ""}${o.gift.wrap ? " · 礼品包装 Wrap" + (o.gift.wrapPriceTbc ? " (价格待定 TBC)" : "") : ""}${o.gift.hidePrice ? " · 不附价格 No prices" : ""}${o.gift.msg ? "\n祝福卡 Card: " + o.gift.msg : ""}` : "";
    put("notes", [giftNote, o.note].filter(Boolean).join("\n"));
    try {
      fetch(url, { method: "POST", mode: "no-cors", body, keepalive: true }).catch(() => {});
    } catch (e) { /* never block the order on logging */ }
  }

  function orderTotals(o) {
    if (o.goods == null) return [T(`合计：${money(o.subtotal)}`, `Total: ${money(o.subtotal)}`)];
    const ship = o.delivery !== "ship" ? T("面交", "meet-up") : o.shipping ? money(o.shipping) : T("免运费", "free");
    return [T(`小计：${money(o.goods)}`, `Subtotal: ${money(o.goods)}`),
      o.gift && o.gift.wrap ? T(`礼品包装：${o.wrapFee ? money(o.wrapFee) : "免费"}`, `Gift wrap: ${o.wrapFee ? money(o.wrapFee) : "free"}`) : "",
      T(`运费：${ship}`, `Shipping: ${ship}`),
      T(`合计：${money(o.subtotal)}`, `Total: ${money(o.subtotal)}`)].filter(Boolean);
  }
  function orderText(o) {
    const lines = o.items.map((i) => `• ${i.name}${T(`（${i.sub}）`, ` (${i.sub})`)} × ${i.qty} = ${money(i.price * i.qty)}`);
    const ship = o.delivery === "ship" ? T("邮寄配送", "Ship to me") : T("约定面交", "Meet-up");
    return [T(`Into Starlight 订单 ${o.id}`, `Into Starlight order ${o.id}`), "", ...lines, "", ...orderTotals(o), "",
      T(`姓名：${o.name}`, `Name: ${o.name}`), T(`电话：${o.phone}`, `Phone: ${o.phone}`), T(`取货：${ship}${o.region ? "（" + (o.region === "east" ? "东马" : "西马") + "）" : ""}`, `Delivery: ${ship}${o.region ? " (" + (o.region === "east" ? "East Malaysia" : "Peninsular") + ")" : ""}`),
      o.addr ? T(`地址：${o.addr}`, `Address: ${o.addr}`) : "", o.note ? T(`备注：${o.note}`, `Notes: ${o.note}`) : "", ...(o.gift ? ["", ...giftOrderLines(o.gift)] : [])].filter((l, i, a) => l !== "" || (a[i - 1] !== "")).join("\n").trim();
  }
  function copy(t) {
    const done = () => toast(T("订单内容已复制", "Order copied"));
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    function fallback() { const ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { toast(T("复制失败，请手动选择文字", "Couldn’t copy. Please select the text by hand")); } ta.remove(); }
  }

  /* ---------------- Track order ---------------- */
  function renderTrack(query = "") {
    const orders = store.get("is_orders", []);
    const q = query.trim().toUpperCase();
    const list = q ? orders.filter((o) => o.id.includes(q)) : orders;
    $("#trackView").innerHTML = `
      <h3 id="trTitle">${T("查询订单", "Track your order")}</h3>
      <p class="lead">${T("输入订单编号，或查看在这台设备上提交过的订单。订单状态更新会通过 WhatsApp 通知你。", "Enter your order number, or see orders placed on this device. We’ll send status updates on WhatsApp.")}</p>
      <form class="search-row" id="trForm"><div class="field" style="flex:1;margin:0"><input id="trQ" placeholder="${T("例如", "e.g.")} IS261220-K3F9" value="${esc(query)}" aria-label="${T("订单编号", "Order number")}"></div><button class="btn btn-dark" type="submit">${T("查询", "Look up")}</button></form>
      ${list.length ? list.map((o) => `<div class="order-card"><div class="oh"><span class="oid">${o.id}</span><span class="status">${T("已提交 · 等待确认", "Submitted · awaiting confirmation")}</span></div>
        <p class="od">${new Date(o.at).toLocaleString(T("zh-CN", "en-MY"), { dateStyle: "medium", timeStyle: "short" })} · ${o.delivery === "ship" ? T("邮寄配送", "Ship to me") : T("约定面交", "Meet-up")} · ${money(o.subtotal)}</p>
        <ul>${o.items.map((i) => `<li>${i.name} (${i.sub}) × ${i.qty}</li>`).join("")}</ul></div>`).join("")
        : `<div class="empty" style="padding:34px 10px">${q ? T("这台设备上找不到这个订单编号。<br>如果你在别的设备下单，请直接通过 WhatsApp 询问。", "We can’t find that order number on this device.<br>If you ordered on another device, please ask us on WhatsApp.") : T("这台设备上还没有订单记录。", "No orders on this device yet.")}</div>`}`;
    $("#trForm").addEventListener("submit", (e) => { e.preventDefault(); renderTrack($("#trQ").value); });
  }

  /* ---------------- Toast & reveal ---------------- */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2400); }

  $$(".feature, .split-media, .split-copy, .card, .gallery, .buybox, .set-card, .faq, .gift-inner").forEach((el) => el.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    $$(".reveal").forEach((el) => io.observe(el));
  } else $$(".reveal").forEach((el) => el.classList.add("in"));

  // nav highlight
  const navLinks = $$(".main-nav a[href^='#']");
  const secs = ["top", "story", "collection", "shop", "gift"].map((id) => document.getElementById(id));
  window.addEventListener("scroll", () => {
    const y = window.scrollY + 120; let cur = "top";
    secs.forEach((s) => { if (s && s.offsetTop <= y) cur = s.id; });
    navLinks.forEach((a) => a.classList.toggle("pill", a.getAttribute("href") === "#" + cur));
  }, { passive: true });

  /* ---------------- 心境测试 · Scent quiz ---------------- */
  // Each answer adds points to one or more series. Highest total wins; ties go to the Q1 answer.
  const QUIZ = [
    {
      q: ["此刻，你最想要的是……", "Right now, what do you want most?"],
      a: [
        ["让家里安定、清爽", "A calm, clear home", { harmony: 3 }],
        ["好好睡一觉", "A good night's sleep", { rest: 3 }],
        ["专心把事情做好", "To focus and get things done", { focus: 3 }],
        ["迎来新的机会与好运", "New opportunities and good fortune", { abundance: 3 }]
      ]
    },
    {
      q: ["你通常会在什么时候点蜡烛？", "When would you light it?"],
      a: [
        ["傍晚回家、招待朋友", "Evenings at home, or with guests", { harmony: 2 }],
        ["睡前、泡澡、冥想", "Before bed, in the bath, meditating", { rest: 2 }],
        ["工作、阅读、备考", "Working, reading, studying", { focus: 2 }],
        ["早晨开工、重要会面之前", "Mornings, or before an important meeting", { abundance: 2 }]
      ]
    },
    {
      q: ["哪一种香气最吸引你？", "Which scent pulls you in?"],
      a: [
        ["柔和花香，绕着温暖木香", "Soft florals wrapped in warm woods", { harmony: 2 }],
        ["薰衣草与橙花，带一点泥土气息", "Lavender and neroli, with a hint of earth", { rest: 2 }],
        ["柠檬、迷迭香，一丝薄荷微凉", "Lemon, rosemary and a cool touch of mint", { focus: 2 }],
        ["明亮柑橘，落在沉稳木香里", "Bright citrus over steady woods", { abundance: 2 }]
      ]
    },
    {
      q: ["这盏烛光是为谁点亮？", "Who is this candle for?"],
      a: [
        ["给自己", "For me", {}],
        ["送给家人，或贺新居", "Family, or a new home", { harmony: 1 }, true],
        ["送给正在努力的朋友", "A friend who's working hard", { focus: 1, abundance: 1 }, true],
        ["送给需要好好休息的人", "Someone who needs rest", { rest: 1 }, true]
      ]
    }
  ];
  const quiz = { step: -1, answers: [], size: "small", forGift: false };

  function quizResult() {
    const score = { harmony: 0, rest: 0, focus: 0, abundance: 0 };
    quiz.answers.forEach((ai, qi) => Object.entries(QUIZ[qi].a[ai][2]).forEach(([k, v]) => { score[k] += v; }));
    const firstPick = Object.keys(QUIZ[0].a[quiz.answers[0]][2])[0];
    const ranked = Object.keys(score).sort((a, b) => score[b] - score[a] || (b === firstPick) - (a === firstPick));
    return { best: P[ranked[0]], next: P[ranked[1]] };
  }

  function renderQuiz() {
    const box = $("#quizCard");
    if (!box) return;
    // Intro
    if (quiz.step < 0) {
      box.className = "quiz-card is-intro";
      box.innerHTML = `
        <div class="qz-glyphs" aria-hidden="true">${PRODUCTS.map((p) => guaSVG(p, 34)).join("")}</div>
        <p class="kicker">${T("心境测试 · Find your candle", "Find your candle · 心境测试")}</p>
        <h2 id="quizTitle">${T("此刻，哪一盏烛光与你相应？", "Which candle answers your mood right now?")}</h2>
        <p class="qz-lead">${T("四个问题，约 30 秒。循着你此刻的心境，为你找到四大系列中最相应的那一款。", "Four questions, about 30 seconds. We'll match your state of mind to one of the four series.")}</p>
        <button class="btn btn-dark" id="qzStart" type="button">${T("开始测试", "Start")}</button>`;
      $("#qzStart").addEventListener("click", () => startQuiz());
      return;
    }
    // Result
    if (quiz.step >= QUIZ.length) {
      const { best: p, next } = quizResult();
      if (!sizesFor(p).includes(quiz.size)) quiz.size = "small";
      box.className = "quiz-card is-result";
      box.style.setProperty("--c", p.c); box.style.setProperty("--c-soft", p.soft);
      box.innerHTML = `
        <div class="qz-photo"><img src="${p.photo}" alt="${fullName(p)}" width="864" height="1152"></div>
        <div class="qz-res">
          <p class="kicker">${T("你此刻的那一盏烛光", "The candle for this moment")}</p>
          <div class="qz-name">${guaSVG(p, 40)}<h2 id="quizTitle">${T(`${p.zh} <em>${p.en}</em>`, `${p.en} <em>${p.zh}</em>`)}</h2></div>
          <p class="gua-line">${F(p, "gua")}<span>${T(`「${p.guaQuote}」`, `“${F(p, "guaQuote")}”`)}</span></p>
          <p class="qz-lines">${F(p, "lines").join("<br>")}</p>
          <ul class="qz-intents">${F(p, "intents").map((t) => `<li>${t}</li>`).join("")}</ul>
          <p class="qz-scent"><b>${T("香气印象", "Scent impression")}</b>${F(p, "scent")}</p>
          <div class="qz-sizes" role="radiogroup" aria-label="${T("尺寸", "Size")}">${sizesFor(p).map((k) => `<button type="button" role="radio" aria-checked="${k === quiz.size}" data-qsize="${k}">${T(SIZES[k].zh, SIZES[k].en)} ${SIZES[k].g} · ${money(priceOf(k))}</button>`).join("")}</div>
          <div class="qz-actions">
            <button class="btn btn-dark" id="qzAdd" type="button">${T("加入购物车", "Add to cart")}</button>
            <button class="btn btn-outline" id="qzView" type="button">${T("查看详情", "See details")}</button>
          </div>
          ${quiz.forGift ? `<div class="qz-gift"><span>${T("这是一份礼物？结账时可附上祝福卡与礼品包装。", "Is it a gift? You can add a card message and gift wrap at checkout.")}</span><button type="button" class="link-btn" id="qzGift">${gift.on ? T("✓ 已开启送礼选项", "✓ Gift option on") : T("开启送礼选项", "Turn on gift option")}</button></div>` : ""}
          <p class="qz-more">${T("也与你相应：", "Also a good match: ")}<button type="button" class="link-btn" data-qview="${next.id}">${fullName(next)}</button><span class="sep">·</span><button type="button" class="link-btn" id="qzRetake">${T("重新测试", "Retake the quiz")}</button></p>
        </div>`;
      $$("[data-qsize]", box).forEach((b) => b.addEventListener("click", () => { quiz.size = b.dataset.qsize; renderQuiz(); }));
      $("#qzAdd").addEventListener("click", () => {
        addToCart(p.id, quiz.size, 1);
        toast(`${T("已加入购物车", "Added to cart")} · ${fullName(p)} ${T(SIZES[quiz.size].zh, SIZES[quiz.size].en)}`);
        openLayer($("#cartDrawer"));
      });
      $("#qzView").addEventListener("click", () => { select(p.id); state.size = quiz.size; renderBuy(); $("#shop").scrollIntoView({ behavior: "smooth" }); });
      $$("[data-qview]", box).forEach((b) => b.addEventListener("click", () => { select(b.dataset.qview); $("#shop").scrollIntoView({ behavior: "smooth" }); }));
      $("#qzRetake").addEventListener("click", () => startQuiz());
      const g = $("#qzGift");
      if (g) g.addEventListener("click", () => { setGift({ on: true }); renderQuiz(); toast(T("已开启送礼选项，可在购物车填写祝福卡", "Gift option on. Write your card message in the cart")); });
      return;
    }
    // Question
    const qi = quiz.step, Q = QUIZ[qi];
    box.className = "quiz-card is-q";
    box.style.removeProperty("--c"); box.style.removeProperty("--c-soft");
    box.innerHTML = `
      <div class="qz-top">
        <button type="button" class="link-btn" id="qzBack">${T("← 上一题", "← Back")}</button>
        <div class="qz-progress" aria-label="${T(`第 ${qi + 1} 题，共 ${QUIZ.length} 题`, `Question ${qi + 1} of ${QUIZ.length}`)}">${QUIZ.map((_, i) => `<span class="${i < qi ? "done" : i === qi ? "now" : ""}"></span>`).join("")}</div>
        <span class="qz-count">${qi + 1} / ${QUIZ.length}</span>
      </div>
      <h2 id="quizTitle">${T(Q.q[0], Q.q[1])}</h2>
      <div class="qz-options">${Q.a.map((a, i) => `<button type="button" class="qz-opt${quiz.answers[qi] === i ? " picked" : ""}" data-ans="${i}"><span class="qz-mark" aria-hidden="true">✦</span>${T(a[0], a[1])}</button>`).join("")}</div>`;
    $("#qzBack").addEventListener("click", () => { quiz.step -= 1; renderQuiz(); });
    $$("[data-ans]", box).forEach((b) => b.addEventListener("click", () => {
      quiz.answers[qi] = Number(b.dataset.ans);
      if (qi === QUIZ.length - 1) quiz.forGift = !!Q.a[quiz.answers[qi]][3];
      quiz.step += 1;
      if (quiz.step >= QUIZ.length) {
        const r = quizResult().best;
        track(null, "quiz_complete", { extra: { quiz_result: r.id, for_gift: quiz.forGift } });
      }
      renderQuiz();
      $("#quiz").scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }
  function startQuiz(mode) {
    quiz.step = 0; quiz.answers = []; quiz.size = "small"; quiz.forGift = false;
    if (mode === "gift") quiz.answers[3] = undefined;
    track(null, "quiz_start", { extra: { quiz_entry: mode || "page" } });
    renderQuiz();
  }
  $$("[data-quiz-start]").forEach((a) => a.addEventListener("click", () => startQuiz(a.dataset.quizStart || "hero")));

  /* ---------------- Colour themes (prototype) ---------------- */
  const THEMES = [
    { id: "rose", zh: "星光粉", en: "Starlight Rose", noteZh: "原版 · 取自蜡烛表", noteEn: "Original · from the candle sheet", sw: ["#A86A7D", "#985C70", "#F7E4E7", "#FFFCF9"], meta: "#985C70" },
    { id: "twilight", zh: "暮紫", en: "Twilight", noteZh: "晚安系列的紫", noteEn: "The Rest series purple", sw: ["#5A4875", "#74618C", "#F1EDF6", "#FDFCFB"], meta: "#55446D" },
    { id: "jade", zh: "墨绿金", en: "Jade & Gold", noteZh: "沉稳东方 · 墨绿配金", noteEn: "Deep jade with gold", sw: ["#26433C", "#2F5A50", "#C9974A", "#FBF8F2"], meta: "#1F3D37" },
    { id: "night", zh: "星夜", en: "Starry Night", noteZh: "深蓝夜空与星光", noteEn: "Midnight blue and starlight", sw: ["#242B57", "#46508A", "#ECEDF6", "#FBFAF8"], meta: "#2E3666" },
    { id: "moon", zh: "月白", en: "Moonlit Sand", noteZh: "暖白与陶土", noteEn: "Warm white and clay", sw: ["#76604E", "#8A6B52", "#F3EDE5", "#FFFDF9"], meta: "#65503F" }
  ];
  const themeIds = THEMES.map((t) => t.id);
  let theme = (() => {
    try {
      const q = new URLSearchParams(location.search).get("theme");
      if (themeIds.includes(q)) return q;
      const saved = localStorage.getItem("is_theme");
      if (themeIds.includes(saved)) return saved;
    } catch (e) { /* storage unavailable */ }
    return themeIds.includes(CFG.defaultTheme) ? CFG.defaultTheme : "rose";
  })();
  function applyTheme(id, save) {
    theme = themeIds.includes(id) ? id : "rose";
    const root = document.documentElement;
    if (theme === "rose") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", theme);
    let m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement("meta"); m.name = "theme-color"; document.head.appendChild(m); }
    m.content = THEMES.find((t) => t.id === theme).meta;
    if (save) { try { localStorage.setItem("is_theme", theme); } catch (e) { /* storage unavailable */ } }
    $$("[data-theme-id]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.themeId === theme)));
  }
  function renderThemeList() {
    const list = $("#themeList");
    if (!list) return;
    list.innerHTML = THEMES.map((t) => `<button type="button" role="radio" class="tp-opt" aria-checked="${t.id === theme}" data-theme-id="${t.id}">
      <span class="tp-sw" aria-hidden="true">${t.sw.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
      <span><b>${T(t.zh, t.en)}</b><small>${T(t.noteZh, t.noteEn)}</small></span><span class="tp-tick" aria-hidden="true">✓</span></button>`).join("");
    $$("[data-theme-id]", list).forEach((b) => b.addEventListener("click", () => {
      applyTheme(b.dataset.themeId, true);
      track(null, "theme_change", { extra: { theme: b.dataset.themeId } });
    }));
  }
  (() => {
    const fab = $("#themeFab"), panel = $("#themePanel");
    if (!fab || CFG.showThemePicker === false) return;
    fab.hidden = false;
    const setOpen = (open) => { panel.hidden = !open; fab.setAttribute("aria-expanded", String(open)); };
    fab.addEventListener("click", (e) => { e.stopPropagation(); setOpen(panel.hidden); });
    document.addEventListener("click", (e) => { if (!panel.hidden && !panel.contains(e.target) && e.target !== fab) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { setOpen(false); fab.focus(); } });
  })();
  renderThemeList();
  applyTheme(theme, false);

  /* ---------------- Language (中 / EN) ---------------- */
  const sw = $("#langSwitch");
  function applyLang(lang, save) {
    LANG = lang === "en" ? "en" : "zh";
    if (save) { try { localStorage.setItem("is_lang", LANG); } catch (e) { /* storage unavailable */ } }
    const root = document.documentElement;
    root.classList.toggle("lang-en", LANG === "en");
    root.lang = T("zh-Hans", "en");
    document.title = T("Into Starlight · 药材能量蜡烛", "Into Starlight · Herbal Energy Candles");
    sw.setAttribute("aria-checked", String(LANG === "en"));
    $("#announceText").textContent = T(CFG.announcement || "一烛一卦，一念一境", CFG.announcementEn || "One candle, one hexagram. One thought, one world.");
    renderCollection(); renderSet(); renderFAQ();
    renderGallery(); renderBuy(); renderCart(); renderQuiz(); renderThemeList();
    if ($("#trackModal").classList.contains("open")) renderTrack($("#trQ") ? $("#trQ").value : "");
  }
  // tap to flip; drag or swipe the switch left/right to choose
  let sx = null, moved = false;
  sw.addEventListener("pointerdown", (e) => { sx = e.clientX; moved = false; });
  sw.addEventListener("pointermove", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 12) { moved = true; const want = dx > 0 ? "en" : "zh"; if (want !== LANG) applyLang(want, true); sx = e.clientX; }
  });
  window.addEventListener("pointerup", () => { sx = null; });
  sw.addEventListener("click", () => { if (moved) { moved = false; return; } applyLang(LANG === "en" ? "zh" : "en", true); });
  sw.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); applyLang("en", true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); applyLang("zh", true); }
  });

  applyLang(LANG, false);

  // Cookie notice: only shown when a tracking ID is configured
  (() => {
    if (!TRACK.meta && !TRACK.ga) return;
    const saved = store.get(consentKey, null);
    if (saved === "yes") { loadTrackers(); return; }
    if (saved === "no") return;
    const bar = $("#consent");
    bar.hidden = false; document.body.classList.add("consent-open");
    $("#consentYes").addEventListener("click", () => { store.set(consentKey, "yes"); bar.hidden = true; document.body.classList.remove("consent-open"); loadTrackers(); });
    $("#consentNo").addEventListener("click", () => { store.set(consentKey, "no"); bar.hidden = true; document.body.classList.remove("consent-open"); });
  })();
})();
