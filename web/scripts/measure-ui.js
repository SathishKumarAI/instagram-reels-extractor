// measure-ui.js: a browser snippet that measures the page now on screen.
// Paste it into the devtools console or a javascript tool; it evaluates to a JSON
// string. Owns: type size floor, WCAG AA contrast (text and the typed text of
// fields), unnamed controls, sideways scroll. Does not own: layout, keyboard order,
// or anything off this page.
//
// Contrast uses the composited background: it walks up the ancestors and blends
// each background-color (with its alpha and the element opacity) down to the root.
// Gradients and images are ignored, so a colour on a photo is measured against the
// colour under the photo. AA is 4.5:1, or 3:1 for large text (24 px, or 18.66 px
// bold). Disabled controls are exempt, as WCAG says.
(() => {
  const MIN_PX = 14;
  const SAMPLES = 15;

  const parse = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (top, under) => ({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a),
    a: 1,
  });
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const hex = ({ r, g, b }) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  const bgCache = new Map();
  // the opaque colour behind `el`, built from the root down
  const bgOf = (el) => {
    if (!el) return { r: 255, g: 255, b: 255, a: 1 };
    if (bgCache.has(el)) return bgCache.get(el);
    const under = bgOf(el.parentElement);
    const cs = getComputedStyle(el);
    const c = parse(cs.backgroundColor) || { r: 0, g: 0, b: 0, a: 0 };
    const out = c.a > 0 ? over({ ...c, a: c.a * Number(cs.opacity) }, under) : under;
    bgCache.set(el, out);
    return out;
  };
  const opacityOf = (el) => {
    let o = 1;
    for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
    return o;
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none" && el.checkVisibility?.({ opacityProperty: true }) !== false;
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const label = (el) => {
    const cls = typeof el.className === "string" ? el.className.split(/\s+/).filter((c) => /^(text-|bg-|font-)/.test(c)).join(" ") : "";
    return `${el.tagName.toLowerCase()}${cls ? "." + cls : ""} "${el.textContent.trim().slice(0, 30)}"`;
  };

  const small = [];
  const lowContrast = [];
  let textCount = 0;
  for (const el of document.body.querySelectorAll("*")) {
    if (!ownText(el) || !visible(el)) continue;
    if (el.closest("script,style,noscript,svg")) continue;
    textCount++;
    const cs = getComputedStyle(el);
    const px = parseFloat(cs.fontSize);
    if (px < MIN_PX) small.push({ px, el: label(el) });
    if (el.closest(":disabled,[aria-disabled='true']")) continue;
    const fg0 = parse(cs.color);
    if (!fg0) continue;
    const bg = bgOf(el);
    const fg = over({ ...fg0, a: fg0.a * opacityOf(el) }, bg);
    const r = ratio(fg, bg);
    const large = px >= 24 || (px >= 18.66 && Number(cs.fontWeight) >= 700);
    const need = large ? 3 : 4.5;
    if (r < need) lowContrast.push({ ratio: +r.toFixed(2), need, fg: hex(fg), bg: hex(bg), px, el: label(el) });
  }

  // typed text: a field's value is not a text node, so the loop above never sees it
  // (COD-750: white-on-white typed text passed every run). Measure the field's own colour.
  let fieldCount = 0;
  for (const el of document.body.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),textarea,select")) {
    if (!visible(el) || el.disabled) continue;
    fieldCount++;
    const cs = getComputedStyle(el);
    const fg0 = parse(cs.color);
    if (!fg0) continue;
    const bg = bgOf(el);
    const fg = over({ ...fg0, a: fg0.a * opacityOf(el) }, bg);
    const r = ratio(fg, bg);
    const px = parseFloat(cs.fontSize);
    if (px < MIN_PX) small.push({ px, el: label(el) + " (field)" });
    if (r < 4.5) lowContrast.push({ ratio: +r.toFixed(2), need: 4.5, fg: hex(fg), bg: hex(bg), px, el: label(el) + " (field)" });
  }

  // group the failures so the sample shows each colour pair once
  const group = (list, key) => {
    const m = new Map();
    for (const x of list) {
      const k = key(x);
      const g = m.get(k) || { count: 0, ...x };
      g.count++;
      m.set(k, g);
    }
    return [...m.values()].sort((a, b) => b.count - a.count).slice(0, SAMPLES);
  };

  const interactive = document.querySelectorAll(
    "a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=tab],[role=switch],[role=menuitem]",
  );
  const unnamed = [];
  for (const el of interactive) {
    if (!visible(el)) continue;
    const by = el.getAttribute("aria-labelledby");
    const name =
      el.getAttribute("aria-label") ||
      (by && by.split(/\s+/).map((id) => document.getElementById(id)?.textContent || "").join(" ")) ||
      (el.labels && [...el.labels].map((l) => l.textContent).join(" ")) ||
      el.textContent ||
      el.getAttribute("title") ||
      el.getAttribute("placeholder") ||
      [...el.querySelectorAll("img[alt]")].map((i) => i.alt).join(" ") ||
      (el.type === "submit" || el.type === "button" ? el.value : "");
    if (!String(name).trim()) unnamed.push(el.outerHTML.slice(0, 120));
  }

  const de = document.documentElement;
  // `main` is the app's one scroll container, so a wide child scrolls it, not the document
  // (U5: Usage at 375 px scrolled main to 513 px while the document stayed 375)
  const main = document.querySelector("main");
  const mainWide = !!main && main.scrollWidth > main.clientWidth + 1;
  return JSON.stringify({
    path: location.pathname,
    theme: de.getAttribute("data-theme") || "mocha",
    minPx: MIN_PX,
    textElements: textCount,
    fields: fieldCount,
    underMinPx: small.length,
    belowAA: lowContrast.length,
    interactive: interactive.length,
    unnamed: unnamed.length,
    scroll: { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, mainScrollWidth: main ? main.scrollWidth : null, sideways: de.scrollWidth > de.clientWidth || mainWide },
    samples: {
      underMinPx: group(small, (x) => x.px + x.el.replace(/ ".*/, "")),
      belowAA: group(lowContrast, (x) => x.fg + x.bg),
      unnamed: unnamed.slice(0, 5),
    },
  });
})();
