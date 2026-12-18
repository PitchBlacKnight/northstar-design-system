/* Eight campaign directions (exploration). Each renders a feed ad (1200x627), a square (1080x1080) and a docs
   page header (1320x360) from live NorthStar parts: tiles and charts from NS.dash, components from components.css,
   the logo from the active brand pack. No screenshots, so everything follows the brand pack and the theme. */
(function () {
  const NS = window.NS, D = NS.dash, B = NS.brand, C = NS.COUNTS, T = D.T, S = D.series;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- the one set of content every direction uses ---------- */
  const HEAD = ["One token.", "Every screen."];
  const sub = () => `Change one token and ${C.dashboards} dashboard layouts update with it.`;
  const STATS = () => [[C.tokens, "tokens"], [C.components, "components"], [C.dashboards, "dashboard layouts"]];
  const DOC = { over: "Foundations", title: "Brand", desc: "One brand pack sets the logo, the seed colors and the display face. Every token, component, chart and dashboard reads from it." };

  const head = (cls = "") => `<p class="a-head bp-display ${cls}">${HEAD[0]}<br>${HEAD[1]}</p>`;
  const tag = (p) => `<p class="a-tag">${p.tag}</p>`;
  const stats = (cls = "") => `<ul class="a-stats ${cls}">${STATS().map(([n, l]) => `<li><b class="bp-display num">${n}</b><span>${l}</span></li>`).join("")}</ul>`;
  const cta = (p, cls = "") => `<p class="a-cta ${cls}"><b>See it live</b><span>${p.url}</span></p>`;
  const doc = (cls = "") => `<div class="a-doc ${cls}"><p class="a-doc__over">${DOC.over}</p><p class="a-doc__title bp-display">${DOC.title}</p><p class="a-doc__desc">${DOC.desc}</p></div>`;
  const val = (t) => `<span data-val="${t}"></span>`;

  /* ---------- live material ---------- */
  const kpi = (cls, o, v, u = "", cap = "") => `<section class="t ${cls}"><div class="o">${o}</div><div class="d-lg num">${v}${u ? `<span class="u">${u}</span>` : ""}</div>${cap ? `<div class="cap">${cap}</div>` : ""}</section>`;
  const area = (w, h, cls = "", o = {}) => `<section class="t ${cls}"><div class="o">Revenue <em>12 months</em></div>${D.area(Object.assign({ w, h, sets: [{ data: S(24, 22, 64, .1, 3) }, { data: S(24, 16, 36, .08, 9), color: T("chart-series-3"), fill: false, sw: 1.5 }], labels: ["Jan", "Apr", "Jul", "Oct"], fmt: (v) => Math.round(v) + "k" }, o))}</section>`;
  const bars = (w, h, cls = "") => `<section class="t ${cls}"><div class="o">Signups <em>weekly</em></div>${D.bars({ w, h, data: S(14, 18, 60, .3, 5), color: T("chart-series-2") })}</section>`;
  const ring = (size, pct, o, cls = "") => `<section class="t ${cls}"><div class="o">${o}</div>${D.ring({ size, stroke: Math.round(size * .11), pct, label: pct + "%" })}</section>`;
  const stack = (w, h, cls = "") => `<section class="t ${cls}"><div class="o">Plan mix <em>by quarter</em></div>${D.stack({ w, h, sets: [{ data: S(8, 20, 34, .1, 2), color: T("chart-series-1") }, { data: S(8, 12, 22, .1, 4), color: T("chart-series-2") }, { data: S(8, 6, 14, .1, 6), color: T("chart-series-3") }] })}</section>`;
  const comps = (cls = "") => `<div class="a-comps ${cls}" inert>
    <button class="ns-btn">Deploy</button><button class="ns-btn ns-btn--outline">Cancel</button>
    <label class="ns-toggle"><input type="checkbox" role="switch" checked> Live</label>
    <label class="ns-check"><input type="checkbox" checked> Email</label>
    <div class="ns-tabs"><button class="ns-tab" aria-selected="true">Overview</button><button class="ns-tab" aria-selected="false">Nodes</button><button class="ns-tab" aria-selected="false">Access</button></div>
    <input class="ns-slider" type="range" min="0" max="100" value="60" style="--_pct:60%" aria-label="Threshold">
    <div class="ns-progress"><div class="ns-progress__track"><div class="ns-progress__bar" style="--_v:64%"></div></div></div>
    <span class="ns-badge">Live</span><a class="ns-link">Read the docs</a></div>`;

  /* ---------- 1. Assembly: an exploded view of one screen ---------- */
  const ISO = { a: 57 * Math.PI / 180, b: -42 * Math.PI / 180, w: 460, h: 300, gap: 150 };
  const proj = (x, y, z) => { const x1 = x * Math.cos(ISO.b) - y * Math.sin(ISO.b), y1 = x * Math.sin(ISO.b) + y * Math.cos(ISO.b); return [x1, y1 * Math.cos(ISO.a) - z * Math.sin(ISO.a)]; };
  const SW = ["background-primary", "background-surface", "background-elevated", "background-selected", "border-default", "border-strong", "text-secondary", "text-primary", "chart-series-5", "chart-series-4", "chart-series-3", "chart-series-2", "interactive-primary", "interactive-primary-hover", "text-link", "chart-series-1", "focus-ring", "logo-star"];
  function assembly(cx, cy, k, labelDx = 44) {
    const layers = [
      ["01", "Tokens", C.tokens, `<div class="d1-sw">${SW.map((t) => `<i style="--_c:var(--ns-${t})"><span>${t}</span></i>`).join("")}</div>`],
      ["02", "Components", C.components, comps("d1-comps")],
      ["03", "Layouts", C.dashboards, `<div class="d1-lay">${kpi("t--blue", "Uptime", "99.96", "%")}${ring(96, 71, "Memory")}${area(250, 92)}${bars(150, 92)}</div>`],
    ];
    const [rx, ry] = proj(ISO.w / 2, ISO.h / 2, 0), [lx, ly] = proj(-ISO.w / 2, -ISO.h / 2, 0), g = ISO.gap * Math.sin(ISO.a);
    const pt = (x, y) => [cx + x * k, cy + y * k];
    let lines = "", labels = "";
    [[lx, ly], [rx, ry]].forEach(([x, y]) => { const [x1, y1] = pt(x, y + g), [x2, y2] = pt(x, y - g); lines += `<line class="d1-drop" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; });
    layers.forEach(([n, name, count], i) => {
      const [x, y] = pt(rx, ry - (i - 1) * g);
      lines += `<line class="d1-lead" x1="${x + 6}" y1="${y}" x2="${x + labelDx - 8}" y2="${y}"/><circle class="d1-dot" cx="${x}" cy="${y}" r="4"/>`;
      labels += `<p class="d1-lab" style="left:${x + labelDx}px;top:${y}px"><span>${n}</span><b class="bp-display num">${count}</b>${name}</p>`;
    });
    return `<svg class="d1-over" aria-hidden="true">${lines}</svg>
      <div class="d1-stage" style="left:${cx}px;top:${cy}px;--k:${k}" aria-hidden="true"><div class="d1-iso">${layers.map((l, i) => `<div class="d1-layer d1-layer--${i}" style="--z:${(i - 1) * ISO.gap}px">${l[3]}</div>`).join("")}</div></div>${labels}`;
  }
  const d1 = (p) => ({
    hero: `<div class="d1 d1--hero">${assembly(735, 318, .84)}<div class="d1-txt">${B.lockup(p)}${head()}<p class="a-sub">${sub()}</p>${cta(p)}</div></div>`,
    sq: `<div class="d1 d1--sq">${assembly(420, 640, 1.18, 40)}<div class="d1-txt">${B.lockup(p)}${head()}</div><div class="d1-foot">${cta(p)}</div></div>`,
    hd: `<div class="d1 d1--hd">${assembly(985, 186, .6, 30)}${doc()}</div>`,
  });

  /* ---------- 2. Seam: one screen, two brands, one hard line ---------- */
  const mosaic = (kind) => kind === "hero" ? `<div class="d2-grid d2-grid--hero">
      ${kpi("t--ink k1", "Tokens", C.tokens)}${kpi("t--ink k2", "Components", C.components)}
      <section class="t t--blue hl"><p class="a-tag">%TAG%</p>${head()}<p class="a-sub">${sub()}</p></section>
      <div class="rg">${ring(150, 71, "Memory")}</div><div class="ar">${area(440, 150)}</div><div class="br">${bars(350, 170)}</div>
      ${kpi("t--ink k3", "Dashboard layouts", C.dashboards)}<section class="t t--line ct"><div class="o">See it live</div><div class="d-sm">%URL%</div></section></div>`
    : kind === "sq" ? `<div class="d2-grid d2-grid--sq">
      ${kpi("t--ink k1", "Tokens", C.tokens)}${kpi("t--ink k2", "Components", C.components)}${kpi("t--ink k3", "Dashboard layouts", C.dashboards)}
      <div class="ar">${area(600, 150)}</div><div class="rg">${ring(140, 71, "Memory")}</div>
      <section class="t t--blue hl"><p class="a-tag">%TAG%</p>${head()}<p class="a-sub">${sub()}</p></section>
      <div class="br">${bars(440, 210)}</div><div class="st">${stack(440, 210)}</div></div>`
    : `<div class="d2-grid d2-grid--hd">${kpi("t--ink k1", "Tokens", C.tokens)}${kpi("t--blue k2", "Components", C.components)}<div class="ar">${area(380, 190)}</div><div class="rg">${ring(150, 71, "Memory")}</div></div>`;
  const seam = (p, kind) => { const o = B.PACKS[B.other(p.id)], fill = (m, q) => m.replace(/%TAG%/g, q.tag).replace(/%URL%/g, q.url);
    return `<div class="d2-half d2-a">${fill(mosaic(kind), p)}</div><div class="d2-half d2-b" data-bp-scope="other" aria-hidden="true">${fill(mosaic(kind), o)}</div><i class="d2-line" aria-hidden="true"></i><span class="d2-lab d2-lab--a">pack: ${p.id}</span><span class="d2-lab d2-lab--b" data-bp-scope="other">pack: ${o.id}</span>`; };
  const d2 = (p) => ({
    hero: `<div class="d2 d2--hero">${seam(p, "hero")}</div>`,
    sq: `<div class="d2 d2--sq">${seam(p, "sq")}</div>`,
    hd: `<div class="d2 d2--hd">${doc()}<div class="d2-strip">${seam(p, "hd")}</div></div>`,
  });

  /* ---------- 3. One tile: a single dashboard tile at billboard scale ---------- */
  const inkArea = (w, h) => D.area({ w, h, sets: [{ data: S(28, 20, 66, .12, 3), color: "var(--ink)", fillTop: .14, sw: 4 }], grid: false, pad: [6, 6, 6, 6], ink: "var(--ns-interactive-primary)" });
  const inkBars = (w, h) => D.bars({ w, h, data: S(16, 16, 60, .3, 5), color: "var(--ink)", gap: 10, pad: [4, 0, 4, 0] });
  const d3 = (p) => ({
    hero: `<section class="t t--blue d3 d3--hero"><div class="o">${B.lockup(p)}<em>${p.tag}</em></div><p class="d3-num bp-display num" aria-hidden="true">${C.tokens}</p><p class="d3-unit"><span class="x-vh">${C.tokens} </span>tokens</p>
      <div class="d3-side">${head()}<p class="a-sub">${sub()}</p><div class="d3-chart" aria-hidden="true">${inkArea(400, 120)}</div>${cta(p)}</div></section>`,
    sq: `<section class="t t--teal d3 d3--sq"><div class="o">${B.lockup(p)}<em>${p.tag}</em></div><div class="d3-side">${head()}<p class="a-sub">One system, ${C.components} components, three themes.</p>${cta(p)}</div>
      <div class="d3-chart" aria-hidden="true">${inkBars(984, 190)}</div><p class="d3-num bp-display num" aria-hidden="true">${C.components}</p><p class="d3-unit"><span class="x-vh">${C.components} </span>components</p></section>`,
    hd: `<section class="t t--blue d3 d3--hd">${doc()}<p class="d3-num bp-display num" aria-hidden="true">${C.dashboards}</p><p class="d3-unit">${C.dashboards} dashboard layouts read this page's tokens</p></section>`,
  });

  /* ---------- 4. Fan deck: the tokens as a paint fan ---------- */
  const FAN = ["background-surface", "background-elevated", "background-selected", "border-default", "border-strong", "text-secondary", "chart-series-5", "chart-series-4", "chart-series-3", "chart-series-2", "interactive-primary", "text-link", "chart-series-1", "logo-star"];
  const fan = (x, y, len, w, from, to) => `<div class="d4-fan" style="left:${x}px;top:${y}px;--len:${len}px;--w:${w}px" aria-hidden="true">${FAN.map((t, i) => `<div class="d4-chip" style="--r:${(from + (to - from) * i / (FAN.length - 1)).toFixed(1)}deg;--_c:var(--ns-${t})"><span class="d4-plate"><b>${t}</b>${val(t)}</span></div>`).join("")}<i class="d4-rivet"></i></div>`;
  const d4 = (p) => ({
    hero: `<div class="d4 d4--hero">${fan(850, 585, 480, 128, -64, 58)}<div class="d4-txt">${B.lockup(p)}${head()}<p class="a-sub">${sub()}</p></div><div class="d4-foot">${stats()}${cta(p)}</div></div>`,
    sq: `<div class="d4 d4--sq">${fan(540, 1000, 590, 150, -68, 68)}<div class="d4-txt">${B.lockup(p)}${head()}</div><div class="d4-foot">${cta(p)}</div></div>`,
    hd: `<div class="d4 d4--hd">${fan(1040, 440, 400, 104, -58, 52)}${doc()}</div>`,
  });

  /* ---------- 5. Line map: the system as a transit line ---------- */
  const LINES = [["chart-series-1", "Dark"], ["interactive-primary", "Light"], ["chart-series-3", "High Contrast"]];
  const route = (pts, gap = 22) => LINES.map(([t], i) => { const d = i * gap; return `<path d="M${pts.map(([x, y, bend]) => `${x + (bend ? .414 * d : 0)},${y + d}`).join(" L")}" style="stroke:var(--ns-${t})"/>`; }).join("");
  const stop = (x, y, rot = 0, gap = 22) => `<rect class="d5-stop" x="-13" y="-13" width="26" height="${gap * 2 + 26}" rx="13" transform="translate(${x},${y}) rotate(${rot})"/>`;
  const stopLab = (x, y, n, l, cls = "") => `<p class="d5-lab ${cls}" style="left:${x}px;top:${y}px"><b class="bp-display num">${n}</b>${l}</p>`;
  const legend = () => `<ul class="d5-leg">${LINES.map(([t, l]) => `<li><i style="background:var(--ns-${t})"></i>${l}</li>`).join("")}</ul>`;
  const d5 = (p) => ({
    hero: `<div class="d5 d5--hero"><div class="d5-sign">${B.lockup(p)}<span>${p.tag}</span></div>${head()}
      <svg class="d5-map" viewBox="0 0 1200 627" aria-hidden="true">${route([[-30, 478], [372, 478, 1], [540, 310, 1], [1230, 310]])}${stop(190, 478)}${stop(730, 310)}${stop(1010, 310)}</svg>
      ${stopLab(190, 448, C.tokens, "Tokens")}${stopLab(730, 392, C.components, "Components", "is-below")}${stopLab(1010, 392, C.dashboards, "Dashboard layouts", "is-below")}
      ${legend()}${cta(p)}</div>`,
    sq: `<div class="d5 d5--sq"><div class="d5-sign">${B.lockup(p)}<span>${p.tag}</span></div>${head()}<p class="a-sub">${sub()}</p>
      <svg class="d5-map" viewBox="0 0 1080 1080" aria-hidden="true">${route([[-30, 850], [300, 850, 1], [560, 590, 1], [1110, 590]], 26)}${stop(170, 850, 0, 26)}${stop(700, 590, 0, 26)}${stop(930, 590, 0, 26)}</svg>
      ${stopLab(170, 822, C.tokens, "Tokens")}${stopLab(700, 690, C.components, "Components", "is-below")}${stopLab(930, 690, C.dashboards, "Dashboard layouts", "is-below")}
      ${legend()}${cta(p)}</div>`,
    hd: `<div class="d5 d5--hd">${doc()}<svg class="d5-map" viewBox="0 0 1320 360" aria-hidden="true">${route([[-30, 262], [1350, 262]], 14).replace(/<path/g, '<path class="thin"')}${[150, 420, 690, 960, 1200].map((x, i) => `<rect class="d5-stop${i === 0 ? " is-cur" : ""}" x="${x - 10}" y="252" width="20" height="48" rx="10"/>`).join("")}</svg>
      ${["Overview", "Brand tokens", "Theming guide", "Logo usage", "Campaign templates"].map((l, i) => `<p class="d5-page${i === 0 ? " is-cur" : ""}" style="left:${[150, 420, 690, 960, 1200][i]}px">${l}</p>`).join("")}</div>`,
  });

  /* ---------- 6. Spec plate: one row of the token table at poster size ---------- */
  const reads = () => `<div class="d6-reads" inert><button class="ns-btn">Deploy</button><label class="ns-check"><input type="checkbox" checked> Email</label><label class="ns-toggle"><input type="checkbox" role="switch" checked> Live</label><input class="ns-slider" type="range" min="0" max="100" value="60" style="--_pct:60%" aria-label="Threshold"><div class="ns-tabs"><button class="ns-tab" aria-selected="true">Overview</button><button class="ns-tab" aria-selected="false">Nodes</button></div><div class="ns-progress"><div class="ns-progress__track"><div class="ns-progress__bar" style="--_v:64%"></div></div></div></div>`;
  const block = (p) => `<dl class="d6-block"><div><dt>System</dt><dd>${p.name} DS</dd></div><div><dt>Tokens</dt><dd class="num">${C.tokens}</dd></div><div><dt>Components</dt><dd class="num">${C.components}</dd></div><div><dt>Layouts</dt><dd class="num">${C.dashboards}</dd></div><div><dt>Themes</dt><dd>Dark, Light, High Contrast</dd></div><div class="wide"><dt>See it live</dt><dd>${p.url}</dd></div></dl>`;
  const d6 = (p) => ({
    hero: `<div class="d6 d6--hero"><div class="d6-top">${B.lockup(p)}<p class="d6-claim bp-display">${HEAD.join(" ")}</p></div>
      <p class="d6-over">Token</p><p class="d6-name">--ns-interactive-primary</p>
      <div class="d6-row"><i class="d6-chip"></i><div class="d6-val"><b>${val("interactive-primary")}</b><span>Action color. Fills primary buttons, checked controls, sliders, toggles and every selection indicator.</span></div><div class="d6-use"><p class="d6-over">Read by</p>${reads()}</div></div>${block(p)}</div>`,
    sq: `<div class="d6 d6--sq"><div class="d6-top">${B.lockup(p)}<p class="d6-claim bp-display">${HEAD.join(" ")}</p></div>
      <p class="d6-over">Token</p><p class="d6-name">--ns-interactive<wbr>-primary</p><i class="d6-chip"></i>
      <div class="d6-val"><b>${val("interactive-primary")}</b><span>Action color. Fills primary buttons, checked controls, sliders, toggles and every selection indicator.</span></div>
      <div class="d6-use"><p class="d6-over">Read by</p>${reads()}</div>${block(p)}</div>`,
    hd: `<div class="d6 d6--hd">${doc()}<table class="d6-tbl"><caption class="d6-over">Set by the pack</caption>${[["interactive-primary", "action"], ["text-link", "accent"], ["chart-series-3", "support"], ["background-primary", "page"]].map(([t, r]) => `<tr><td><i style="background:var(--ns-${t})"></i></td><th scope="row">--ns-${t}</th><td>${val(t)}</td><td>${r}</td></tr>`).join("")}</table></div>`,
  });

  /* ---------- 7. Broadsheet: the launch as a front page ---------- */
  const AG = ["interactive-primary", "text-link", "focus-ring", "chart-series-1", "chart-series-2", "chart-series-3", "chart-series-4", "background-primary", "background-elevated", "background-selected", "border-default", "text-secondary"];
  const agate = (n) => `<table class="d7-ag"><caption>Token values, as set by this pack</caption>${AG.slice(0, n).map((t) => `<tr><th scope="row"><i style="background:var(--ns-${t})"></i>${t}</th><td>${val(t)}</td></tr>`).join("")}</table>`;
  const fig = (w, h) => `<figure class="d7-fig">${D.area({ w, h, sets: [{ data: S(24, 22, 64, .1, 3) }, { data: S(24, 16, 36, .08, 9), color: T("chart-series-3"), fill: false, sw: 1.5 }], labels: ["Jan", "Apr", "Jul", "Oct"], fmt: (v) => Math.round(v) + "k", ink: "var(--ns-background-primary)" })}<figcaption><b>Fig. 1</b> A revenue chart from the system. Its lead series reads the accent token.</figcaption></figure>`;
  const d7 = (p) => ({
    hero: `<div class="d7 d7--hero"><div class="d7-mast"><span>${p.tag}</span>${B.lockup(p)}<span>Launch edition</span></div>
      <div class="d7-body"><div class="d7-lead">${head()}<p class="d7-deck">${sub()} ${C.tokens} tokens and ${C.components} components, in Dark, Light and High Contrast.</p>${cta(p)}</div>${fig(430, 250)}${agate(12)}</div></div>`,
    sq: `<div class="d7 d7--sq"><div class="d7-mast"><span>${p.tag}</span>${B.lockup(p)}<span>Launch edition</span></div>
      ${head()}<p class="d7-deck">${sub()} ${C.tokens} tokens and ${C.components} components, in Dark, Light and High Contrast.</p><div class="d7-body">${fig(560, 330)}${agate(12)}</div>${cta(p)}</div>`,
    hd: `<div class="d7 d7--hd"><div class="d7-mast"><span>${DOC.over}</span><span>${p.name} DS</span><span>Section 1 of 5</span></div><p class="a-doc__title bp-display">${DOC.title}</p><p class="d7-deck">${DOC.desc}</p></div>`,
  });

  /* ---------- 8. Small: one control, true size, and room around it ---------- */
  const tiny = () => `<span class="d8-obj" inert><label class="ns-toggle"><input type="checkbox" role="switch" checked aria-label="A NorthStar toggle, on"></label></span>`;
  const copy = (p) => `<div class="d8-copy"><p>This switch takes its color from one token. So does every primary button, checked box, slider and selected tab in the system.</p><p>Change that token and every place that reads it changes too, in Dark, Light and High Contrast. Nothing is repainted by hand.</p><p>${p.name} DS has ${C.tokens} tokens, ${C.components} components and ${C.dashboards} dashboard layouts. ${p.url}</p></div>`;
  const d8 = (p) => ({
    hero: `<div class="d8 d8--hero">${tiny()}<p class="d8-head bp-display">${HEAD.join(" ")}</p>${copy(p)}<div class="d8-sig">${B.lockup(p)}</div></div>`,
    sq: `<div class="d8 d8--sq">${tiny()}<p class="d8-head bp-display">${HEAD.join(" ")}</p>${copy(p)}<div class="d8-sig">${B.lockup(p)}</div></div>`,
    hd: `<div class="d8 d8--hd">${tiny()}<div class="a-doc"><p class="a-doc__over">${DOC.over}</p><p class="d8-head bp-display">${DOC.title}</p><p class="a-doc__desc">${DOC.desc}</p></div></div>`,
  });

  const DIRS = [
    { id: "assembly", name: "Assembly", kind: "Showpiece", r: d1, idea: "The ad is an exploded view. One screen is pulled apart into the three layers that make it: tokens, components, layout.",
      refs: ["Exploded-view assembly drawings, as in watch movement diagrams and flat-pack instruction sheets. Taken: one axis, parts floated apart in build order, numbered leaders.", "The existing NorthStar assembly film. Taken: the idea that the system is shown being put together."] },
    { id: "seam", name: "Seam", kind: "Showpiece", r: d2, idea: "One dashboard, two brands, one hard line. Each half is the same markup reading a different brand pack, so the ad is the feature.",
      refs: ["The cleaning test strip in painting conservation: one canvas, a hard edge, two states. Taken: nothing changes but the surface.", "Josef Albers, Interaction of Color plates. Taken: the same form shown twice so the eye compares color alone."] },
    { id: "one-tile", name: "One tile", kind: "Material", r: d3, idea: "The ad is a single dashboard tile at billboard scale: one number, one label, one chart, cropped hard.",
      refs: ["Reid Miles sleeves for Blue Note. Taken: one flat color, type cropped by the edge, nothing centered.", "Otl Aicher, Munich 1972 posters. Taken: flat fields with no outlines and one bright accent."] },
    { id: "fan-deck", name: "Fan deck", kind: "Material", r: d4, idea: "The tokens are a paint fan. Every chip is a live semantic token with its name and current value, pinned on one rivet.",
      refs: ["Paint and ink fan decks. Taken: the rivet, the labeled plate on each chip, neutrals running into color.", "Printed color swatch cards. Taken: the name and the value sit on the sample itself."] },
    { id: "line-map", name: "Line map", kind: "Material", r: d5, idea: "The system is drawn as a transit line. Tokens, components and layouts are stops; the three themes are three lines running together.",
      refs: ["Massimo Vignelli's 1972 New York subway diagram. Taken: 45 and 90 degree geometry, a dot for every stop, parallel colored lines.", "Chicago 'L' platform signs. Taken: the color band with the name set plainly on it."] },
    { id: "spec-plate", name: "Spec plate", kind: "Material", r: d6, idea: "The ad is one row of the token table at poster size: the name, the value, and the real components that read it.",
      refs: ["Engineering drawing title blocks. Taken: the ruled grid of small labeled fields along the bottom edge.", "Braun product data sheets of the 1960s. Taken: one object, hairlines, small captions, no decoration."] },
    { id: "broadsheet", name: "Broadsheet", kind: "Material", r: d7, idea: "The launch is a front page: masthead, headline, a figure with a caption, and token values set like a stock table.",
      refs: ["Newspaper front pages and their market tables. Taken: masthead rules, a deck under the headline, agate type for figures.", "Scientific journal figures. Taken: the numbered caption that says what the chart shows."] },
    { id: "small", name: "Small", kind: "Rule-breaker", r: d8, idea: "No dashboard and no big headline. One control at its true size in an empty field, with the argument in small type below.",
      refs: ["Doyle Dane Bernbach's 1959 Volkswagen ad, Think small. Taken: the ratio of empty space to object, and long plain copy in three columns.", "Rule broken: the 2026-11-08 campaign pick, where the ad is a dashboard, and the convention that an ad leads with its largest type."] },
  ];

  /* ---------- page ---------- */
  const SIZE = { hero: [1200, 627, "Feed ad, 1200 x 627"], sq: [1080, 1080, "Square, 1080 x 1080"], hd: [1320, 360, "Docs page header"] };
  const board = (d, k, html) => `<figure class="x-fig x-fig--${k}"><div class="x-fit" style="--w:${SIZE[k][0]};--h:${SIZE[k][1]}"><div class="ab ab--${k}" data-dir="${d.id}">${html}</div></div><figcaption>${SIZE[k][2]}</figcaption></figure>`;
  function render() {
    const p = B.current.pack;
    $("#directions").innerHTML = DIRS.map((d, i) => { const o = d.r(p); return `<article class="x-dir" id="d-${d.id}" aria-labelledby="h-${d.id}">
      <header class="x-dir__head"><span class="x-dir__n num">${String(i + 1).padStart(2, "0")}</span><div><h2 id="h-${d.id}">${d.name} <span class="ns-badge ns-badge--outline">${d.kind}</span></h2><p class="x-dir__idea">${d.idea}</p></div>
      <ul class="x-dir__refs">${d.refs.map((r) => `<li><b>Reference, not shown.</b> ${r}</li>`).join("")}</ul></header>
      <div class="x-dir__row">${board(d, "hero", o.hero)}${board(d, "sq", o.sq)}</div>${board(d, "hd", o.hd)}</article>`; }).join("");
    $$("[data-bp-scope]").forEach((el) => B.scope(el, B.other(p.id)));
    $$("[data-val]").forEach((el) => { el.textContent = getComputedStyle(el).getPropertyValue("--ns-" + el.dataset.val).trim().toLowerCase(); });
    fit();
  }
  const fit = () => $$(".x-fit").forEach((el) => el.style.setProperty("--s", el.clientWidth / parseFloat(el.style.getPropertyValue("--w"))));

  function panel() {
    const { pack: p, report, theme } = B.current, pairs = B.measure(), bad = pairs.filter((x) => !x.pass);
    const seeds = p.shipped ? Object.entries(p.seedTokens).map(([k, t]) => [k, getComputedStyle(document.documentElement).getPropertyValue("--ns-" + t).trim()]) : Object.entries(p.seeds);
    $("#x-pack").innerHTML = `<h2>${B.mark(p)}${p.name} pack <small>${theme}</small></h2>
      <p class="x-pack__note">${p.shipped ? "The shipped token set. Nothing is generated for it." : p.note}</p>
      <ul class="x-pack__seeds">${seeds.map(([k, v]) => `<li><i style="background:${v}"></i><b>${k}</b><code>${v}</code></li>`).join("")}<li><i class="x-pack__face bp-display">Aa</i><b>display</b><code>${p.display.family.split(",")[0].replace(/"/g, "")}</code></li></ul>
      <h3>Moved to hold AA</h3>${report.length ? `<ul class="x-pack__rep">${report.map((r) => `<li><i style="background:${r.seed}"></i><i style="background:${r.out}"></i><span><code>${r.token}</code> ${r.seed} to ${r.out}: ${r.before.toFixed(1)} to ${r.after.toFixed(1)}:1 (needs ${r.target}). ${r.why}.</span></li>`).join("")}</ul>` : `<p class="x-pack__note">${p.shipped ? "Not applicable." : "No seed needed moving in this theme."}</p>`}
      <p class="x-pack__sum ${bad.length ? "is-bad" : ""}"><b>${pairs.length - bad.length} of ${pairs.length}</b> contrast pairs pass, measured on the live page.${bad.map((x) => ` <code>${x.fg}</code> on <code>${x.bg}</code> is ${x.ratio.toFixed(2)}:1.`).join("")}</p>`;
  }

  function radios(group, onPick) {
    const btns = $$("button", group);
    const pick = (b, focus) => { btns.forEach((x) => { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; }); if (focus) b.focus(); onPick(b.dataset.v); };
    btns.forEach((b, i) => { b.addEventListener("click", () => pick(b)); b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(btns[(i + d + btns.length) % btns.length], true); } }); });
    return (v) => btns.forEach((x) => { x.setAttribute("aria-checked", x.dataset.v === v); x.tabIndex = x.dataset.v === v ? 0 : -1; });
  }

  let brand = "northstar", theme = "dark";
  const go = () => { B.apply(brand, theme); $("#x-lockup").innerHTML = B.lockup(B.current.pack); render(); panel(); try { history.replaceState(null, "", `?brand=${brand}&theme=${theme}${location.hash}`); } catch (e) {} };
  B.snapshot();
  const q = new URLSearchParams(location.search);
  if (B.PACKS[q.get("brand")]) brand = q.get("brand");
  theme = ["dark", "light"].includes(q.get("theme")) ? q.get("theme") : B.PACKS[brand].theme;
  const setTheme = radios($("#x-theme"), (v) => { theme = v; go(); });
  const setBrand = radios($("#x-brand"), (v) => { brand = v; theme = B.PACKS[v].theme; setTheme(theme); go(); });
  setBrand(brand); setTheme(theme);
  $("#x-toc").innerHTML = DIRS.map((d, i) => `<a href="#d-${d.id}"><span class="num">${String(i + 1).padStart(2, "0")}</span>${d.name}</a>`).join("");
  $("#x-counts").textContent = `${C.tokens} tokens, ${C.components} components, ${C.dashboards} dashboard layouts`;
  go();
  new ResizeObserver(fit).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
