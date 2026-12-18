/* Brand pack layer (exploration, not shipped).
   A pack is a logo, 1 to 3 seed colors, an optional display face and copy strings.
   NS.brand.generate(pack, theme) returns semantic token overrides for that theme plus a report of every
   seed that had to move to hold WCAG 2.2 AA. NS.brand.apply(id, theme) writes them to the page.
   The NorthStar pack is the shipped token set: nothing is generated for it. */
(function () {
  const NS = (window.NS = window.NS || {});

  /* ---------- color math: sRGB <-> OKLCH, WCAG contrast ---------- */
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  const hex2rgb = (h) => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map((x) => x + x).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  const rgb2hex = (rgb) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
  const toLch = (hex) => {
    const [r, g, b] = hex2rgb(hex).map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(a, bb), (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360];
  };
  const toRgb = (L, C, H) => {
    const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(gam);
  };
  const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);
  /* a color at lightness L, chroma C, hue H; chroma is reduced until the color fits sRGB */
  const ok = (L, C, H) => {
    L = Math.max(0, Math.min(1, L));
    if (inGamut(toRgb(L, C, H))) return rgb2hex(toRgb(L, C, H));
    let lo = 0, hi = C;
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; inGamut(toRgb(L, mid, H)) ? (lo = mid) : (hi = mid); }
    return rgb2hex(toRgb(L, lo, H));
  };
  const lum = (hex) => { const [r, g, b] = hex2rgb(hex).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* move lightness (hue and chroma kept) until the color holds `target` against every background */
  const fit = (hex, bgs, target) => {
    bgs = [].concat(bgs);
    let [L, C, H] = toLch(hex), out = hex, n = 0;
    const dir = lum(bgs[0]) < 0.18 ? 1 : -1;
    const low = () => Math.min(...bgs.map((b) => ratio(out, b)));
    while (low() < target && n++ < 200) { L += dir * 0.004; out = ok(L, C, H); }
    return out;
  };

  /* ---------- packs ---------- */
  const PACKS = {
    northstar: {
      id: "northstar", name: "NorthStar", tag: "NORTHSTAR DS", url: "mikelrosenthal.com/northstar", shipped: true, theme: "dark",
      display: { family: '"Open Sans", system-ui, sans-serif', weight: 800, track: "-0.035em" },
      seedTokens: { primary: "blue-500", accent: "teal-500", support: "purple-500" },
      logo: null, /* drawn by js/logo.js */
    },
    easting: {
      id: "easting", name: "Easting", tag: "EASTING DS", url: "easting.example/ds", theme: "light",
      note: "Invented demo brand. A survey and mapping company: the mark is the triangulation station symbol from topographic maps.",
      display: { family: '"Besley", Georgia, serif', weight: 800, track: "-0.02em" },
      seeds: { primary: "#e5482d", accent: "#1e7a5a", support: "#c8962e" },
      neutral: "support",
      logo: { box: [320, 304], body: '<path fill-rule="evenodd" d="M160 8L312 280L8 280Z M160 76L254 244L66 244Z"/>', spark: '<circle cx="160" cy="189" r="29"/>' },
    },
  };

  /* ---------- generator ---------- */
  function generate(pack, theme) {
    const report = [];
    if (pack.shipped) return { vars: {}, report };
    const dark = theme !== "light";
    const [, pC, pH] = toLch(pack.seeds.primary);
    const accent = pack.seeds.accent || ok(0.7, pC, (pH + 150) % 360);
    const support = pack.seeds.support || ok(0.65, pC * 0.8, (pH + 60) % 360);
    const [, , aH] = toLch(accent);
    const [, , nH] = toLch(pack.neutral === "support" ? support : pack.seeds.primary);
    const nC = dark ? 0.014 : 0.012;
    const n = (L, c = nC) => ok(L, c, nH);
    const v = {};
    const set = (k, val) => (v["--ns-" + k] = val);
    /* a seed in a role: fitted against its backgrounds, logged when it had to move */
    const role = (token, seed, bgs, target, why) => {
      const bg0 = [].concat(bgs)[0], out = fit(seed, bgs, target);
      if (out.toLowerCase() !== seed.toLowerCase()) report.push({ token, seed, out, before: ratio(seed, bg0), after: ratio(out, bg0), target, why });
      set(token, out);
      return out;
    };

    /* neutrals */
    const bg = dark
      ? { primary: n(0.15), secondary: n(0.17), surface: n(0.185), elevated: n(0.235), shell: n(0.172), selected: ok(0.29, 0.05, pH), inverse: n(0.975), track: n(0.2), band: n(0.2), grid: n(0.32), inset: n(0.125) }
      : { primary: n(0.972, 0.016), secondary: n(0.955, 0.016), surface: n(0.992, 0.008), elevated: n(0.996, 0.006), shell: n(0.948, 0.018), selected: ok(0.94, 0.035, pH), inverse: n(0.17), track: n(0.9, 0.02), band: n(0.94, 0.018), grid: n(0.86, 0.02), inset: n(0.96, 0.016) };
    for (const k of ["primary", "secondary", "surface", "elevated", "shell", "selected", "inverse"]) set("background-" + k, bg[k]);
    set("layer-01", bg.surface); set("layer-02", bg.elevated); set("layer-03", dark ? n(0.27) : bg.secondary);
    const text = dark ? { primary: n(0.985, 0.004), secondary: n(0.84), tertiary: n(0.74), disabled: n(0.52), inverse: n(0.15) } : { primary: n(0.2, 0.02), secondary: n(0.42, 0.02), tertiary: n(0.5, 0.02), disabled: n(0.76), inverse: n(0.985, 0.004) };
    for (const k in text) set("text-" + k, text[k]);
    const bd = dark ? [n(0.28), n(0.34), n(0.52)] : [n(0.9, 0.018), n(0.84, 0.02), n(0.6, 0.02)];
    set("border-subtle", bd[0]); set("border-default", bd[1]); set("border-strong", bd[2]);
    ["01", "02", "03"].forEach((i) => { set("border-subtle-" + i, bd[0]); set("border-strong-" + i, bd[2]); });
    set("interactive-secondary-bg", dark ? n(0.26) : n(0.94, 0.018)); set("interactive-secondary-hover", dark ? n(0.31) : n(0.9, 0.02));

    /* action: white label text must hold 4.5:1 on the fill, and the fill 3:1 on the page */
    const white = "#ffffff";
    let primary = pack.seeds.primary, moved = 0;
    { let [L, C, H] = toLch(primary); while (ratio(white, primary) < 4.5 && moved++ < 200) { L -= 0.004; primary = ok(L, C, H); } }
    if (moved) report.push({ token: "interactive-primary", seed: pack.seeds.primary, out: primary, before: ratio(white, pack.seeds.primary), after: ratio(white, primary), target: 4.5, why: "white button label on the action color" });
    primary = fit(primary, [bg.primary, bg.elevated], 3);
    set("interactive-primary", primary); set("text-on-color", white);
    { const [L, C, H] = toLch(primary); set("interactive-primary-hover", ok(L - 0.05, C, H)); set("interactive-primary-active", ok(L - 0.09, C, H)); set("focus-field", ok(L - 0.05, C, H)); }
    set("status-info", fit(pack.seeds.primary, [bg.elevated], 4.5));

    /* accent: links, accent text and the focus ring */
    const link = role("text-link", accent, [bg.primary, bg.elevated, bg.selected], 4.5, "link text on page, tile and selected surfaces");
    set("text-accent", link);
    role("focus-ring", accent, [bg.primary, bg.elevated], 3, "focus ring on page and tile");
    role("logo-star", accent, [bg.primary, bg.shell], 3, "logo accent on page and shell");

    /* data: five series, each 3:1 on the tile; series 1 also carries ink when used as a tile color */
    const tile = bg.elevated, ink = dark ? text.inverse : text.primary;
    let s1 = role("chart-series-1", accent, [tile], 3, "chart mark on a tile");
    if (ratio(s1, ink) < 4.5) { const b = s1; let [L, C, H] = toLch(s1), k = 0; while (ratio(s1, ink) < 4.5 && k++ < 200) { L += 0.004; s1 = ok(L, C, H); } report.push({ token: "chart-series-1", seed: b, out: s1, before: ratio(b, ink), after: ratio(s1, ink), target: 4.5, why: "text on an accent-colored tile" }); set("chart-series-1", s1); }
    role("chart-series-2", pack.seeds.primary, [tile], 3, "chart mark on a tile");
    role("chart-series-3", support, [tile], 3, "chart mark on a tile");
    role("chart-series-4", ok(dark ? 0.7 : 0.55, 0.11, (aH + 70) % 360), [tile], 3, "chart mark on a tile");
    set("chart-series-5", dark ? n(0.66, 0.02) : n(0.58, 0.02));
    set("viz-1", v["--ns-chart-series-1"]); set("viz-2", v["--ns-chart-series-3"]); set("viz-4", v["--ns-chart-series-2"]); set("viz-7", v["--ns-chart-series-4"]);
    set("chart-ramp-from", v["--ns-chart-series-2"]);
    set("widget-bg", tile); set("widget-inset", bg.inset); set("widget-track", bg.track); set("widget-band", bg.band); set("widget-grid", bg.grid);
    set("widget-muted", dark ? n(0.66, 0.02) : n(0.58, 0.02));
    set("chart-label-text", fit(dark ? n(0.8, 0.02) : n(0.5, 0.02), [tile], 4.5));
    /* the shipped tile sheen darkens a corner by 26%: right on navy, heavy on a pale tile, so light packs soften it */
    if (!dark) v["--ns-chart-sheen"] = "linear-gradient(150deg, transparent 0%, transparent 42%, color-mix(in srgb, #000000 5%, transparent) 100%)";
    return { vars: v, report };
  }

  /* every pair the page relies on, measured on the live values (used by the report panel and the check) */
  const PAIRS = [
    ["text-primary", "background-primary", 4.5], ["text-secondary", "background-primary", 4.5], ["text-secondary", "background-elevated", 4.5],
    ["text-on-color", "interactive-primary", 4.5], ["interactive-primary", "background-primary", 3], ["text-link", "background-primary", 4.5], ["text-link", "background-elevated", 4.5],
    ["focus-ring", "background-primary", 3], ["logo-star", "background-primary", 3], ["chart-series-1", "widget-bg", 3], ["chart-series-2", "widget-bg", 3],
    ["chart-series-3", "widget-bg", 3], ["chart-series-4", "widget-bg", 3], ["chart-label-text", "widget-bg", 4.5],
  ];
  const rgbToHex = (s) => { const m = s.match(/[\d.]+/g); return m ? rgb2hex(m.slice(0, 3).map((x) => +x / 255)) : "#000000"; };
  function measure() {
    const probe = document.createElement("i"); probe.style.display = "none"; document.body.appendChild(probe);
    const read = (t) => { probe.style.color = `var(--ns-${t})`; return rgbToHex(getComputedStyle(probe).color); };
    const out = PAIRS.map(([fg, bg, target]) => { const a = read(fg), b = read(bg), r = ratio(a, b); return { fg, bg, target, a, b, ratio: r, pass: r >= target }; });
    probe.remove();
    return out;
  }

  /* ---------- apply ---------- */
  let styleEl, current = { id: "northstar", theme: "dark", report: [] };
  function apply(id, theme) {
    const pack = PACKS[id]; theme = theme || pack.theme;
    const { vars, report } = generate(pack, theme);
    if (!styleEl) { styleEl = document.createElement("style"); styleEl.id = "bp-vars"; document.head.appendChild(styleEl); }
    const root = document.documentElement;
    root.dataset.theme = theme; root.dataset.brand = id;
    styleEl.textContent = `:root[data-brand="${id}"]{${Object.entries(vars).map(([k, val]) => `${k}:${val}`).join(";")};--bp-font-display:${pack.display.family};--bp-display-weight:${pack.display.weight};--bp-display-track:${pack.display.track}}`;
    current = { id, theme, report, pack };
    document.dispatchEvent(new CustomEvent("bp:change", { detail: current }));
    return current;
  }

  /* ---------- scope: one brand and theme on a subtree (used where two brands share one artboard) ----------
     tokens.css themes hang off :root, so a subtree needs every token spelled out. snapshot() reads the shipped
     value of every --ns-* token per theme once; scope() lays a pack's generated values over them. */
  const SHIPPED = {};
  function snapshot() {
    const names = new Set();
    const walk = (rules) => { for (const r of rules) { if (r.cssRules) walk(r.cssRules); if (r.style) for (const p of r.style) if (p.startsWith("--ns-")) names.add(p); } };
    for (const sheet of document.styleSheets) { try { walk(sheet.cssRules); } catch (e) { /* cross-origin font sheet */ } }
    const root = document.documentElement, t0 = root.dataset.theme, b0 = root.dataset.brand, s0 = styleEl && styleEl.textContent;
    delete root.dataset.brand; if (styleEl) styleEl.textContent = "";
    for (const th of ["dark", "light"]) { root.dataset.theme = th; const cs = getComputedStyle(root); SHIPPED[th] = {}; names.forEach((nm) => (SHIPPED[th][nm] = cs.getPropertyValue(nm).trim())); }
    root.dataset.theme = t0 || "dark"; if (b0) root.dataset.brand = b0; if (styleEl) styleEl.textContent = s0;
  }
  function scope(el, id, theme) {
    const pack = PACKS[id]; theme = theme || pack.theme;
    if (!SHIPPED.dark) snapshot();
    const vars = Object.assign({}, SHIPPED[theme], generate(pack, theme).vars, { "--bp-font-display": pack.display.family, "--bp-display-weight": pack.display.weight, "--bp-display-track": pack.display.track });
    for (const k in vars) el.style.setProperty(k, vars[k]);
    el.style.color = "var(--ns-text-primary)"; el.dataset.scopeBrand = id; el.dataset.scopeTheme = theme;
  }
  const other = (id) => Object.keys(PACKS).find((k) => k !== id);

  /* ---------- logo slot ---------- */
  const mark = (pack, cls = "") => pack.logo
    ? `<svg class="bp-mark ${cls}" viewBox="0 0 ${pack.logo.box[0]} ${pack.logo.box[1]}" aria-hidden="true"><g fill="currentColor">${pack.logo.body}</g><g style="fill:var(--ns-logo-star)">${pack.logo.spark}</g></svg>`
    : NS.logoSvg("bp-mark " + cls).replace(/fill="#27BDFA"/i, 'style="fill:var(--ns-logo-star)"');
  const lockup = (pack, cls = "") => `<span class="bp-lockup ${cls}" role="img" aria-label="${pack.name} DS">${mark(pack)}<span class="bp-lockup__name" aria-hidden="true">${pack.name}<small>DS</small></span></span>`;

  NS.brand = { PACKS, generate, apply, measure, mark, lockup, ratio, toLch, ok, fit, snapshot, scope, other, get current() { return current; } };
})();
