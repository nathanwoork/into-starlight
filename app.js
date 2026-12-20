/* Into Starlight — storefront logic (no build step, no dependencies) */
(function () {
  "use strict";
  const CFG = window.SHOP_CONFIG || {};
  const CUR = CFG.currency || "RM";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const money = (n) => `${CUR} ${Number(n).toFixed(Number.isInteger(n) ? 0 : 2)}`;

  /* ---------------- Product data (from the candle sheet) ---------------- */
  const PRODUCTS = [
    {
      id: "harmony", zh: "清净", en: "Harmony", code: "H3",
      c: "#985C70", soft: "#F8ECF0", label: "assets/labels/harmony.png",
      words: "Purify · Balance · Peace",
      line: "空间有序，内心有静，万物归于和谐。",
      benefit: "清净空间 · 守护平和 · 和谐共处",
      notes: [["雪松", "温暖沉稳", "主调"], ["薰衣草", "柔和花香", "中调"], ["檀香", "静心木香", "底调"]],
      herbs: [["艾草", "净化与空间守护"], ["玫瑰", "爱与接纳"], ["岩兰草", "守护结界，安全感"], ["甘草", "和谐，内在平衡"]],
      crystals: [["七彩水晶组合", "整合、和谐，全频提升，情绪调节"]],
      who: "乔迁、家中常有访客，或想为客厅与接待空间营造平静氛围的人。",
      quote: ["地天通泰，磁场澄净。", "净化的是空间，安定的是心。"], gua: "泰卦 · 地天泰",
      chips: ["#A57CC0", "#86C2A2", "#ECE6F2", "#D597A9", "#F0CF77", "#92B8DB", "#DB8C7D"],
      herbsC: ["#7C8B4E", "#C25A70", "#A8946A", "#E39A52"],
      when: "暮", whenEn: "Dusk", slot: "傍晚回家 · 待客"
    },
    {
      id: "rest", zh: "晚安", en: "Rest", code: "R4-B",
      c: "#74618C", soft: "#F2EEF7", label: "assets/labels/rest.png",
      words: "Calm · Ground · Restore",
      line: "让白天的纷扰慢慢沉淀，让身心回到安宁。",
      benefit: "放下思绪 · 安抚情绪 · 滋养自己",
      notes: [["薰衣草", "宁静花香", "主调"], ["雪松", "温暖木香", "中调"], ["橙花", "柔和花香", "点缀"], ["岩兰草", "沉稳根香", "底调"], ["广藿香", "土香、安定感", "底调"]],
      herbs: [["薰衣草", "放松，清理，安神"], ["洋甘菊", "安抚，安眠"], ["岩兰草", "安定，安全感"]],
      crystals: [["紫水晶", "净化，内在平静"], ["青金石", "精神安定，直觉"]],
      who: "睡前思绪较多、生活节奏紧凑，想营造宁静睡前氛围的人。",
      quote: ["一阳来复，夜养其根。", "夜了，该歇了，把一天轻轻收好。"], gua: "复卦 · 地雷复",
      chips: ["#8E6BB4", "#B79DD3", "#2F4C9F", "#3F60BC", "#CDBDE3", "#6E55A0"],
      herbsC: ["#8C78B8", "#E7CF84", "#D98A3D", "#B5876B"],
      when: "夜", whenEn: "Night", slot: "睡前 · 冥想"
    },
    {
      id: "abundance", zh: "丰盛", en: "Abundance", code: "F1",
      c: "#9B6625", soft: "#FAF1E5", label: "assets/labels/abundance.png",
      words: "Clarity · Ground · Prosper",
      line: "心有方向，脚下有根，丰盛自然而来。",
      benefit: "迎接机遇 · 稳固根基 · 丰盛成长",
      notes: [["雪松", "沉稳木香", "主调"], ["佛手柑", "明亮柑橘香", "中调"], ["岩兰草", "沉稳根香", "底调"], ["檀香", "柔和静心", "底调"]],
      herbs: [["桂花", "好人缘，贵人缘与丰盛"], ["迷迭香", "清晰思绪，专注与方向"], ["岩兰草", "扎根，稳定，财富基础稳固"]],
      crystals: [["黄玉", "显化力，财富吸引（正财）"], ["黄水晶", "丰盛，自信，阳光能量"], ["虎眼石", "决断与行动，财富守护"]],
      who: "创业者、经营者、销售人员，以及想厘清事业方向的人。",
      quote: ["火天大有，光明普照。", "日间富足，让丰盛从光里聚拢。"], gua: "大有卦 · 火天大有",
      chips: ["#E8B544", "#F4D47F", "#7B4A21", "#5B3517", "#F8E8B4", "#A5652B"],
      herbsC: ["#E9A23B", "#6E8B4E", "#C98A3A", "#B5876B"],
      when: "晨", whenEn: "Dawn", slot: "开工 · 洽谈之前"
    },
    {
      id: "focus", zh: "聚神", en: "Focus", code: "F9", trial: true,
      c: "#416F64", soft: "#EAF3F0", label: "assets/labels/focus.png",
      words: "Awaken · Focus · Flow",
      line: "收回散落的思绪，将心神凝聚于当下。",
      benefit: "清晰思考 · 凝聚心神 · 专注当下",
      notes: [["柠檬", "明亮柑橘香", "主调"], ["迷迭香", "草本香", "主调"], ["雪松", "稳住木质基调", "中调"], ["檀香", "沉静木香", "底调"], ["薄荷", "微凉、通透", "点缀"]],
      herbs: [["迷迭香", "专注清脑，断除杂念，激发直觉"], ["广藿香", "稳定、归地"], ["岩兰草", "扎根，稳定情绪"]],
      crystals: [["彩萤石", "清晰、专注，净化"]],
      who: "学生、备考人士、创作者及需要长时间专注的项目工作者。",
      quote: ["艮山止定，心聚一处。", "需要专注的时候，把散掉的心收回来。"], gua: "艮卦 · 艮为山",
      chips: ["#8DCBB3", "#B79CD8", "#E5F1EC", "#73A9CB", "#A07FC2", "#5FAE95"],
      herbsC: ["#6E8B4E", "#8A6A45", "#A7B86A", "#B5876B"],
      when: "日", whenEn: "Day", slot: "工作 · 备考 · 创作"
    }
  ];
  const P = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const SIZES = {
    small: { zh: "小杯", g: "55 g", note: "初次尝试 · 送礼 · 小空间" },
    large: { zh: "大杯", g: "140 g", note: "日常长期使用 · 客厅卧室" }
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
  if (CFG.announcement) $("#announceText").textContent = CFG.announcement;

  // hero sparkle stars
  (() => {
    const box = $(".hero-stars"), r = rng("stars");
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("i");
      s.textContent = "✦";
      s.style.cssText = `left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;font-size:${(6 + r() * 10).toFixed(0)}px;animation-delay:${(r() * 4).toFixed(2)}s`;
      box.appendChild(s);
    }
  })();

  // hero candle group
  (() => {
    const pos = [ // [id, left, bottom, width, z]
      ["rest", 128, 70, 122, 1], ["focus", 296, 64, 118, 1],
      ["harmony", 0, 0, 152, 2], ["abundance", 196, 0, 152, 3]
    ];
    $("#heroCandles").innerHTML = pos.map(([id, l, b, w, z]) =>
      `<div class="hc" style="left:${l}px;bottom:${b}px;width:${w}px;z-index:${z}">${candleSVG(P[id], { lit: true, chips: 26 })}</div>`).join("");
  })();

  // split 1 visual
  $("#splitCandle").innerHTML = `
    <svg viewBox="0 0 400 400" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">
      <circle cx="200" cy="196" r="150" fill="none" stroke="#C9974A" stroke-opacity=".45" stroke-width="1.2"/>
      <circle cx="200" cy="196" r="164" fill="none" stroke="#C9974A" stroke-opacity=".2" stroke-width="1" stroke-dasharray="2 6"/>
      ${star4(200, 46, 9, "#C9974A")}${star4(86, 120, 4, "#D8B06A")}${star4(322, 110, 5, "#D8B06A")}${star4(336, 270, 3.5, "#D8B06A")}${star4(70, 280, 3, "#D8B06A")}
      <ellipse cx="200" cy="346" rx="130" ry="12" fill="rgba(122,67,87,.08)"/>
    </svg>
    <div style="width:52%;position:relative;margin-top:-10px">${candleSVG(P.harmony, { lit: true, chips: 34, seed: "split" })}</div>
    `;

  // split 2: day arc
  (() => {
    const order = ["abundance", "focus", "harmony", "rest"], angs = [162, 116, 64, 18];
    const pt = (a) => [200 + 138 * Math.cos(a * Math.PI / 180), 282 - 138 * Math.sin(a * Math.PI / 180)];
    let nodes = "";
    order.forEach((id, i) => {
      const p = P[id], [x, y] = pt(angs[i]), up = i === 1 || i === 2;
      const ty = up ? y - 62 : y + 58;
      nodes += `<circle cx="${x}" cy="${y}" r="36" fill="#fff" fill-opacity=".88" stroke="${p.c}" stroke-opacity=".4"/>
        ${candleSVG(p, { lit: true, chips: 18, noWord: true, flameScale: 1.2, attrs: `x="${x - 23}" y="${y - 28}" width="46" height="56"` })}
        <text x="${x}" y="${ty}" text-anchor="middle" font-family="Noto Serif SC,serif" font-weight="600" font-size="14" fill="${p.c}">${p.when} · ${p.zh}</text>
        <text x="${x}" y="${ty + 17}" text-anchor="middle" font-family="Cormorant Garamond,serif" font-style="italic" font-size="13" fill="#6E5853">${p.en}</text>`;
    });
    const r = rng("night"); let nightStars = "";
    for (let i = 0; i < 14; i++) nightStars += star4(250 + r() * 140, 30 + r() * 140, 1.5 + r() * 3, "#B9A6D3");
    $("#dayArc").innerHTML = `<svg viewBox="0 0 400 400" style="width:100%;height:100%" aria-hidden="true">
      ${nightStars}
      <g transform="translate(52 58)"><circle r="20" fill="#F6CF7E" opacity=".35"/><circle r="12" fill="#EDB75A"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${(17 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(17 * Math.sin(a * Math.PI / 180)).toFixed(1)}L${(23 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(23 * Math.sin(a * Math.PI / 180)).toFixed(1)}" stroke="#E0A84A" stroke-width="2" stroke-linecap="round"/>`).join("")}</g>
      <g transform="translate(350 58)"><path d="M6 -16A16 16 0 1 0 14 12 13 13 0 1 1 6 -16Z" fill="#9C88BF"/></g>
      <path d="M62 282A138 138 0 0 1 338 282" fill="none" stroke="#C9974A" stroke-width="1.4" stroke-dasharray="3 6"/>
      <path d="M24 282H376" stroke="#C9974A" stroke-opacity=".35"/>
      ${nodes}</svg>`;
    $("#dayList").innerHTML = order.map((id) => {
      const p = P[id];
      return `<li style="--c:${p.c};--c-soft:${p.soft}"><span class="when">${p.whenEn}</span><span class="what">${p.zh} ${p.en} <small>${p.slot}</small></span></li>`;
    }).join("");
  })();

  // collection cards
  $("#collGrid").innerHTML = PRODUCTS.map((p) => `
    <article class="card" style="--c:${p.c};--c-soft:${p.soft}">
      ${p.trial ? '<span class="badge">小杯试作</span>' : ""}
      <img class="label-img" src="${p.label}" alt="${p.en} 杯底标签：${p.words}" width="92" height="92">
      <h3>${p.zh}</h3><p class="en">${p.en}</p>
      <p class="line">${p.line}</p>
      <dl>
        <div><dt>${ICON.herb}</dt><dd><b>草本药材</b>${p.herbs.map((h) => h[0]).join(" · ")}</dd></div>
        <div><dt>${ICON.drop}</dt><dd><b>植物精油</b>${p.notes.map((n) => n[0]).join(" · ")}</dd></div>
        <div><dt>${ICON.crystal}</dt><dd><b>能量水晶</b>${p.crystals.map((c) => c[0]).join(" · ")}</dd></div>
      </dl>
      <p class="benefit">${p.benefit}</p>
      <button class="pick" data-pick="${p.id}">选这款 · ${money(priceOf("small"))} 起</button>
    </article>`).join("");
  $$("[data-pick]").forEach((b) => b.addEventListener("click", () => { select(b.dataset.pick); $("#shop").scrollIntoView({ behavior: "smooth" }); }));

  /* ---------------- Buy box ---------------- */
  const state = { pid: "harmony", size: "small", qty: 1, view: "front", tab: "notes" };
  const VIEWS = [["front", "正面"], ["lit", "点燃"], ["top", "蜡面"], ["label", "杯底标签"]];

  function stageHTML(p, v) {
    if (v === "label") return `<img class="label-view" src="${p.label}" alt="${p.en} 杯底标签">`;
    if (v === "top") return topSVG(p, { attrs: 'class="top-view"' });
    return candleSVG(p, { lit: v === "lit", chips: 34, attrs: 'class="big-candle"' });
  }
  function renderGallery() {
    const p = P[state.pid], stage = $("#stage");
    stage.style.setProperty("--c", p.c); stage.style.setProperty("--c-soft", p.soft);
    stage.innerHTML = `<span class="tag">${p.zh} · ${p.en}</span>` + stageHTML(p, state.view);
    $("#thumbs").innerHTML = VIEWS.map(([v, name]) => `<button role="tab" aria-selected="${v === state.view}" aria-label="${name}" data-view="${v}" style="background:${p.soft}">${v === "label" ? `<img src="${p.label}" alt="">` : v === "top" ? topSVG(p) : candleSVG(p, { lit: v === "lit", chips: 20 })}</button>`).join("");
    $$("#thumbs [data-view]").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; renderGallery(); }));
  }
  function renderTab() {
    const p = P[state.pid];
    $$(".tab-head button").forEach((b) => b.classList.toggle("active", b.dataset.tab === state.tab));
    let h = "";
    if (state.tab === "notes") h = p.notes.map(([n, d, l]) => `<div class="note-row"><span class="dot"></span><span><b>${n}</b> <span>${d}</span></span><span class="lvl">${l}</span></div>`).join("");
    if (state.tab === "herbs") h = p.herbs.map(([n, d]) => `<div class="note-row"><span class="dot"></span><span><b>${n}</b> <span>${d}</span></span><span></span></div>`).join("");
    if (state.tab === "crystals") h = p.crystals.map(([n, d]) => `<div class="note-row"><span class="dot"></span><span><b>${n}</b> <span>${d}</span></span><span></span></div>`).join("");
    if (state.tab === "who") h = `<p class="who">${p.who}</p>`;
    $("#tabBody").innerHTML = h;
  }
  function renderBuy() {
    const p = P[state.pid], box = $(".buybox");
    if (!sizesFor(p).includes(state.size)) state.size = "small";
    box.style.setProperty("--pc", p.c); box.style.setProperty("--pc-soft", p.soft);
    $("#pCode").textContent = `${p.code} · 已选配方`;
    $("#pTrial").hidden = !p.trial;
    $("#pZh").textContent = p.zh; $("#pEn").textContent = p.en;
    $("#pPrice").textContent = money(priceOf(state.size));
    $("#pPriceNote").textContent = `${SIZES[state.size].zh} ${SIZES[state.size].g}`;
    $("#pTagline").textContent = p.line;
    $("#pBullets").innerHTML = [p.benefit.split(" · ").join("，"), `${p.words}`, "天然大豆蜡 · 植物精油 5% · 草本药材 · 能量水晶"].map((t) => `<li>${t}</li>`).join("");
    $("#scentName").textContent = `${p.zh} ${p.en}`;
    $("#swatches").innerHTML = PRODUCTS.map((q) => `<button class="swatch" role="radio" aria-checked="${q.id === p.id}" aria-label="${q.zh} ${q.en}" style="--c:${q.c};--c-soft:${q.soft}" data-scent="${q.id}"><span>${q.zh}</span></button>`).join("");
    $$("[data-scent]").forEach((b) => b.addEventListener("click", () => select(b.dataset.scent)));
    $("#sizes").innerHTML = Object.entries(SIZES).map(([k, s]) => {
      const off = !sizesFor(p).includes(k);
      return `<button class="size" role="radio" aria-checked="${k === state.size}" data-size="${k}" ${off ? "disabled" : ""}>
        ${k === "large" && !off ? '<span class="flag">更耐用</span>' : ""}
        <span class="radio"></span><span><b>${s.zh} · ${s.g}</b><small>${off ? "聚神目前为小杯试作，大杯即将推出" : s.note}</small></span>
        <span class="sp">${off ? "—" : money(priceOf(k))}</span></button>`;
    }).join("");
    $$("[data-size]").forEach((b) => b.addEventListener("click", () => { if (b.disabled) return; state.size = b.dataset.size; renderBuy(); }));
    $("#pQuote").innerHTML = `${p.quote[0]}<br>${p.quote[1]}<small>${p.gua}</small>`;
    renderTab();
  }
  function select(id) { state.pid = id; state.view = "front"; renderGallery(); renderBuy(); }
  $$(".tab-head button").forEach((b) => b.addEventListener("click", () => { state.tab = b.dataset.tab; renderTab(); }));
  const qtyInput = $("#qty");
  const setQty = (n) => { state.qty = Math.max(1, Math.min(20, n || 1)); qtyInput.value = state.qty; };
  $("#qMinus").addEventListener("click", () => setQty(state.qty - 1));
  $("#qPlus").addEventListener("click", () => setQty(state.qty + 1));
  qtyInput.addEventListener("change", () => setQty(parseInt(qtyInput.value, 10)));
  $("#addCart").addEventListener("click", () => { addToCart(state.pid, state.size, state.qty); toast(`已加入购物车 · ${P[state.pid].zh} ${SIZES[state.size].zh} × ${state.qty}`); });
  $("#buyNow").addEventListener("click", () => { addToCart(state.pid, state.size, state.qty, true); openCheckout(); });

  // Discovery set
  (() => {
    const full = priceOf("small") * PRODUCTS.length, sp = CFG.setPrice || full;
    $("#setCard").innerHTML = `
      <div class="set-art">${PRODUCTS.map((p) => candleSVG(p, { chips: 16, noWord: true })).join("")}</div>
      <div><h3>四款小杯组合 <small>The Discovery Set</small></h3>
      <p>清净、晚安、丰盛、聚神各一杯（小杯 55 g）。一次认识四种香气与能量，也适合作为礼物。</p></div>
      <div class="set-buy"><p>${sp < full ? `<span class="set-was">${money(full)}</span>` : ""}<span class="set-price">${money(sp)}</span></p>
      <button class="btn btn-dark" id="addSet" style="margin-top:8px">加入购物车</button></div>`;
    $("#addSet").addEventListener("click", () => { addToCart("set", "small", 1); toast("已加入购物车 · 四款小杯组合"); });
  })();

  /* ---------------- FAQ ---------------- */
  const FAQ = [
    ["蜡烛由哪些材料制成？", "天然大豆蜡、植物精油（精油浓度为蜡与精油总重的 5%）、干燥草本药材，以及点缀在蜡面的天然水晶碎。每款的草本与水晶搭配都不同，详见上方“系列介绍”。"],
    ["小杯和大杯有什么不同？", "小杯 55 g，适合初次尝试、送礼或书桌等小空间；大杯 140 g，适合客厅、卧室日常长期使用。聚神 Focus 目前为小杯试作款，大杯将于配方定稿后推出。"],
    ["第一次点燃要注意什么？", "第一次点燃时，请让表面的蜡完全融化至杯缘再熄灭，可避免中间凹陷成“隧道”。每次点燃前把烛芯修剪至约 5 mm，单次燃烧建议不超过 4 小时。"],
    ["蜡面的草本和水晶安全吗？", "草本与水晶是装饰与能量寓意的一部分。点燃时若有草本或水晶靠近火焰，请先用镊子轻轻移开。请勿让蜡烛在无人看管时燃烧，并远离儿童、宠物、窗帘及其他易燃物。燃尽后，水晶可清洗后留存。"],
    ["如何下单与付款？", "选好香型和尺寸后加入购物车，填写联系方式与地址并提交。我们会通过 WhatsApp 与你确认订单、运费与付款方式，确认后安排制作与寄出。"],
    ["可以作为礼物吗？", "可以。下单时在备注中写下送礼需求或想附上的话，我们会在确认订单时与你沟通。四款小杯组合也很适合作为礼物。"],
    ["“能量”是什么意思？", "每款蜡烛的草本、水晶与卦象寓意来自传统文化，配合香气，帮助你为不同时刻营造氛围。它们仅供身心放松参考，不能替代医疗建议。"]
  ];
  $("#faqList").innerHTML = FAQ.map(([q, a], i) => `
    <div class="qa"><button aria-expanded="false" aria-controls="ans${i}"><span class="qmark">?</span>${q}<svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="ans" id="ans${i}" role="region"><div>${a}</div></div></div>`).join("");
  $$(".qa button").forEach((b) => b.addEventListener("click", () => {
    const qa = b.parentElement, open = !qa.classList.contains("open");
    qa.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
  }));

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
  const itemName = (it) => (it.pid === "set" ? "四款小杯组合" : `${P[it.pid].zh} ${P[it.pid].en}`);
  const itemSub = (it) => (it.pid === "set" ? "清净 · 晚安 · 丰盛 · 聚神 各 55 g" : `${SIZES[it.size].zh} ${SIZES[it.size].g}`);
  const itemThumb = (it) => (it.pid === "set" ? topSVG(P.harmony) : candleSVG(P[it.pid], { chips: 14, noWord: true }));
  const subtotal = () => cart.reduce((s, it) => s + itemPrice(it) * it.qty, 0);
  const count = () => cart.reduce((s, it) => s + it.qty, 0);

  function saveCart() { store.set("is_cart", cart); renderCart(); }
  function addToCart(pid, size, qty, silent) {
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
      body.innerHTML = `<div class="empty"><svg viewBox="0 0 64 64"><path d="M14 24h36l-3 32H17z"/><path d="M24 24v-5a8 8 0 0 1 16 0v5"/></svg>购物车还是空的<br><a href="#shop" data-close style="color:var(--rose);text-decoration:underline">去挑一款蜡烛</a></div>`;
      foot.innerHTML = ""; bindClose(body); return;
    }
    body.innerHTML = cart.map((it, i) => {
      const p = it.pid === "set" ? { soft: "#FAF1E5" } : P[it.pid];
      return `<div class="line-item"><div class="thumb" style="--c-soft:${p.soft}">${itemThumb(it)}</div>
        <div><b>${itemName(it)}</b><small>${itemSub(it)} · ${money(itemPrice(it))}</small>
        <span class="mini-qty"><button aria-label="减少" data-dec="${i}">−</button><span>${it.qty}</span><button aria-label="增加" data-inc="${i}">+</button></span></div>
        <div class="lp">${money(itemPrice(it) * it.qty)}<button class="rm" data-rm="${i}">移除</button></div></div>`;
    }).join("");
    foot.innerHTML = `<div class="sum-row"><span>小计</span><span>${money(subtotal())}</span></div>
      <div class="sum-row"><span>运费</span><span>确认订单时告知</span></div>
      <div class="sum-row total"><span>合计（未含运费）</span><span>${money(subtotal())}</span></div>
      <button class="btn btn-dark wide" id="toCheckout">去结账</button>`;
    $$("[data-dec]", body).forEach((b) => b.addEventListener("click", () => { const it = cart[b.dataset.dec]; it.qty--; if (it.qty < 1) cart.splice(b.dataset.dec, 1); saveCart(); }));
    $$("[data-inc]", body).forEach((b) => b.addEventListener("click", () => { const it = cart[b.dataset.inc]; it.qty = Math.min(20, it.qty + 1); saveCart(); }));
    $$("[data-rm]", body).forEach((b) => b.addEventListener("click", () => { cart.splice(b.dataset.rm, 1); saveCart(); }));
    $("#toCheckout").addEventListener("click", openCheckout);
  }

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
  function openCheckout() {
    if (!cart.length) { toast("购物车还是空的"); return; }
    const saved = store.get("is_customer", {});
    $("#checkoutView").innerHTML = `
      <h3 id="coTitle">填写订单资料</h3>
      <p class="lead">提交后，我们会通过 WhatsApp 联系你，确认运费与付款方式。</p>
      <div class="co-grid">
        <form id="coForm" novalidate>
          <div class="field"><label for="fName">姓名 <i>*</i></label><input id="fName" autocomplete="name" value="${esc(saved.name || "")}" required><span class="err">请填写姓名</span></div>
          <div class="field"><label for="fPhone">手机 / WhatsApp <i>*</i></label><input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="例如 012-345 6789" value="${esc(saved.phone || "")}" required><span class="err">请填写有效的手机号码</span></div>
          <div class="field"><label>取货方式</label><div class="seg" role="radiogroup"><button type="button" role="radio" data-del="ship" aria-checked="${delivery === "ship"}">邮寄配送</button><button type="button" role="radio" data-del="pickup" aria-checked="${delivery === "pickup"}">约定面交</button></div></div>
          <div class="field" id="addrField"><label for="fAddr">收件地址 <i>*</i></label><textarea id="fAddr" autocomplete="street-address" placeholder="门牌、街道、邮编、城市、州属">${esc(saved.addr || "")}</textarea><span class="err">请填写收件地址</span></div>
          <div class="field"><label for="fNote">备注（选填）</label><textarea id="fNote" placeholder="送礼祝福语、希望收到的日期等"></textarea></div>
          <button class="btn btn-dark wide" type="submit">提交订单</button>
        </form>
        <aside class="co-summary"><h4>订单明细</h4>
          ${cart.map((it) => { const p = it.pid === "set" ? { soft: "#FAF1E5" } : P[it.pid]; return `<div class="line-item"><div class="thumb" style="--c-soft:${p.soft}">${itemThumb(it)}</div><div><b>${itemName(it)}</b><small>${itemSub(it)} × ${it.qty}</small></div><div class="lp">${money(itemPrice(it) * it.qty)}</div></div>`; }).join("")}
          <div class="sum-row total" style="margin-top:12px"><span>小计</span><span>${money(subtotal())}</span></div>
          <p class="fine">运费将依地址在确认订单时告知。所有蜡烛均为手工小批量制作，确认订单后安排出货。</p>
        </aside>
      </div>`;
    const syncAddr = () => { $("#addrField").style.display = delivery === "ship" ? "" : "none"; };
    syncAddr();
    $$("[data-del]").forEach((b) => b.addEventListener("click", () => { delivery = b.dataset.del; $$("[data-del]").forEach((x) => x.setAttribute("aria-checked", x === b)); syncAddr(); }));
    $("#coForm").addEventListener("submit", submitOrder);
    openLayer($("#checkoutModal"));
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function submitOrder(e) {
    e.preventDefault();
    const name = $("#fName").value.trim(), phone = $("#fPhone").value.trim(), addr = $("#fAddr").value.trim(), note = $("#fNote").value.trim();
    const checks = [["#fName", !!name], ["#fPhone", /^[+\d][\d\s-]{7,}$/.test(phone)], ["#fAddr", delivery !== "ship" || addr.length > 6]];
    let ok = true;
    checks.forEach(([s, v]) => { $(s).closest(".field").classList.toggle("invalid", !v); if (!v) ok = false; });
    if (!ok) { const bad = $(".field.invalid input, .field.invalid textarea"); bad && bad.focus(); return; }
    store.set("is_customer", { name, phone, addr });

    const d = new Date(), pad = (n) => String(n).padStart(2, "0");
    const id = `IS${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const order = {
      id, at: d.toISOString(), name, phone, delivery, addr: delivery === "ship" ? addr : "", note,
      items: cart.map((it) => ({ name: itemName(it), sub: itemSub(it), qty: it.qty, price: itemPrice(it) })),
      subtotal: subtotal(), status: "已提交 · 等待确认"
    };
    const orders = store.get("is_orders", []); orders.unshift(order); store.set("is_orders", orders.slice(0, 30));
    cart = []; saveCart();

    const text = orderText(order);
    const wa = CFG.whatsapp ? `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}` : "";
    $("#checkoutView").innerHTML = `<div class="done">
      <div class="seal">${logoSVG()}</div>
      <h3>订单已生成</h3>
      <div class="order-id">${id}</div>
      <p class="lead">${wa ? "最后一步：点击下方按钮，把订单发送到我们的 WhatsApp，我们会尽快回复确认。" : "请复制下方订单内容并发送给我们，我们会尽快回复确认。"}</p>
      <pre>${esc(text)}</pre>
      <div class="btns">
        ${wa ? `<a class="btn btn-dark wide" href="${wa}" target="_blank" rel="noopener">发送订单到 WhatsApp</a>` : ""}
        <button class="btn btn-outline wide" id="copyOrder">复制订单内容</button>
        <button class="btn wide" data-close style="color:var(--ink-2)">继续逛逛</button>
      </div></div>`;
    $("#copyOrder").addEventListener("click", () => copy(text));
    bindClose($("#checkoutView"));
  }
  function orderText(o) {
    const lines = o.items.map((i) => `• ${i.name}（${i.sub}）× ${i.qty} = ${money(i.price * i.qty)}`);
    return [`Into Starlight 订单 ${o.id}`, "", ...lines, "", `小计：${money(o.subtotal)}（运费待确认）`, "",
      `姓名：${o.name}`, `电话：${o.phone}`, `取货：${o.delivery === "ship" ? "邮寄配送" : "约定面交"}`,
      o.addr ? `地址：${o.addr}` : "", o.note ? `备注：${o.note}` : ""].filter((l, i, a) => l !== "" || (a[i - 1] !== "")).join("\n").trim();
  }
  function copy(t) {
    const done = () => toast("订单内容已复制");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    function fallback() { const ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { toast("复制失败，请手动选择文字"); } ta.remove(); }
  }

  /* ---------------- Track order ---------------- */
  function renderTrack(query = "") {
    const orders = store.get("is_orders", []);
    const q = query.trim().toUpperCase();
    const list = q ? orders.filter((o) => o.id.includes(q)) : orders;
    $("#trackView").innerHTML = `
      <h3 id="trTitle">查询订单</h3>
      <p class="lead">输入订单编号，或查看在这台设备上提交过的订单。订单状态更新会通过 WhatsApp 通知你。</p>
      <form class="search-row" id="trForm"><div class="field" style="flex:1;margin:0"><input id="trQ" placeholder="例如 IS261220-K3F9" value="${esc(query)}" aria-label="订单编号"></div><button class="btn btn-dark" type="submit">查询</button></form>
      ${list.length ? list.map((o) => `<div class="order-card"><div class="oh"><span class="oid">${o.id}</span><span class="status">${o.status}</span></div>
        <p class="od">${new Date(o.at).toLocaleString("zh-CN", { dateStyle: "medium", timeStyle: "short" })} · ${o.delivery === "ship" ? "邮寄配送" : "约定面交"} · ${money(o.subtotal)}</p>
        <ul>${o.items.map((i) => `<li>${i.name}（${i.sub}）× ${i.qty}</li>`).join("")}</ul></div>`).join("")
        : `<div class="empty" style="padding:34px 10px">${q ? "这台设备上找不到这个订单编号。<br>如果你在别的设备下单，请直接通过 WhatsApp 询问。" : "这台设备上还没有订单记录。"}</div>`}`;
    $("#trForm").addEventListener("submit", (e) => { e.preventDefault(); renderTrack($("#trQ").value); });
  }

  /* ---------------- Toast & reveal ---------------- */
  let tt;
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2400); }

  $$(".feature, .split-media, .split-copy, .ritual, .card, .gallery, .buybox, .set-card, .faq").forEach((el) => el.classList.add("reveal"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    $$(".reveal").forEach((el) => io.observe(el));
  } else $$(".reveal").forEach((el) => el.classList.add("in"));

  // nav highlight
  const navLinks = $$(".main-nav a[href^='#']");
  const secs = ["top", "collection", "shop"].map((id) => document.getElementById(id));
  window.addEventListener("scroll", () => {
    const y = window.scrollY + 120; let cur = "top";
    secs.forEach((s) => { if (s && s.offsetTop <= y) cur = s.id; });
    navLinks.forEach((a) => a.classList.toggle("pill", a.getAttribute("href") === "#" + cur));
  }, { passive: true });

  select(state.pid);
  renderCart();
})();
