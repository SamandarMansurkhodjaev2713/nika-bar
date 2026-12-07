/* =========================================================================
   NIKA · Бар-академия: бокалы, налив, звук
   Бокал задаётся профилем (внутренний радиус по высоте) и перспективой.
   Из одной геометрии считаются стенки, мениск, уровень по объёму, лёд,
   каустика на стойке. Stage анимирует налив: сосуд, струя, облако цвета
   в напитке, размешивание барной ложкой.
   ========================================================================= */
(function () {
  "use strict";
  var N = window.NIKA;
  var NS = "http://www.w3.org/2000/svg";
  var REDUCE = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------------- цвет ---------------- */
  function hex2rgb(h) {
    h = h.replace("#", "");
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  function css(c, a) {
    var r = Math.round(c.r), g = Math.round(c.g), b = Math.round(c.b);
    return a == null ? "rgb(" + r + "," + g + "," + b + ")" : "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpC(a, b, t) { return { r: lerp(a.r, b.r, t), g: lerp(a.g, b.g, t), b: lerp(a.b, b.b, t) }; }
  function mixC(parts) {
    var r = 0, g = 0, b = 0, t = 0;
    parts.forEach(function (p) { r += p.c.r * p.w; g += p.c.g * p.w; b += p.c.b * p.w; t += p.w; });
    if (!t) return { r: 200, g: 210, b: 220 };
    return { r: r / t, g: g / t, b: b / t };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function c255(v) { return clamp(v, 0, 255); }
  function gray(c) { var l = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; return { r: l, g: l, b: l }; }
  function vivid(c, k) { var l = gray(c); k = k || 1.25; return { r: c255(l.r + (c.r - l.r) * k), g: c255(l.g + (c.g - l.g) * k), b: c255(l.b + (c.b - l.b) * k) }; }
  function shade(c, k) { return { r: c.r * k, g: c.g * k, b: c.b * k }; }
  var WHITE = { r: 255, g: 255, b: 255 };
  function lighten(c, k) { return lerpC(c, WHITE, k); }
  function f1(v) { return String(Math.round(v * 10) / 10); }

  /* ---------------- пропорции ---------------- */
  var KIND_W = { soda: 3, tonic: 3, energy: 3, water: 3, milk: 3, tea: 3, juice: 2, puree: 1.6, coffee: 1.6, syrup: 1, conc: 1, jam: 1, acid: 0.5, albumin: 0.8, foam: 0.6, solid: 0.8, spirit: 1.4, wine: 2, sparkling: 2.4, liqueur: 1, vermouth: 1 };
  function weightOf(e, item) {
    var ing = N.ING[e.k];
    if (ing.kind === "garnish" || ing.kind === "dye" || ing.kind === "drops") return 0;
    if (item.y) {
      if (typeof e.n === "number" && !e.u) return e.n;
      if (e.u === "top") return item.y * 0.12;
      return 0;
    }
    if (ing.kind === "solid") return ing.g.indexOf("sugar") >= 0 ? 0.35 : 1;
    return KIND_W[ing.kind] || 1;
  }
  var CLOUDY = { juice: 1, puree: 1, milk: 1, albumin: 1, foam: 1, coffee: 1, jam: 1, conc: 0.6, solid: 0.3, tea: 0.25, syrup: 0.2, liqueur: 0.35 };
  /* плотность тела напитка: прозрачные (джин, тоник, вода) рисуются полупрозрачными */
  function bodyOpacity(col, cloud) {
    var mx = Math.max(col.r, col.g, col.b), mn = Math.min(col.r, col.g, col.b), sat = mx ? (mx - mn) / mx : 0;
    var k = Math.max(clamp(cloud * 2.6, 0, 1), clamp((sat - 0.08) * 3, 0, 1), clamp((150 - mx) / 90, 0, 1));
    return 0.2 + 0.8 * k;
  }
  function surfOpacity(bo) { return 0.3 + 0.68 * clamp((bo - 0.2) / 0.8, 0, 1); }
  function cloudOf(item) {
    if (item.tea) return 0.3;
    var tot = 0, c = 0;
    item.ing.forEach(function (e) { var w = weightOf(e, item); tot += w; c += w * (CLOUDY[N.ING[e.k].kind] || 0); });
    return tot ? c / tot : 0;
  }
  function isFoam(k) { var kind = N.ING[k].kind; return kind === "foam" || kind === "albumin"; }
  var FOAM = { r: 246, g: 241, b: 230 };
  var FOAM_RASP = { r: 244, g: 170, b: 196 };
  var DYE = hex2rgb("#1F4BFF");

  function satOf(c) { var mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); return mx ? (mx - mn) / mx : 0; }
  /* цвет готового напитка: тон задают окрашенные ингредиенты, прозрачные (вода, тоник, джин) только разбавляют */
  function drinkColor(item) {
    if (item.tea) return hex2rgb(item.color);
    if (item.gl === "latte") {
      var lc = { r: 190, g: 142, b: 98 }, fl = null, fs = 0.16;
      item.ing.forEach(function (e) {
        var ig = N.ING[e.k], cc = hex2rgb(ig.c), sv = satOf(cc);
        if (ig.kind !== "coffee" && ig.kind !== "milk" && ig.kind !== "garnish" && sv > fs) { fs = sv; fl = cc; }
      });
      return vivid(fl ? lerpC(lc, fl, 0.26) : lc, 1.12);
    }
    var tot = 0, clear = 0;
    var parts = item.ing.filter(function (e) { return !isFoam(e.k); })
      .map(function (e) {
        var c = hex2rgb(N.ING[e.k].c), w = weightOf(e, item), sa = satOf(c), kd = N.ING[e.k].kind;
        var opq = kd === "milk" ? 1 : kd === "puree" || kd === "juice" ? 0.5 : 0;
        tot += w; clear += w * (1 - Math.min(1, sa * 2.2)) * (1 - opq);
        return { c: c, w: w * Math.max(0.1 + sa * sa * 2.4 + sa * 0.4, opq * 0.9) };
      })
      .filter(function (p) { return p.w > 0; });
    var c = mixC(parts);
    if (tot) c = lighten(c, Math.min(0.3, clear / tot * 0.34));
    if (item.keys.indexOf("blueDye") >= 0) c = lerpC(c, DYE, 0.62);
    return vivid(c, 1.25);
  }
  function foamInfo(item) {
    if (item.tea) return { f: 0 };
    var tot = 0, fw = 0, rasp = false;
    item.ing.forEach(function (e) {
      var w = weightOf(e, item); tot += w;
      if (isFoam(e.k)) { fw += w; if (e.k === "raspFoam") rasp = true; }
    });
    return { f: tot ? fw / tot : 0, col: rasp ? FOAM_RASP : FOAM };
  }

  /* ---------------- геометрия бокалов (viewBox 0 0 240 300, ось x = 120) ----------------
     prof: [y, внутренний радиус] от края до дна; t: толщина стекла; top: максимальный уровень */
  var K0 = 0.13;
  var GL = {
    coupe: { prof: [[104, 68], [109, 67], [116, 64], [124, 58], [132, 49], [139, 37], [144, 24], [147, 11], [148, 0]], t: 2, top: 111, stem: { y1: 262, w: 4 }, knot: true, foot: { y: 265, rx: 40 } },
    nick: { prof: [[86, 44], [96, 44], [108, 43], [122, 40], [136, 34], [148, 26], [157, 16], [162, 6], [163, 0]], t: 2, top: 95, stem: { y1: 262, w: 4 }, knot: true, foot: { y: 265, rx: 33 } },
    wine: { prof: [[60, 40], [72, 44], [86, 48], [102, 51], [118, 51], [134, 48], [148, 42], [160, 33], [170, 22], [176, 10], [178, 0]], t: 2, top: 82, stem: { y1: 262, w: 4.4 }, foot: { y: 265, rx: 42 } },
    flute: { prof: [[46, 22], [60, 22], [80, 22.5], [100, 22], [120, 21], [140, 19], [158, 15], [172, 10], [182, 5], [187, 0]], t: 1.8, top: 58, stem: { y1: 262, w: 3.6 }, foot: { y: 265, rx: 30 } },
    rocks: { prof: [[150, 55], [200, 52], [250, 49]], t: 2.8, top: 162, base: 266, ice: 3, cut: true },
    highball: { prof: [[66, 38], [160, 36], [252, 34]], t: 2.2, top: 78, base: 266, ice: 8 },
    skyphos: { prof: [[122, 60], [134, 60], [150, 58], [168, 53], [186, 45], [202, 34], [214, 21], [221, 8], [223, 0]], t: 2.4, top: 132, stem: { y1: 252, w: 13 }, foot: { y: 256, rx: 36 }, band: [146, 156],
      handles: [[[62, 136], [40, 128], [30, 142], [42, 151], [50, 157], [60, 156], [66, 152]]] },
    amphora: { prof: [[66, 17], [78, 16], [90, 16], [100, 19], [108, 28], [116, 40], [126, 50], [140, 55], [158, 54], [176, 47], [194, 36], [210, 24], [224, 12], [234, 4], [237, 0]], t: 2.2, top: 104, stem: { y1: 258, w: 8 }, foot: { y: 261, rx: 24 }, lip: true,
      handles: [[[103, 74], [86, 70], [70, 84], [72, 100], [73, 106], [76, 111], [81, 115]]] },
    tulip: { prof: [[104, 30], [114, 28.5], [128, 24], [142, 19], [156, 16], [168, 16], [180, 18], [196, 22], [212, 24.5], [228, 24], [240, 21], [248, 17]], t: 1.8, top: 116, base: 254, saucer: { y: 262, rx: 54 } },
    latte: { prof: [[76, 35], [170, 34], [252, 32]], t: 2.4, top: 90, base: 266, mug: [[155, 104], [190, 104], [194, 184], [156, 188]] },
    demitasse: { prof: [[176, 42], [188, 41.5], [204, 39], [220, 33], [234, 25], [244, 18], [248, 16]], t: 3, top: 186, base: 254, saucer: { y: 257, rx: 58 }, opaque: true, K: 0.3,
      cup: [[160, 192], [188, 188], [190, 228], [158, 232]] }
  };

  function monotone(P) {
    var n = P.length, xs = [], ys = [], d = [], m = [], i;
    for (i = 0; i < n; i++) { xs.push(P[i][0]); ys.push(P[i][1]); }
    for (i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      var a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { var tt = 3 / Math.sqrt(s); m[i] = tt * a * d[i]; m[i + 1] = tt * b * d[i]; }
    }
    return function (x) {
      if (x <= xs[0]) return ys[0];
      if (x >= xs[n - 1]) return ys[n - 1];
      var k = 0;
      while (x > xs[k + 1]) k++;
      var h = xs[k + 1] - xs[k], t = (x - xs[k]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
    };
  }
  function rAt(g, y) {
    var i = y - g.rim, R = g.R;
    if (i <= 0) return R[0];
    if (i >= R.length - 1) return R[R.length - 1];
    var f = Math.floor(i);
    return R[f] + (R[f + 1] - R[f]) * (i - f);
  }
  /* доля объёма (0..1 до top) -> y поверхности */
  function yAt(g, f) {
    if (f <= 0) return g.bot;
    var target = Math.min(1.06, f) * g.Vtop, V = g.V;
    if (target >= V[0]) return g.rim;
    var lo = 0, hi = V.length - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (V[mid] >= target) lo = mid; else hi = mid; }
    var span = V[lo] - V[hi];
    return g.rim + lo + (span ? (V[lo] - target) / span : 0);
  }
  function ell(cx, cy, rx, ry, a0, a1, n, cmd, tilt, rip, ph) {
    var s = "", R = Math.PI / 180;
    for (var i = 0; i <= n; i++) {
      var a = (a0 + (a1 - a0) * i / n) * R, c = Math.cos(a);
      var y = cy + ry * Math.sin(a) + (tilt ? tilt * c : 0) + (rip ? rip * Math.sin(3 * a + ph) : 0);
      s += (i === 0 ? cmd : "L") + f1(cx + rx * c) + "," + f1(y);
    }
    return s;
  }
  function side(g, y0, y1, s, dr, step) {
    var out = "", dir = y1 >= y0 ? 1 : -1, y = y0;
    step = step || 3;
    while ((y1 - y) * dir > step) { y += step * dir; out += "L" + f1(120 + s * (rAt(g, y) + dr)) + "," + f1(y); }
    return out + "L" + f1(120 + s * (rAt(g, y1) + dr)) + "," + f1(y1);
  }
  function mirror(pts) { return pts.map(function (p) { return [240 - p[0], p[1]]; }); }
  function curveD(p) {
    var d = "M" + p[0][0] + "," + p[0][1];
    for (var i = 1; i + 2 < p.length; i += 3) d += " C" + p[i][0] + "," + p[i][1] + " " + p[i + 1][0] + "," + p[i + 1][1] + " " + p[i + 2][0] + "," + p[i + 2][1];
    return d;
  }

  function prep(g) {
    var P = g.prof, n = P.length, f = monotone(P), y;
    g.rim = P[0][0]; g.bot = P[n - 1][0]; g.rb = P[n - 1][1]; g.flat = g.rb > 0.5; g.K = g.K || K0;
    g.R = [];
    for (y = g.rim; y <= g.bot + 1e-6; y += 1) g.R.push(Math.max(0, f(y)));
    var L = g.R.length;
    g.V = new Array(L); g.V[L - 1] = 0;
    for (var i = L - 2; i >= 0; i--) g.V[i] = g.V[i + 1] + (g.R[i] * g.R[i] + g.R[i + 1] * g.R[i + 1]) / 2;
    g.Vtop = g.V[Math.round(g.top - g.rim)];
    g.r0 = g.R[0];
    var t = g.t, K = g.K, sw = g.stem ? g.stem.w : 0;
    /* внутренняя область (клип для жидкости) */
    g.innerD = "M" + f1(120 - g.r0) + "," + g.rim + side(g, g.rim, g.bot, -1, 0, 2) +
      (g.flat ? ell(120, g.bot, g.rb, g.rb * K, 180, 0, 12, "L") : "") +
      side(g, g.bot, g.rim, 1, 0, 2) + ell(120, g.rim, g.r0, g.r0 * K, 360, 180, 18, "L") + "Z";
    /* наружный силуэт */
    var L1 = "M" + f1(120 - g.r0 - t) + "," + g.rim + side(g, g.rim, g.bot, -1, t, 2);
    var R1 = side(g, g.bot, g.rim, 1, t, 2);
    if (g.flat) {
      var rB = g.rb + t;
      g.floor = g.base + rB * K;
      g.outlineD = L1 + "L" + f1(120 - rB) + "," + g.base + ell(120, g.base, rB, rB * K, 180, 0, 14, "L") + "L" + f1(120 + rB) + "," + g.bot + R1;
    } else {
      g.outlineD = L1 + "L" + f1(120 - sw / 2) + "," + f1(g.bot + t) + "M" + f1(120 + sw / 2) + "," + f1(g.bot + t) + "L" + f1(120 + t) + "," + g.bot + R1;
    }
    g.bodyD = g.outlineD.replace(/M([\d.]+),([\d.]+)L([\d.]+),([\d.]+)$/, "") + ell(120, g.rim, g.r0 + t, (g.r0 + t) * K, 360, 180, 18, "L") + "Z";
    if (!g.flat) g.bodyD = "M" + f1(120 - g.r0 - t) + "," + g.rim + side(g, g.rim, g.bot, -1, t, 2) + "L" + f1(120 - sw / 2) + "," + f1(g.bot + t) + "L" + f1(120 + sw / 2) + "," + f1(g.bot + t) + side(g, g.bot, g.rim, 1, t, 2) + ell(120, g.rim, g.r0 + t, (g.r0 + t) * K, 360, 180, 18, "L") + "Z";
    else g.bodyD = L1 + "L" + f1(120 - rB) + "," + g.base + ell(120, g.base, rB, rB * K, 180, 0, 14, "L") + "L" + f1(120 + rB) + "," + g.bot + R1 + ell(120, g.rim, g.r0 + t, (g.r0 + t) * K, 360, 180, 18, "L") + "Z";
    /* линия внутренней стенки (толщина стекла) */
    g.wallD = "M" + f1(120 - g.r0) + "," + (g.rim + 2) + side(g, g.rim + 2, g.bot, -1, 0, 3) + "M" + f1(120 + g.r0) + "," + (g.rim + 2) + side(g, g.rim + 2, g.bot, 1, 0, 3);
    /* блик слева: полоса вдоль профиля */
    var endY = g.bot - 4;
    if (!g.flat) { for (y = g.bot; y > g.rim; y--) { if (rAt(g, y) > 12) { endY = y; break; } } }
    var a = "", b = "";
    for (y = g.rim + 5; y <= endY; y += 4) {
      var r = rAt(g, y);
      a += (a ? "L" : "M") + f1(120 - r * 0.86) + "," + y;
      b = "L" + f1(120 - r * 0.7) + "," + y + b;
    }
    g.reflD = a + b + "Z";
    var rl = "", rlEnd = g.rim + (endY - g.rim) * 0.5;
    for (y = g.rim + 8; y <= rlEnd; y += 4) rl += (rl ? "L" : "M") + f1(120 - rAt(g, y) * 0.8) + "," + y;
    g.reflLine = rl;
    g.reflY = [g.rim + 5, endY];
    var hi = "", hEnd = g.rim + (endY - g.rim) * 0.6;
    for (y = g.rim + 9; y <= hEnd; y += 4) hi += (hi ? "L" : "M") + f1(120 + rAt(g, y) * 0.86) + "," + y;
    g.hiD = hi;
    var ra = "", rb2 = "", rEnd = g.rim + (endY - g.rim) * 0.72;
    for (y = g.rim + 12; y <= rEnd; y += 4) { var rr0 = rAt(g, y); ra += (ra ? "L" : "M") + f1(120 + rr0 * 0.5) + "," + y; rb2 = "L" + f1(120 + rr0 * 0.76) + "," + y + rb2; }
    g.reflR = ra + rb2 + "Z";
    if (g.stem) { g.stem.y0 = g.bot; g.floor = g.foot.y + g.foot.rx * K + 1.5; }
    if (g.saucer) g.floor = g.saucer.y + g.saucer.rx * K * 1.1 + 2;
    if (g.band) {
      var y0 = g.band[0], y1 = g.band[1], r0 = rAt(g, y0), r1 = rAt(g, y1);
      g.bandD = ell(120, y0, r0 + t, (r0 + t) * K, 0, 180, 18, "M") + side(g, y0, y1, -1, t, 2) + ell(120, y1, r1 + t, (r1 + t) * K, 180, 0, 18, "L") + side(g, y1, y0, 1, t, 2) + "Z";
    }
    if (g.handles) g.handleD = g.handles.map(function (h) { return curveD(h) + " " + curveD(mirror(h)); }).join(" ");
    if (g.mug) g.handleD = curveD(g.mug);
    if (g.cup) g.handleD = curveD(g.cup);
    g.pour = { x: 120 + Math.min(g.r0 * 0.44, 17), y: Math.max(22, g.rim - 34), lx: 120 - Math.min(g.r0 * 0.1, 3) };
    return g;
  }
  Object.keys(GL).forEach(function (k) { prep(GL[k]); });

  /* ---------------- лёд ---------------- */
  function iceSpec(g, item) {
    var n = g.ice || (item && item.id === "aperol" ? 3 : 0);
    if (!n) return [];
    var cubes = [], w = g.flat ? g.rb : 30;
    var s = g.ice === 3 ? 30 : g.ice >= 5 ? 25 : 21;
    var cols = g.ice >= 5 ? [-13, 12] : g.ice === 3 ? [-15, 14] : [-12, 11];
    var JIT = [0, 5, -4, 3];
    var bottom = g.flat ? g.bot : rAt(g, 160) ? 172 : g.bot;
    if (!g.flat) { bottom = g.bot; for (var yb = g.bot; yb > g.rim; yb--) { if (rAt(g, yb) >= s * 1.25) { bottom = yb + s * 0.42; break; } } }
    for (var i = 0; i < n; i++) {
      var row = Math.floor(i / 2);
      var col = cols[i % 2] + JIT[row % 4] * (i % 2 ? -1 : 1);
      var rest = bottom - s / 2 - 1 - row * s * 0.86 - (i % 2 ? 3 : 0);
      cubes.push({ x: 120 + col * Math.min(1, w / 34), s: s * (1 - (i * 7 % 3) * 0.05), rest: rest, rot: (i * 37 % 44) - 22, ph: i * 1.7 });
    }
    var top = Math.min.apply(null, cubes.map(function (c) { return c.rest; }));
    cubes.forEach(function (c) { c.lift = c.rest - top; });
    return cubes;
  }
  function iceY(c, ys) { return Math.min(c.rest, ys + c.s * 0.16 + c.lift); }
  function cubeSVG(s, id) {
    var a = s * 0.8, d = s * 0.2, x0 = -s / 2, y0 = -s / 2 + d, x1 = x0 + a, y1 = y0 + a, r = s * 0.15;
    var R = 'x="' + f1(x0) + '" y="' + f1(y0) + '" width="' + f1(a) + '" height="' + f1(a) + '" rx="' + f1(r) + '"';
    return '<path d="M' + f1(x1) + ',' + f1(y0 + r * 0.5) + ' L' + f1(x1 + d) + ',' + f1(y0 - d + r * 0.7) + ' L' + f1(x1 + d) + ',' + f1(y1 - d - r) + ' L' + f1(x1) + ',' + f1(y1 - r * 0.7) + ' Z" fill="rgba(235,244,255,.07)" stroke="rgba(255,255,255,.24)" stroke-width=".6" stroke-linejoin="round"/>' +
      '<path d="M' + f1(x0 + r) + ',' + f1(y0) + ' L' + f1(x0 + d + r * 0.7) + ',' + f1(y0 - d) + ' L' + f1(x1 + d - r * 0.5) + ',' + f1(y0 - d) + ' L' + f1(x1 - r * 0.4) + ',' + f1(y0) + ' Z" fill="rgba(255,255,255,.2)" stroke="rgba(255,255,255,.3)" stroke-width=".6" stroke-linejoin="round"/>' +
      '<rect class="ice-b" ' + R + ' fill="rgba(235,244,255,.16)" stroke="rgba(255,255,255,.42)" stroke-width=".8"/>' +
      (id ? '<rect ' + R + ' fill="url(#' + id + 'ic)"/>' +
        '<ellipse cx="' + f1(x0 + a * 0.52) + '" cy="' + f1(y0 + a * 0.54) + '" rx="' + f1(a * 0.34) + '" ry="' + f1(a * 0.3) + '" fill="url(#' + id + 'ig)" opacity=".75"/>' : "") +
      '<path d="M' + f1(x0 + a * 0.34) + ',' + f1(y0 + a * 0.4) + ' Q' + f1(x0 + a * 0.5) + ',' + f1(y0 + a * 0.46) + ' ' + f1(x0 + a * 0.56) + ',' + f1(y0 + a * 0.7) + ' M' + f1(x0 + a * 0.5) + ',' + f1(y0 + a * 0.5) + ' L' + f1(x0 + a * 0.72) + ',' + f1(y0 + a * 0.42) + '" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".5" stroke-linecap="round"/>' +
      '<path d="M' + f1(x0 + 1.7) + ',' + f1(y0 + r + 3.4) + ' Q' + f1(x0 + 1.7) + ',' + f1(y0 + 1.7) + ' ' + f1(x0 + r + 3.4) + ',' + f1(y0 + 1.7) + ' L' + f1(x0 + a * 0.5) + ',' + f1(y0 + 1.7) + '" fill="none" stroke="#fff" stroke-width="1.15" stroke-linecap="round" opacity=".82"/>' +
      '<path d="M' + f1(x1 - 1.8) + ',' + f1(y1 - a * 0.36) + ' Q' + f1(x1 - 1.8) + ',' + f1(y1 - 1.8) + ' ' + f1(x1 - a * 0.36) + ',' + f1(y1 - 1.8) + '" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".3"/>' +
      '<circle cx="' + f1(x0 + a * 0.66) + '" cy="' + f1(y0 + a * 0.3) + '" r=".7" fill="#fff" opacity=".4"/><circle cx="' + f1(x0 + a * 0.3) + '" cy="' + f1(y0 + a * 0.7) + '" r=".55" fill="#fff" opacity=".3"/>';
  }

  /* ---------------- гарнир ---------------- */
  function pt(r, deg) { var a = deg * Math.PI / 180; return f1(Math.cos(a) * r) + "," + f1(Math.sin(a) * r); }
  function wheelSVG(key, c, R) {
    var flesh = key === "grapefruit" ? "#F2876F" : key === "cucumber" ? "#CFE8B2" : "#CFE87A";
    var fl = css(lighten(hex2rgb(flesh), 0.34)), rind = hex2rgb(c);
    var s = '<circle cx="1.1" cy="1.5" r="' + f1(R) + '" fill="' + css(shade(rind, 0.55)) + '"/>' +
      '<circle r="' + f1(R) + '" fill="' + c + '" stroke="' + css(shade(rind, 0.7)) + '" stroke-width=".6"/>' +
      '<circle r="' + f1(R * 0.88) + '" fill="#F7F2E3"/>';
    for (var i = 0; i < 9; i++) {
      var a0 = i * 40 + 4, a1 = i * 40 + 36, am = i * 40 + 20, rr = R * 0.8;
      s += '<path d="M' + pt(R * 0.1, am) + ' L' + pt(rr, a0) + ' A' + f1(rr) + ',' + f1(rr) + ' 0 0 1 ' + pt(rr, a1) + 'Z" fill="' + flesh + '"/>' +
        '<path d="M' + pt(R * 0.22, am) + ' L' + pt(rr * 0.82, a0 + 7) + ' L' + pt(rr * 0.82, a1 - 7) + 'Z" fill="' + fl + '" opacity=".55"/>' +
        '<path d="M' + pt(R * 0.3, am) + ' L' + pt(rr * 0.74, am) + '" stroke="#fff" stroke-opacity=".3" stroke-width=".5" stroke-linecap="round"/>';
    }
    return s + '<circle r="' + f1(R * 0.09) + '" fill="#F7F2E3"/>' +
      '<path d="M' + pt(R * 0.94, 196) + ' A' + f1(R * 0.94) + ',' + f1(R * 0.94) + ' 0 0 1 ' + pt(R * 0.94, 256) + '" stroke="#fff" stroke-width="1.3" fill="none" opacity=".6" stroke-linecap="round"/>' +
      '<circle r="' + f1(R * 0.8) + '" fill="#fff" opacity=".06"/>';
  }
  var LEAF = "M0,0 C2.6,-5 7.6,-8.6 13.6,-7.8 C17.4,-7.2 20.2,-3.6 21.4,0 C18.6,3.4 13.6,6 8.4,5.6 C4.4,5.2 1.6,2.6 0,0 Z";
  function leafSVG(c, rot, x, y, sc, dark) {
    var C = hex2rgb(c), base = dark ? css(shade(C, 0.66)) : c;
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(rot) + ') scale(' + (sc || 1) + ')">' +
      '<path d="' + LEAF + '" fill="' + base + '"/>' +
      '<path d="M0,0 C2.6,-5 7.6,-8.6 13.6,-7.8 C17.4,-7.2 20.2,-3.6 21.4,0 Z" fill="#fff" opacity=".16"/>' +
      '<path d="M0,0 C1.6,2.6 4.4,5.2 8.4,5.6 C13.6,6 18.6,3.4 21.4,0 Z" fill="#000" opacity=".18"/>' +
      '<path d="M0.6,0 C7,-0.9 14,-0.7 20.6,0" stroke="rgba(255,255,255,.5)" stroke-width=".6" fill="none" stroke-linecap="round"/>' +
      '<path d="M5,-0.5 L8,-4.6 M9.4,-0.7 L12.6,-5 M13.8,-0.6 L16.6,-3.8 M5.4,-0.2 L8.4,3.4 M9.8,-0.4 L13,3.6 M14.2,-0.3 L16.8,2.4" stroke="rgba(255,255,255,.22)" stroke-width=".45" fill="none" stroke-linecap="round"/></g>';
  }
  function sprigSVG(c) {
    var stem = shade(hex2rgb(c), 0.58);
    return '<path d="M0,2 C-1.4,-10 1.8,-24 0,-40" stroke="' + css(stem) + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      leafSVG(c, -168, 0, -14, 0.82, true) + leafSVG(c, -10, 0.6, -11, 0.78, true) +
      leafSVG(c, -152, 0.4, -22, 0.98) + leafSVG(c, -26, 0.9, -19, 0.94) +
      leafSVG(c, -136, 0.4, -31, 0.92, true) + leafSVG(c, -44, 0.6, -29, 0.9) +
      leafSVG(c, -112, 0, -38, 0.72) + leafSVG(c, -66, 0.2, -38, 0.7) + leafSVG(c, -90, 0, -40, 0.62, true);
  }
  function seedSVG() { return '<ellipse rx="2.3" ry="2.9" fill="#A80F35"/><ellipse rx="1.6" ry="2.1" fill="#C8183F"/><ellipse cx="-.7" cy="-1" rx=".75" ry=".55" fill="#fff" opacity=".75"/>'; }
  var CRUMB = ["#9DBB5E", "#C3D98A", "#6F8F3A", "#B8CC7A"];
  function crumbSVG(i) { return '<path d="M-2,-1 L0.6,-2.1 L2.3,0.4 L0.2,2 L-1.8,1.2 Z" fill="' + CRUMB[i % 4] + '"/>'; }
  function olivesSVG(c) {
    var s = '<ellipse cx="0" cy="2" rx="26" ry="6.5" fill="#000" opacity=".35"/><ellipse rx="25" ry="6" fill="#E8E2D6"/><ellipse rx="17" ry="3.6" fill="#D7D0C3"/>';
    [[-9, -3, 0], [1, -5, 20], [10, -2.5, -15]].forEach(function (p) {
      s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')"><ellipse rx="6.6" ry="4.6" fill="' + c + '"/><ellipse cx="-1.8" cy="-1.6" rx="2.2" ry="1.1" fill="#fff" opacity=".45"/></g>';
    });
    return s;
  }
  function tallGlass(g) { return g.bot - g.rim > 120 && !g.opaque; }

  /* ---------------- общие части бокала (строки SVG) ---------------- */
  function defsSVG(g, id) {
    return '<clipPath id="' + id + 'c"><path d="' + g.innerD + '"/></clipPath>' +
      '<clipPath id="' + id + 'o"><path d="' + g.bodyD + '"/></clipPath>' +
      '<linearGradient id="' + id + 'e" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".46"/><stop offset=".2" stop-color="#000" stop-opacity=".1"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>' +
      '<linearGradient id="' + id + 'v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>' +
      '<linearGradient id="' + id + 'tr" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + id + 'rf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".14"/><stop offset=".75" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient>' +
      '<linearGradient id="' + id + 'gb" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".06" stop-color="#fff" stop-opacity=".075"/><stop offset=".2" stop-color="#fff" stop-opacity=".014"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".012"/><stop offset=".94" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient>' +
      '<filter id="' + id + 'f1" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
      '<filter id="' + id + 'f2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter>' +
      '<radialGradient id="' + id + 'ig"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + 'sp"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'ic" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".4" stop-color="#fff" stop-opacity=".05"/><stop offset=".72" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>' +
      '<radialGradient id="' + id + 'cl"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'rfl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + id + 'tb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>' +
      '<linearGradient id="' + id + 'sm" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".4" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>' +
      '<radialGradient id="' + id + 'sh"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".6" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'pc" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#A49C8E"/><stop offset=".35" stop-color="#F3EEE5"/><stop offset=".62" stop-color="#E4DED2"/><stop offset="1" stop-color="#8F8779"/></linearGradient>' +
      '<linearGradient id="' + id + 'gl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      (g.band ? '<pattern id="' + id + 'mk" width="12" height="10" patternUnits="userSpaceOnUse" y="' + g.band[0] + '"><rect width="12" height="10" fill="#B4512C"/><path d="M0,9 H12 M1,9 V2 H9.5 V7 H4.2 V4.4 H7" stroke="#17110D" stroke-width="1.05" fill="none"/></pattern>' : "");
  }
  function floorSVG(g, id, causticFill) {
    var w = g.foot ? g.foot.rx : g.saucer ? g.saucer.rx : g.rb + g.t;
    return '<ellipse cx="120" cy="' + f1(g.floor + 1) + '" rx="' + f1(w * 2.3 + 16) + '" ry="' + f1(9 + w * 0.1) + '" fill="url(#' + id + 'cl)"/>' +
      '<path d="M' + f1(120 - w * 0.86) + ',' + f1(g.floor + 1) + ' H' + f1(120 + w * 0.86) + ' L' + f1(120 + w * 0.7) + ',' + f1(g.floor + 30) + ' H' + f1(120 - w * 0.7) + ' Z" fill="url(#' + id + 'rfl)" filter="url(#' + id + 'f2)" opacity=".7"/>' +
      '<ellipse cx="120" cy="' + f1(g.floor) + '" rx="' + f1(w * 1.25) + '" ry="' + f1(5 + w * 0.05) + '" fill="url(#' + id + 'sh)"/>' +
      '<ellipse class="st-caustic" cx="' + f1(128 + w * 0.4) + '" cy="' + f1(g.floor + 3) + '" rx="' + f1(w * 1.15 + 10) + '" ry="' + f1(6 + w * 0.06) + '" fill="' + causticFill + '"/>';
  }
  function saucerSVG(g, id) {
    if (!g.saucer) return "";
    var s = g.saucer, ry = s.rx * g.K * 1.1;
    return '<ellipse cx="120" cy="' + f1(s.y + 2.2) + '" rx="' + s.rx + '" ry="' + f1(ry) + '" fill="#8F8779"/>' +
      '<ellipse cx="120" cy="' + s.y + '" rx="' + s.rx + '" ry="' + f1(ry) + '" fill="url(#' + id + 'pc)"/>' +
      '<ellipse cx="120" cy="' + f1(s.y - 0.6) + '" rx="' + f1(s.rx * 0.6) + '" ry="' + f1(ry * 0.56) + '" fill="#000" opacity=".1"/>' +
      '<ellipse cx="120" cy="' + s.y + '" rx="' + f1(s.rx - 1) + '" ry="' + f1(ry - 0.6) + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/>';
  }
  function backSVG(g, id) {
    if (g.opaque) return "";
    var ro = g.r0 + g.t, K = g.K;
    var s = '<path d="' + ell(120, g.rim, ro, ro * K, 0, 360, 28, "M") + "Z " + ell(120, g.rim, g.r0 - 0.4, (g.r0 - 0.4) * K, 360, 0, 28, "M") + 'Z" fill="#fff" fill-opacity=".1" fill-rule="evenodd"/>' +
      '<path d="' + ell(120, g.rim, g.r0 + g.t / 2, (g.r0 + g.t / 2) * K, 360, 180, 18, "M") + '" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".9"/>';
    if (g.stem) {
      var w = g.stem.w, y0 = g.bot, y1 = g.stem.y1;
      s += '<path d="M' + f1(120 - w / 2) + ',' + y0 + ' L' + f1(120 - w / 2) + ',' + (y1 - 9) + ' Q' + f1(120 - w / 2) + ',' + y1 + ' ' + f1(120 - w * 2.2) + ',' + (y1 + 1.4) + ' L' + f1(120 + w * 2.2) + ',' + (y1 + 1.4) + ' Q' + f1(120 + w / 2) + ',' + y1 + ' ' + f1(120 + w / 2) + ',' + (y1 - 9) + ' L' + f1(120 + w / 2) + ',' + y0 + ' Z" fill="url(#' + id + 'sm)" stroke="#fff" stroke-opacity=".34" stroke-width=".7"/>' +
        '<path d="M' + f1(120 - w * 0.16) + ',' + (y0 + 5) + ' L' + f1(120 - w * 0.16) + ',' + (y1 - 10) + '" stroke="#fff" stroke-opacity=".7" stroke-width=".7" stroke-linecap="round"/>' +
        '<ellipse cx="120" cy="' + (y0 + 2.2) + '" rx="' + f1(w * 0.9) + '" ry="2.2" fill="#fff" opacity=".34" filter="url(#' + id + 'f1)"/>';
      if (g.knot) s += '<ellipse cx="120" cy="' + (y0 + 5) + '" rx="' + f1(w * 1.05) + '" ry="2.8" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/>';
      var fr = g.foot.rx, fy = g.foot.y, fk = fr * K;
      s += '<ellipse cx="120" cy="' + f1(fy + 1.6) + '" rx="' + fr + '" ry="' + f1(fk) + '" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>' +
        '<ellipse cx="120" cy="' + fy + '" rx="' + fr + '" ry="' + f1(fk) + '" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".46" stroke-width=".9"/>' +
        '<ellipse cx="120" cy="' + f1(fy - 0.4) + '" rx="' + f1(fr * 0.42) + '" ry="' + f1(fk * 0.42) + '" fill="#fff" opacity=".1"/>' +
        '<path d="' + ell(120, fy, fr, fk, 28, 152, 12, "M") + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.1" stroke-linecap="round"/>' +
        '<path d="' + ell(120, fy, fr * 0.8, fk * 0.74, 200, 262, 8, "M") + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round" filter="url(#' + id + 'f1)"/>';
    }
    return s + '<path d="' + g.bodyD + '" fill="url(#' + id + 'gb)"/>';
  }
  function frontSVG(g, id) {
    if (g.opaque) return "";
    var K = g.K, y, i;
    var s = '<path d="' + g.wallD + '" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width=".7"/>' +
      '<path d="' + g.outlineD + '" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="3" stroke-linejoin="round" filter="url(#' + id + 'f1)"/>' +
      '<path d="' + g.outlineD + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="' + g.reflD + '" fill="url(#' + id + 'rf)" filter="url(#' + id + 'f1)"/>' +
      '<path d="' + g.reflLine + '" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width=".8" stroke-linecap="round"/>' +
      '<path d="' + g.reflR + '" fill="#fff" fill-opacity=".05" filter="url(#' + id + 'f2)"/>' +
      '<path d="' + g.hiD + '" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2.6" stroke-linecap="round" filter="url(#' + id + 'f1)"/>' +
      '<path d="' + g.hiD + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".9" stroke-linecap="round"/>';
    if (g.band) s += '<path d="' + g.bandD + '" fill="url(#' + id + 'mk)" opacity=".92"/>';
    if (g.flat) {
      var by = (g.bot + g.base) / 2 + 1, rB = g.rb + g.t;
      s += '<path d="M' + f1(120 - rB) + ',' + g.bot + ' L' + f1(120 - rB) + ',' + g.base + ell(120, g.base, rB, rB * K, 180, 0, 14, "L") + ' L' + f1(120 + rB) + ',' + g.bot + ell(120, g.bot, rB, rB * K, 0, 180, 14, "L") + 'Z" fill="url(#' + id + 'tb)"/>' +
        '<ellipse class="st-lens" cx="120" cy="' + f1(by) + '" rx="' + f1(g.rb * 0.8) + '" ry="' + f1(g.rb * K * 0.9 + (g.base - g.bot) * 0.22) + '" fill="#fff" opacity=".1"/>' +
        '<path d="' + ell(120, g.bot, g.rb, g.rb * K, 14, 166, 12, "M") + '" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>' +
        '<path d="' + ell(120, g.base, rB, rB * K, 24, 84, 8, "M") + '" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round"/>' +
        '<path d="' + ell(120, g.base, rB, rB * K, 112, 150, 6, "M") + '" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1" stroke-linecap="round"/>';
      if (g.cut) {
        var yT = g.bot - (g.bot - g.rim) * 0.46, n = 9, d = "", d2 = "";
        for (i = 0; i <= n; i++) {
          var a = (172 - i * 164 / n) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
          var xt = 120 + (rAt(g, yT) + g.t) * ca, xb = 120 + rB * ca;
          d += "M" + f1(xt) + "," + f1(yT + rAt(g, yT) * K * sa) + " L" + f1(xb) + "," + f1(g.base + rB * K * sa);
          if (i < n) {
            var a2 = (172 - (i + 1) * 164 / n) * Math.PI / 180, xt2 = 120 + (rAt(g, yT) + g.t) * Math.cos(a2);
            d2 += "M" + f1(xt) + "," + f1(yT + rAt(g, yT) * K * sa) + " Q" + f1((xt + xt2) / 2) + "," + f1(yT + rAt(g, yT) * K * sa - 5) + " " + f1(xt2) + "," + f1(yT + rAt(g, yT) * K * Math.sin(a2));
          }
        }
        s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".8"/><path d="' + d2 + '" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width=".8" stroke-linecap="round"/>';
      }
    }
    var rx = g.r0 + g.t / 2, ry = rx * K;
    s += '<path d="' + ell(120, g.rim + 0.5, g.r0 - 0.5, (g.r0 - 0.5) * K, 8, 172, 18, "M") + '" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".6"/>' +
      '<path d="' + ell(120, g.rim, rx, ry, 0, 180, 18, "M") + '" fill="none" stroke="#fff" stroke-opacity="' + (g.lip ? ".6" : ".56") + '" stroke-width="' + (g.lip ? 2.6 : 1.3) + '"/>' +
      '<path d="' + ell(120, g.rim, rx, ry, 112, 158, 8, "M") + '" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="' + ell(120, g.rim, rx, ry, 36, 54, 4, "M") + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>';
    if (g.handleD) s += '<path d="' + g.handleD + '" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="4.4" stroke-linecap="round"/><path d="' + g.handleD + '" fill="none" stroke="#0E0E0D" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="' + g.handleD + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7" stroke-linecap="round" transform="translate(-1.2 -1)"/>';
    return s;
  }
  /* фарфоровая чашка: корпус и внутренность */
  function cupBodySVG(g, id) {
    var t = g.t, rx = g.r0 + t, ry = rx * g.K;
    return '<path d="' + g.handleD + '" fill="none" stroke="#9E9689" stroke-width="7" stroke-linecap="round"/><path d="' + g.handleD + '" fill="none" stroke="#ECE6DB" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="' + g.bodyD + '" fill="url(#' + id + 'pc)"/>' +
      '<ellipse cx="120" cy="' + g.rim + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="#F4EFE6"/>' +
      '<ellipse cx="120" cy="' + f1(g.rim + 0.6) + '" rx="' + f1(g.r0) + '" ry="' + f1(g.r0 * g.K) + '" fill="#2A211C"/>';
  }
  function cupRimSVG(g) {
    var rx = g.r0 + g.t / 2;
    return '<path d="' + ell(120, g.rim, rx, rx * g.K, 0, 180, 18, "M") + '" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/>';
  }

  /* жидкость: тело, оверлеи объёма, поверхность */
  function liquidD(g, ys, tilt, rip, ph) {
    var rs = rAt(g, ys);
    var d = ell(120, ys, rs, rs * g.K, 180, 360, 16, "M", tilt, rip, ph);
    d += side(g, ys, g.bot, 1, 0, 3);
    if (g.flat) d += ell(120, g.bot, g.rb, g.rb * g.K, 0, 180, 12, "L");
    d += side(g, g.bot, ys, -1, 0, 3);
    return d + "Z";
  }
  function surfD(g, ys, tilt, rip, ph) { var rs = rAt(g, ys); return ell(120, ys, rs, rs * g.K, 0, 360, 28, "M", tilt, rip, ph) + "Z"; }
  function foamD(g, yf, ys, tilt) {
    var rf = rAt(g, yf), rs = rAt(g, ys);
    return ell(120, yf, rf, rf * g.K, 180, 360, 14, "M", tilt * 0.6) + side(g, yf, ys, 1, 0, 2) + ell(120, ys, rs, rs * g.K, 0, 180, 14, "L", tilt) + side(g, ys, yf, -1, 0, 2) + "Z";
  }
  function streakD(g, ys) {
    var rs = rAt(g, ys), x = 120 - rs * 0.42, w = Math.max(4, rs * 0.3);
    return "M" + f1(x) + "," + f1(ys) + "h" + f1(w) + "V" + f1(g.bot - 2) + "h" + f1(-w) + "Z";
  }

  /* ---------------- мини-бокал (статичный, для списков) ---------------- */
  var mid = 0;
  function mini(item, o) {
    o = o || {};
    var g = GL[item.gl], id = "mg" + (++mid), K = g.K;
    var col = drinkColor(item), fi = foamInfo(item);
    var full = item.tea ? 0.92 : 0.9;
    var foamF = fi.f ? Math.max(0.07, fi.f) * full : 0;
    var latte = item.gl === "latte";
    if (latte) foamF = 0.15;
    var ys = yAt(g, full - foamF), yf = foamF ? yAt(g, full) : ys;
    var top = lighten(col, 0.22), deep = shade(col, 0.72);
    var s = '<svg class="mini-glass" viewBox="' + (o.vb || "14 28 212 252") + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>' + defsSVG(g, id) +
      '<linearGradient id="' + id + 'b" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + f1(ys - rAt(g, ys) * K) + '" y2="' + g.bot + '">' +
      (latte
        ? '<stop offset="0" stop-color="' + css(shade(col, 0.78)) + '"/><stop offset=".38" stop-color="' + css(col) + '"/><stop offset=".55" stop-color="' + css(lighten(col, 0.5)) + '"/><stop offset="1" stop-color="' + css(lighten(col, 0.62)) + '"/>'
        : '<stop offset="0" stop-color="' + css(top) + '"/><stop offset=".45" stop-color="' + css(col) + '"/><stop offset="1" stop-color="' + css(deep) + '"/>') +
      '</linearGradient><radialGradient id="' + id + 'k"><stop offset="0" stop-color="' + css(vivid(col, 1.25)) + '" stop-opacity=".55"/><stop offset="1" stop-color="' + css(col) + '" stop-opacity="0"/></radialGradient></defs>';
    s += floorSVG(g, id, "url(#" + id + "k)") + saucerSVG(g, id);
    if (item.id === "jezva") s += '<g transform="translate(196 270)">' + olivesSVG(N.ING.olives.c) + "</g>";
    if (g.opaque) {
      s += cupBodySVG(g, id);
      var cr = { r: 176, g: 124, b: 78 };
      s += '<clipPath id="' + id + 'rc"><ellipse cx="120" cy="' + f1(g.rim + 0.6) + '" rx="' + f1(g.r0) + '" ry="' + f1(g.r0 * K) + '"/></clipPath>';
      var yc = g.rim + 4;
      s += '<g clip-path="url(#' + id + 'rc)"><ellipse cx="120" cy="' + yc + '" rx="' + f1(rAt(g, yc)) + '" ry="' + f1(rAt(g, yc) * K) + '" fill="' + css(cr) + '"/><ellipse cx="121" cy="' + yc + '" rx="' + f1(rAt(g, yc) * 0.62) + '" ry="' + f1(rAt(g, yc) * K * 0.6) + '" fill="' + css(shade(cr, 0.72)) + '"/></g>' + cupRimSVG(g);
      return s + "</svg>";
    }
    s += backSVG(g, id);
    s += '<g clip-path="url(#' + id + 'c)">';
    s += '<path d="' + liquidD(g, ys, 0, 0, 0) + '" fill="url(#' + id + 'b)" opacity="' + bodyOpacity(col, cloudOf(item)).toFixed(2) + '"/><path d="' + liquidD(g, ys, 0, 0, 0) + '" fill="url(#' + id + 'e)"/><path d="' + liquidD(g, ys, 0, 0, 0) + '" fill="url(#' + id + 'v)"/>';
    s += '<path d="' + streakD(g, ys) + '" fill="url(#' + id + 'tr)"/>';
    var mrs = rAt(g, ys), mh = g.bot - ys;
    s += '<ellipse cx="' + f1(120 + mrs * 0.26) + '" cy="' + f1(ys + mh * 0.62) + '" rx="' + f1(Math.max(5, mrs * 0.62)) + '" ry="' + f1(Math.max(4, mh * 0.44)) + '" fill="url(#' + id + 'ig)"/>';
    var keys = item.tea ? [] : item.keys;
    if (keys.indexOf("pomSeeds") >= 0) {
      for (var i = 0; i < 11; i++) {
        var sy = g.bot - 4 - (i * 23 % 40), sx = 120 + ((i * 37 % 50) - 25) * rAt(g, sy) / 40;
        s += '<g transform="translate(' + f1(sx) + ' ' + f1(sy) + ') rotate(' + (i * 47 % 180) + ')">' + seedSVG() + "</g>";
      }
    }
    iceSpec(g, item).forEach(function (c) {
      var y = iceY(c, ys);
      s += '<g transform="translate(' + f1(c.x) + ' ' + f1(y) + ') rotate(' + c.rot + ')">' + cubeSVG(c.s, id).replace('fill="rgba(235,244,255,.16)"', 'fill="' + css(lighten(col, 0.55), 0.42) + '"') + "</g>";
    });
    var rs = rAt(g, ys);
    s += '<path d="' + surfD(g, ys, 0, 0, 0) + '" fill="' + css(lighten(col, 0.3)) + '" fill-opacity="' + surfOpacity(bodyOpacity(col, cloudOf(item))).toFixed(2) + '"/>' +
      (foamF ? "" : '<ellipse cx="' + f1(120 - rs * 0.3) + '" cy="' + f1(ys - rs * K * 0.28) + '" rx="' + f1(rs * 0.46) + '" ry="' + f1(Math.max(0.6, rs * K * 0.36)) + '" fill="url(#' + id + 'sp)" opacity=".8"/>') +
      '<path d="' + ell(120, ys, rs, rs * K, 14, 166, 14, "M") + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/>';
    if (foamF) {
      var fc = latte ? FOAM : fi.col;
      s += '<path d="' + foamD(g, yf, ys, 0) + '" fill="' + css(shade(fc, 0.9)) + '"/><path d="' + foamD(g, yf, ys, 0) + '" fill="url(#' + id + 'e)" opacity=".5"/>';
      var fr0 = rAt(g, ys);
      for (var fb = 0; fb < 13; fb++) {
        var fa = (fb * 0.618 % 1) * 2 - 1, fbx = 120 + fa * fr0 * 0.9, fby = ys + fr0 * K * Math.sqrt(Math.max(0, 1 - fa * fa)) - 0.4 - (fb % 3) * 0.9;
        s += '<circle cx="' + f1(fbx) + '" cy="' + f1(fby) + '" r="' + (0.7 + (fb % 3) * 0.35) + '" fill="' + css(fc) + '" opacity=".85"/>';
      }
      s += '<path d="' + surfD(g, yf, 0, 0.5, 1) + '" fill="' + css(fc) + '"/><ellipse cx="' + f1(120 - rAt(g, yf) * 0.3) + '" cy="' + f1(yf - rAt(g, yf) * K * 0.2) + '" rx="' + f1(rAt(g, yf) * 0.5) + '" ry="' + f1(Math.max(0.6, rAt(g, yf) * K * 0.42)) + '" fill="#fff" opacity=".28"/>';
      if (keys.indexOf("pistachioCrushed") >= 0) {
        var rf = rAt(g, yf);
        for (var j = 0; j < 18; j++) {
          var a = j * 137.5 * Math.PI / 180, rr = Math.sqrt((j + 0.5) / 18) * rf * 0.8;
          s += '<g transform="translate(' + f1(120 + Math.cos(a) * rr) + ' ' + f1(yf + Math.sin(a) * rr * K) + ')">' + crumbSVG(j) + "</g>";
        }
      }
    }
    if (!tallGlass(g)) keys.forEach(function (k) {
      if (N.ING[k].gar === "leaf") s += leafSVG(N.ING[k].c, -20, 104, (foamF ? yf : ys) - 1, 0.9) + leafSVG(N.ING[k].c, 200, 134, (foamF ? yf : ys) + 1, 0.8);
    });
    s += "</g>";
    if (tallGlass(g)) keys.forEach(function (k) {
      if (N.ING[k].gar === "leaf") s += '<g transform="translate(' + f1(120 - g.r0 * 0.35) + ' ' + f1(ys + 2) + ') scale(1.05)">' + sprigSVG(N.ING[k].c) + "</g>";
    });
    s += frontSVG(g, id);
    keys.forEach(function (k) {
      if (N.ING[k].gar === "wheel") {
        var R = Math.min(17, g.r0 * 0.52);
        s += '<g transform="translate(' + f1(120 + g.r0 - R * 0.35) + ' ' + f1(g.rim - R * 0.42) + ') rotate(-14) scale(1 .96)">' + wheelSVG(k, N.ING[k].c, R) + "</g>";
      }
    });
    if (item.s === "cof" || item.s === "teas" || (item.s === "tea" && item.gl !== "highball")) s += steamSVG(g, id);
    return s + "</svg>";
  }
  function steamSVG(g, id) {
    var s = '<g class="steam-g"' + (id ? ' filter="url(#' + id + 'f2)"' : "") + '>';
    [-13, 1, 13].forEach(function (dx, i) {
      s += '<path class="steam s' + i + '" pathLength="100" d="M' + (120 + dx) + ',' + (g.rim - 2) + ' c-7,-10 7,-17 0,-27 c-7,-10 7,-17 0,-27 c-6,-9 6,-15 0,-24" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="' + (5.5 - i % 2) + '" stroke-linecap="round"/>';
    });
    return s + "</g>";
  }

  /* ---------------- звук (WebAudio, синтез) ---------------- */
  var Snd = {
    on: true, ctx: null, nb: null,
    ac: function () {
      if (!this.on) return null;
      if (!this.ctx) {
        try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    },
    tone: function (f, d, type, vol, when, slide) {
      var a = this.ac(); if (!a) return;
      var t = a.currentTime + (when || 0);
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + d + 0.05);
    },
    noise: function (d, vol, f0, f1, lfo) {
      var a = this.ac(); if (!a) return;
      if (!this.nb) {
        var len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this.nb = buf;
      }
      var t = a.currentTime;
      var src = a.createBufferSource(); src.buffer = this.nb;
      var bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2.2;
      bp.frequency.setValueAtTime(f0, t); bp.frequency.linearRampToValueAtTime(f1, t + d);
      if (lfo) {
        var o = a.createOscillator(), og = a.createGain();
        o.frequency.value = lfo; og.gain.value = f0 * 0.35;
        o.connect(og); og.connect(bp.frequency); o.start(t); o.stop(t + d + 0.05);
      }
      var g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.05);
      g.gain.setValueAtTime(vol, t + d * 0.75);
      g.gain.linearRampToValueAtTime(0.0001, t + d);
      src.connect(bp); bp.connect(g); g.connect(a.destination);
      src.start(t, Math.random()); src.stop(t + d + 0.05);
    },
    correct: function () { this.tone(660, 0.16, "sine", 0.05); this.tone(990, 0.26, "sine", 0.045, 0.07); },
    wrong: function () { this.tone(196, 0.22, "triangle", 0.07, 0, 140); },
    pour: function (d) { this.noise(d, 0.05, 700, 1700, 9); },
    tick: function () { this.tone(2100, 0.03, "sine", 0.02); },
    drop: function () { this.tone(1400, 0.08, "sine", 0.045, 0, 620); },
    mix: function () { this.noise(1.1, 0.025, 1800, 2600, 14); },
    clink: function () { this.tone(2637, 0.5, "sine", 0.028); this.tone(3951, 0.32, "sine", 0.014, 0.004); },
    complete: function () { this.clink(); var s = this; [784, 1175].forEach(function (f, i) { s.tone(f, 0.36, "sine", 0.035, 0.12 + i * 0.09); }); }
  };

  /* ---------------- сосуды (точка налива в 0,0) ---------------- */
  var VESSEL_OF = { spirit: "bottle", liqueur: "bottle", vermouth: "bottle", wine: "wine", sparkling: "wine", syrup: "syrup", acid: "syrup", conc: "syrup", albumin: "syrup",
    juice: "carafe", puree: "carafe", milk: "carafe", water: "carafe", coffee: "carafe", soda: "can", tonic: "can", energy: "can", tea: "teapot", jam: "spoon", foam: "spoon", solid: "spoon" };
  var ANGLE = { bottle: -114, wine: -112, syrup: -116, carafe: -101, can: -108, teapot: -48, cezve: -64, spoon: -34 };
  /* сосуды крупнее бокала не помещаются в кадр, поэтому дальний конец уходит в темноту (маска vm) */
  var VSCALE = { bottle: 1.36, wine: 1.32, syrup: 1.3, carafe: 1.28, can: 1.3, teapot: 1.3, cezve: 1.55 };
  /* плотность: сиропы и пюре опускаются на дно, крепкий алкоголь и вино остаются сверху, пока не размешали */
  var DENS = { syrup: 5, jam: 5, conc: 5, solid: 5, puree: 4, liqueur: 4, coffee: 3, milk: 3, juice: 3, energy: 2, tonic: 2, vermouth: 2, tea: 2, acid: 2, albumin: 2, water: 2, soda: 2, wine: 1, sparkling: 1, spirit: 0 };
  var BSHAPE = {
    spirit: { nw: 4.8, sy0: 31, sy1: 50, bw: 14.5, by: 121, ly: 62, lh: 34 },
    liqueur: { nw: 5, sy0: 27, sy1: 54, bw: 16.5, by: 113, ly: 62, lh: 30 },
    vermouth: { nw: 4.8, sy0: 30, sy1: 64, bw: 14, by: 123, ly: 74, lh: 30 }
  };
  function bPath(nw, y0, sy0, sy1, bw, by, r) {
    var m = sy1 - sy0, c1 = f1(sy0 + m * 0.42), c2 = f1(sy1 - m * 0.46);
    return "M" + (-nw) + "," + y0 + " L" + nw + "," + y0 + " L" + nw + "," + sy0 + " C" + nw + "," + c1 + " " + bw + "," + c2 + " " + bw + "," + sy1 +
      " L" + bw + "," + (by - r) + " Q" + bw + "," + by + " " + (bw - r) + "," + by + " L" + (r - bw) + "," + by + " Q" + (-bw) + "," + by + " " + (-bw) + "," + (by - r) +
      " L" + (-bw) + "," + sy1 + " C" + (-bw) + "," + c2 + " " + (-nw) + "," + c1 + " " + (-nw) + "," + sy0 + " Z";
  }
  /* гейзер: металлический носик, резиновая пробка */
  function pourerSVG(id) {
    return '<path d="M-1.3,0 L1.3,0 L2.1,8.4 L-2.1,8.4 Z" fill="url(#' + id + 'ch)"/><path d="M-1.3,.2 L1.3,.2" stroke="#fff" stroke-opacity=".7" stroke-width=".5"/>' +
      '<rect x="-3.6" y="8" width="7.2" height="2.3" rx=".8" fill="url(#' + id + 'ch)"/>' +
      '<rect x="-4.9" y="10" width="9.8" height="5.4" rx="1.3" fill="#1B1917"/><rect x="-4.9" y="11.3" width="9.8" height=".8" fill="#fff" opacity=".14"/>';
  }
  function bottleSVG(id, ing) {
    var S = BSHAPE[ing.kind] || BSHAPE.spirit, c = ing.c, C = hex2rgb(c), clear = ing.kind === "spirit";
    var d = bPath(S.nw, 15, S.sy0, S.sy1, S.bw, S.by, 4.5), di = bPath(S.nw - 0.8, 15.5, S.sy0, S.sy1, S.bw - 0.8, S.by - 0.8, 3.8);
    var bw = S.bw, ly = S.ly, lh = S.lh, paper = "#EFE9DC", ink = css(shade(C, clear ? 0.5 : 0.82));
    var glass = clear ? "rgba(225,234,240,.12)" : css(shade(C, 0.35), 0.82);
    var hx = f1(4.2 - bw);
    return pourerSVG(id) +
      '<path d="' + d + '" fill="' + glass + '" stroke="#fff" stroke-opacity=".32" stroke-width=".8"/>' +
      vLiq(id, '<path d="' + di + '"/>', c, clear ? ".5" : ".88", 0, S.by - 44, S.by - 22) +
      '<path d="M' + f1(1.5 - bw) + ',' + (S.by - 6) + ' L' + f1(bw - 1.5) + ',' + (S.by - 6) + '" stroke="#fff" stroke-opacity=".2" stroke-width="1.1"/>' +
      '<rect x="' + f1(-S.nw - 0.5) + '" y="18.5" width="' + f1(S.nw * 2 + 1) + '" height="6.5" fill="' + (clear ? "#BFC5CB" : c) + '" opacity=".92"/>' +
      '<rect x="' + (-bw) + '" y="' + ly + '" width="' + (bw * 2) + '" height="' + lh + '" fill="' + paper + '"/>' +
      '<rect x="' + (-bw) + '" y="' + (ly + 2.6) + '" width="' + (bw * 2) + '" height="1.1" fill="' + ink + '"/><rect x="' + (-bw) + '" y="' + (ly + lh - 3.7) + '" width="' + (bw * 2) + '" height="1.1" fill="' + ink + '"/>' +
      '<circle cx="0" cy="' + (ly + 11) + '" r="4.4" fill="' + ink + '"/><circle cx="0" cy="' + (ly + 11) + '" r="2.8" fill="none" stroke="' + paper + '" stroke-width=".6"/>' +
      '<rect x="-8" y="' + (ly + 18.5) + '" width="16" height="1.6" fill="#4A463F"/><rect x="-5.5" y="' + (ly + 22) + '" width="11" height="1" fill="#8E887D"/>' +
      '<path d="' + d + '" fill="url(#' + id + 'vs)"/><path d="M' + (-bw) + ',' + (S.by - 7) + ' Q' + (-bw) + ',' + S.by + ' ' + f1(5 - bw) + ',' + S.by + ' L' + f1(bw - 5) + ',' + S.by + ' Q' + bw + ',' + S.by + ' ' + bw + ',' + (S.by - 7) + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>' +
      '<path d="M' + hx + ',' + (S.sy1 + 3) + ' L' + hx + ',' + (ly - 3) + ' M' + hx + ',' + (ly + lh + 3) + ' L' + hx + ',' + (S.by - 9) + '" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M-2.6,26.5 L-2.6,' + (S.sy0 + 1) + '" stroke="#fff" stroke-opacity=".34" stroke-width="1.2" stroke-linecap="round"/>';
  }
  function vesselDefs(id) {
    return '<linearGradient id="' + id + 'ch" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#5E636A"/><stop offset=".3" stop-color="#E9ECEF"/><stop offset=".55" stop-color="#8C9299"/><stop offset=".8" stop-color="#F4F6F8"/><stop offset="1" stop-color="#6A7077"/></linearGradient>' +
      '<linearGradient id="' + id + 'cu" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#7A3A1C"/><stop offset=".35" stop-color="#E7A06E"/><stop offset=".6" stop-color="#B8653A"/><stop offset="1" stop-color="#6B3017"/></linearGradient>' +
      '<linearGradient id="' + id + 'vs" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".16" stop-color="#000" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity=".03"/><stop offset=".72" stop-color="#000" stop-opacity=".1"/><stop offset=".9" stop-color="#000" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity=".56"/></linearGradient>';
  }
  var vid = 0;
  function vLiq(id, clipShape, c, op, px, a0, a1) {
    var cid = id + "vl" + (++vid);
    return '<clipPath id="' + cid + '">' + clipShape + '</clipPath><g clip-path="url(#' + cid + ')"><g class="v-liq" data-px="' + px + '" data-a0="' + a0 + '" data-a1="' + a1 + '">' +
      '<rect x="-400" y="0" width="800" height="800" fill="' + c + '" opacity="' + op + '"/><rect x="-400" y="0" width="800" height="1.3" fill="#fff" opacity=".38"/></g></g>';
  }
  function vesselSVG(type, ing, id) {
    var c = ing.c, C = hex2rgb(c);
    switch (type) {
      case "bottle":
        return bottleSVG(id, ing);
      case "wine": {
        var foil = ing.kind === "sparkling" ? "#C9B27A" : "#2E2C2A";
        return '<rect x="-4.8" y="0" width="9.6" height="24" rx="1.6" fill="' + foil + '"/><rect x="-4.8" y="18" width="9.6" height="1.4" fill="#000" opacity=".25"/>' +
          '<path d="M-4.8,22 L4.8,22 L4.8,36 C4.8,50 14,52 14,64 L14,120 Q14,125 9,125 L-9,125 Q-14,125 -14,120 L-14,64 C-14,52 -4.8,50 -4.8,36 Z" fill="#172A1F" stroke="#fff" stroke-opacity=".24" stroke-width=".8"/>' +
          '<rect x="-14" y="80" width="28" height="26" fill="#ECE6DA"/><rect x="-14" y="84" width="28" height="3" fill="' + c + '"/><rect x="-8" y="92" width="16" height="1.4" fill="#6F6A62"/><rect x="-5" y="97" width="10" height="1.1" fill="#9A948A"/>' +
          '<path d="M-4.8,22 L4.8,22 L4.8,36 C4.8,50 14,52 14,64 L14,120 Q14,125 9,125 L-9,125 Q-14,125 -14,120 L-14,64 C-14,52 -4.8,50 -4.8,36 Z" fill="url(#' + id + 'vs)"/><rect x="-4.8" y="0" width="9.6" height="24" rx="1.6" fill="url(#' + id + 'vs)"/>' +
          '<path d="M-9.8,66 L-9.8,76 M-9.8,108 L-9.8,118" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/>';
      }
      case "syrup":
        return '<path d="M-1.6,0 L1.6,0 L2.4,9 L-2.4,9 Z" fill="url(#' + id + 'ch)"/><rect x="-4.6" y="8.5" width="9.2" height="5" rx="1.1" fill="url(#' + id + 'ch)"/>' +
          '<path d="M-4,13.5 L4,13.5 L4,26 C4,32 11,34 11,42 L11,118 Q11,122 7,122 L-7,122 Q-11,122 -11,118 L-11,42 C-11,34 -4,32 -4,26 Z" fill="' + c + '" fill-opacity=".2" stroke="#fff" stroke-opacity=".34" stroke-width=".8"/>' +
          vLiq(id, '<path d="M-3.3,14 L3.3,14 L3.3,26 C3.3,32 10.3,34 10.3,42 L10.3,118 Q10.3,121.3 7,121.3 L-7,121.3 Q-10.3,121.3 -10.3,118 L-10.3,42 C-10.3,34 -3.3,32 -3.3,26 Z"/>', c, ".95", 0, 68, 96) +
          '<rect x="-11" y="70" width="22" height="34" fill="#15130F"/><rect x="-11" y="74" width="22" height="2.2" fill="' + c + '"/><rect x="-6.5" y="84" width="13" height="1.5" fill="#ECE6DA" opacity=".8"/><rect x="-4.5" y="89" width="9" height="1.1" fill="#ECE6DA" opacity=".5"/>' +
          '<path d="M-4,13.5 L4,13.5 L4,26 C4,32 11,34 11,42 L11,118 Q11,122 7,122 L-7,122 Q-11,122 -11,118 L-11,42 C-11,34 -4,32 -4,26 Z" fill="url(#' + id + 'vs)"/>' +
          '<path d="M-7.6,44 L-7.6,66 M-7.6,106 L-7.6,116" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/>';
      case "carafe":
        return '<path d="M25,10 C40,10 44,38 31,44" stroke="#fff" stroke-opacity=".42" stroke-width="3" fill="none" stroke-linecap="round"/>' +
          '<path d="M0,0 Q5,-1.6 8,1.4 L1,3 C1,12 4,16 4,22 C-8,30 -10,48 -8,64 C-6,74 2,78 13,78 C24,78 32,74 34,64 C36,48 34,30 22,22 C22,16 25,12 25,3 Z" fill="rgba(225,234,240,.1)" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>' +
          vLiq(id, '<path d="M1.6,3.4 C1.6,12 4.6,16 4.6,22.4 C-7.2,30.4 -9.3,48 -7.3,64 C-5.4,73.4 2,77.3 13,77.3 C24,77.3 31.4,73.4 33.3,64 C35.3,48 33.2,30.4 21.4,22.4 C21.4,16 24.4,12 24.4,3.4 Z"/>', c, ".92", 13, 52, 46) +
          '<ellipse cx="13" cy="2.5" rx="12" ry="2.6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/><path d="M-3,40 C-5,50 -4,60 -1,68" stroke="#fff" stroke-opacity=".38" stroke-width="2" fill="none" stroke-linecap="round"/>';
      case "can":
        return '<g transform="translate(-5 -1.5)"><rect x="0" y="0" width="27" height="56" rx="4" fill="url(#' + id + 'ch)"/><rect x="0" y="14" width="27" height="25" fill="' + c + '"/><rect x="0" y="23" width="27" height="5" fill="#101418" opacity=".7"/>' +
          '<ellipse cx="13.5" cy="1.6" rx="13.5" ry="2.6" fill="#D9DDE2" stroke="#8F959C" stroke-width=".6"/><ellipse cx="5" cy="1.6" rx="3.2" ry="1.2" fill="#2E3136"/><rect x="0" y="3" width="27" height="53" rx="4" fill="url(#' + id + 'vs)"/><rect x="5.4" y="6" width="1.8" height="44" rx=".9" fill="#fff" opacity=".5"/></g>';
      case "teapot":
        return '<path d="M0,0 C4,1 9,6 12,14 L18,24" stroke="#fff" stroke-opacity=".5" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M1.5,1 C5,2.4 9,7 11,13" stroke="' + c + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
          '<circle cx="38" cy="34" r="21" fill="rgba(225,234,240,.1)" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>' + vLiq(id, '<circle cx="38" cy="34" r="20.2"/>', c, ".9", 38, 37, 37) +
          '<ellipse cx="38" cy="14" rx="11" ry="3" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".42" stroke-width=".8"/><circle cx="38" cy="10" r="2.8" fill="#fff" fill-opacity=".38"/>' +
          '<path d="M58,22 C72,20 74,46 57,47" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none"/><path d="M24,26 C21,32 21,40 24,46" stroke="#fff" stroke-opacity=".4" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      case "cezve":
        return '<path d="M26,9 L70,-2" stroke="#2B211C" stroke-width="3.6" stroke-linecap="round"/><path d="M0,0 Q4,0.6 6,3.6 L22,3.6 Q24,0.6 27,0.6 L24,10 C30,16 32,26 31,33 Q30,37 26,37 L4,37 Q0,37 -1,33 C-2,26 0,16 6,10 Z" fill="url(#' + id + 'cu)"/><path d="M4,14 C2,20 2,28 3,33" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>';
      case "spoon":
        return '<path d="M7,-1.2 L94,-13" stroke="#C9CDD2" stroke-width="2.2" stroke-linecap="round"/><path d="M16,-3.6 L17.4,-1 M26,-5 L27.4,-2.4 M36,-6.4 L37.4,-3.8 M46,-7.7 L47.4,-5.1 M56,-9 L57.4,-6.4 M66,-10.4 L67.4,-7.8" stroke="#7F858C" stroke-width=".8"/><circle cx="96" cy="-13.3" r="3.3" fill="#C9CDD2"/>' +
          '<path d="M-9,-1 Q-8.6,6.4 0,6.4 Q8.6,6.4 9,-1 Z" fill="url(#' + id + 'ch)"/><ellipse class="v-load" cx="0" cy="-1.6" rx="8" ry="2.6" fill="' + c + '"/><ellipse class="v-load" cx="-1" cy="-3" rx="5" ry="2.4" fill="' + c + '"/>';
      case "dropper":
        return '<path d="M-1,0 L1,0 L2.6,-10 L2.6,-38 L-2.6,-38 L-2.6,-10 Z" fill="rgba(225,234,240,.16)" stroke="#fff" stroke-opacity=".55" stroke-width=".7"/><rect x="-1.9" y="-34" width="3.8" height="22" fill="' + c + '"/>' +
          '<rect x="-4" y="-43" width="8" height="5.5" rx="1" fill="#2A2522"/><ellipse class="bulb" cx="0" cy="-53" rx="6.8" ry="10" fill="#3B2A26"/><ellipse cx="-2.4" cy="-56" rx="1.6" ry="3.2" fill="#fff" opacity=".18"/>';
      case "barspoon":
        return '<ellipse cx="0" cy="-3" rx="4.4" ry="6" fill="url(#' + id + 'ch)"/><path d="M0,-9 L0,-156" stroke="#C9CDD2" stroke-width="2.2"/>' +
          '<path d="M-1.1,-20 L1.1,-23 M-1.1,-30 L1.1,-33 M-1.1,-40 L1.1,-43 M-1.1,-50 L1.1,-53 M-1.1,-60 L1.1,-63 M-1.1,-70 L1.1,-73 M-1.1,-80 L1.1,-83 M-1.1,-90 L1.1,-93 M-1.1,-100 L1.1,-103 M-1.1,-110 L1.1,-113" stroke="#7F858C" stroke-width=".8"/><circle cx="0" cy="-158" r="3.4" fill="#C9CDD2"/>';
    }
    return "";
  }

  /* ---------------- кривые ---------------- */
  function easeInOut(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function easeOut(p) { return 1 - Math.pow(1 - p, 3); }
  function easeOutExpo(p) { return p >= 1 ? 1 : 1 - Math.pow(2, -10 * p); }
  function easeIn(p) { return p * p * p; }
  function easeBack(p) { var c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function linear(p) { return p; }
  function smooth(p) { return p * p * (3 - 2 * p); }

  /* ---------------- сцена ---------------- */
  /* наклон телефона наклоняет жидкость (там, где браузер отдаёт датчик без запроса разрешения) */
  var GTILT = 0;
  if (window.DeviceOrientationEvent && !REDUCE) {
    window.addEventListener("deviceorientation", function (e) {
      if (e.gamma == null) return;
      GTILT += (clamp(-e.gamma / 38, -1, 1) * 0.8 - GTILT) * 0.18;
    }, { passive: true });
  }
  var sid = 0;
  var NOP = function () {};
  var MUTE = { tick: NOP, pour: NOP, drop: NOP, mix: NOP, clink: NOP, complete: NOP, correct: NOP, wrong: NOP };
  function Stage(host, item, opt) {
    this.host = host; this.item = item; this.opt = opt || {};
    this.S = this.opt.mute ? MUTE : Snd;
    this.g = GL[item.gl];
    this.id = "st" + (++sid);
    this.layers = []; this.foamL = []; this.tweens = []; this.parts = []; this.bubbles = []; this.blobs = []; this.floaters = [];
    this.queue = Promise.resolve(); this.dead = false; this.instant = REDUCE; this.speed = 1;
    this.tilt = 0; this.tv = 0; this.agit = 0; this.mixM = 0.3; this.tint = 0; this.fizz = false; this.done = false;
    this.bloom = 0; this.final = null; this.bands = null; this.wob = 0; this.wv = 0;
    this.hot = item.s === "cof" || item.s === "teas" || (item.s === "tea" && item.gl !== "highball");
    var self = this, tot = 0;
    if (!item.tea) item.ing.forEach(function (e) { tot += weightOf(e, item); });
    this.total = tot || 1;
    this.avgW = item.tea ? 1 : tot / Math.max(1, item.ing.filter(function (e) { return weightOf(e, item) > 0; }).length);
    this.build();
    this.t0 = performance.now();
    this.last = this.t0;
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
    this.visHandler = function () { if (!document.hidden && !self.dead) self.last = performance.now(); };
    /* бокал живой: касание качает его, движение пальца или мыши плещет жидкость */
    this.ptrDown = function (e) { self.px = e.clientX; if (!self.instant && self.liqF() > 0.02) { self.kick(0.3); self.wv += (e.clientX > host.getBoundingClientRect().left + host.clientWidth / 2 ? -1 : 1) * 0.22; } };
    this.ptrMove = function (e) {
      if (self.px != null && !self.instant) { var dx = e.clientX - self.px; if (dx) { self.tv += clamp(dx, -16, 16) * 0.012; self.agit = Math.min(1.1, self.agit + Math.abs(dx) * 0.006); } }
      self.px = e.clientX;
    };
    this.ptrEnd = function () { self.px = null; };
    host.addEventListener("pointerdown", this.ptrDown, { passive: true });
    host.addEventListener("pointermove", this.ptrMove, { passive: true });
    host.addEventListener("pointerleave", this.ptrEnd, { passive: true });
    host.addEventListener("pointercancel", this.ptrEnd, { passive: true });
    document.addEventListener("visibilitychange", this.visHandler);
    if (window.IntersectionObserver) {
      this.io = new IntersectionObserver(function (en) { self.off = !en[en.length - 1].isIntersecting; });
      this.io.observe(host);
    }
  }
  var SP = Stage.prototype;

  SP.mk = function (tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  SP.build = function () {
    var g = this.g, id = this.id, self = this;
    var svg = this.mk("svg", { viewBox: "0 -24 240 324", "class": "stage-svg", "aria-hidden": "true" });
    var stops = "";
    for (var i = 0; i < 24; i++) stops += '<stop offset="0" stop-color="#fff"/>';
    var html = '<defs>' + defsSVG(g, id) + vesselDefs(id) +
      '<linearGradient id="' + id + 'b" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="300">' + stops + '</linearGradient>' +
      '<linearGradient id="' + id + 'bd" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="300"><stop offset="0"/><stop offset="0"/><stop offset="0"/><stop offset="0"/><stop offset="0"/></linearGradient>' +
      '<radialGradient id="' + id + 'k"><stop class="k0" offset="0" stop-color="#fff" stop-opacity=".55"/><stop class="k1" offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'jg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="40"><stop class="j0" offset="0" stop-color="#fff" stop-opacity=".8"/><stop class="j1" offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="' + id + 'sc"><path d="M-40,-80 H280 V' + f1(g.rim) + ' H-40 Z"/><ellipse cx="120" cy="' + f1(g.rim + 0.6) + '" rx="' + f1(g.r0) + '" ry="' + f1(g.r0 * g.K) + '"/></clipPath>' +
      '<linearGradient id="' + id + 'vf" gradientUnits="userSpaceOnUse" x1="238" x2="292" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<mask id="' + id + 'vm" maskUnits="userSpaceOnUse" x="-200" y="-320" width="720" height="820"><rect x="-200" y="-320" width="720" height="820" fill="url(#' + id + 'vf)"/></mask>' +
      '<clipPath id="' + id + 'rc"><ellipse cx="120" cy="' + f1(g.rim + 0.6) + '" rx="' + f1(g.r0) + '" ry="' + f1(g.r0 * g.K) + '"/></clipPath>' +
      '</defs>' +
      '<g class="st-floor">' + floorSVG(g, id, "url(#" + id + "k)") + '</g>' + saucerSVG(g, id) + '<g class="st-side"></g>' +
      '<g class="st-glass">' + (g.opaque ? cupBodySVG(g, id) : backSVG(g, id)) +
      '<clipPath id="' + id + 'spd"><rect class="sp-clip2" x="-80" y="400" width="400" height="500"/></clipPath><g clip-path="url(#' + id + 'spd)"><g class="st-spoon2"></g></g>' +
      '<g class="st-liq" clip-path="url(#' + id + (g.opaque ? "rc" : "c") + ')">' +
      '<path class="l-body" fill="url(#' + id + 'b)"/><path class="l-band" fill="url(#' + id + 'bd)" opacity="0"/><path class="l-tint" fill="#1F4BFF" opacity="0"/><path class="l-edge" fill="url(#' + id + 'e)"/><path class="l-vert" fill="url(#' + id + 'v)"/><path class="l-tr" fill="url(#' + id + 'tr)"/>' +
      '<ellipse class="l-glow" fill="url(#' + id + 'ig)" opacity="0"/><path class="l-jet" fill="url(#' + id + 'jg)"/>' +
      '<g class="l-blobs"></g><g class="l-seeds"></g><g class="l-ice"></g><g class="l-bub"></g>' +
      '<path class="l-under" fill="#000" opacity=".2"/>' +
      '<path class="l-surf"/><ellipse class="l-spec" fill="url(#' + id + 'sp)" opacity="0"/><path class="l-men" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".9"/>' +
      '<g class="l-vortex" opacity="0"><ellipse class="vx-c" fill="#000" opacity=".22"/><path class="vx-a" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/><path class="vx-b" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8" stroke-linecap="round"/></g>' +
      '<g class="l-mousse" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-opacity=".7" stroke-width=".25" opacity="0"><circle cx="38.2" cy="4.0" r="0.7"/><circle cx="34.5" cy="7.8" r="1.6"/><circle cx="34.8" cy="12.3" r="1.3"/><circle cx="34.5" cy="16.9" r="1.0"/><circle cx="29.7" cy="19.2" r="0.7"/><circle cx="28.4" cy="23.5" r="1.6"/><circle cx="26.5" cy="27.8" r="1.3"/><circle cx="21.3" cy="28.3" r="1.0"/><circle cx="18.6" cy="31.9" r="0.7"/><circle cx="15.3" cy="35.2" r="1.6"/><circle cx="10.2" cy="33.9" r="1.3"/><circle cx="6.5" cy="36.3" r="1.0"/><circle cx="2.3" cy="38.3" r="0.7"/><circle cx="-2.1" cy="35.3" r="1.6"/><circle cx="-6.5" cy="36.3" r="1.3"/><circle cx="-11.1" cy="36.8" r="1.0"/><circle cx="-14.1" cy="32.5" r="0.7"/><circle cx="-18.6" cy="31.9" r="1.6"/><circle cx="-23.1" cy="30.7" r="1.3"/><circle cx="-24.4" cy="25.6" r="1.0"/><circle cx="-28.4" cy="23.5" r="0.7"/><circle cx="-32.2" cy="20.8" r="1.6"/><circle cx="-31.8" cy="15.6" r="1.3"/><circle cx="-34.8" cy="12.3" r="1.0"/><circle cx="-37.5" cy="8.5" r="0.7"/><circle cx="-35.2" cy="3.7" r="1.6"/></g>' +
      '<path class="l-foam"/><path class="l-ftop"/><g class="l-fbub" fill="#fff" fill-opacity=".55" stroke="#000" stroke-opacity=".1" stroke-width=".3" opacity="0"><circle cx="5.6" cy="0.0" r="0.9"/><circle cx="-7.1" cy="6.5" r="1.7"/><circle cx="1.1" cy="-12.4" r="2.6"/><circle cx="9.0" cy="11.7" r="1.3"/><circle cx="-16.5" cy="-2.9" r="2.2"/><circle cx="15.6" cy="-9.9" r="0.9"/><circle cx="-5.2" cy="19.4" r="1.7"/><circle cx="-10.0" cy="-19.2" r="2.6"/><circle cx="21.6" cy="7.9" r="1.3"/><circle cx="-22.5" cy="9.3" r="2.2"/><circle cx="10.8" cy="-23.2" r="0.9"/><circle cx="8.0" cy="25.5" r="1.7"/><circle cx="-24.2" cy="-13.9" r="2.6"/><circle cx="28.3" cy="-6.3" r="1.3"/><circle cx="-17.2" cy="24.6" r="2.2"/><circle cx="-4.1" cy="-30.8" r="0.9"/><circle cx="24.5" cy="20.6" r="1.7"/><circle cx="-33.0" cy="1.4" r="2.6"/><circle cx="24.0" cy="-24.0" r="1.3"/><circle cx="-1.5" cy="34.8" r="2.2"/><circle cx="-23.0" cy="-27.4" r="0.9"/><circle cx="36.3" cy="4.8" r="1.7"/></g><g class="l-float"></g></g>' +
      '<g class="st-gback"></g><clipPath id="' + id + 'spc"><rect class="sp-clip" x="-80" y="-260" width="400" height="260"/></clipPath><g clip-path="url(#' + id + 'spc)"><g class="st-spoon"></g></g><g clip-path="url(#' + id + 'c)"><path class="st-veil" fill="url(#' + id + 'b)" opacity="0"/></g>' +
      '<g class="st-stream"' + (g.opaque ? ' clip-path="url(#' + id + 'sc)"' : "") + '></g>' +
      '<g class="st-dew" clip-path="url(#' + id + 'o)" opacity="0"></g>' +
      (g.opaque ? cupRimSVG(g) : frontSVG(g, id)) +
      '<g clip-path="url(#' + id + 'o)"><rect class="st-glint" x="-60" y="0" width="46" height="300" fill="url(#' + id + 'gl)" opacity="0"/></g>' +
      '<g class="st-gfront"></g></g>' +
      '<g class="st-steam"></g><g mask="url(#' + id + 'vm)"><g class="st-vessel"></g></g><g class="st-fx"></g>';
    svg.innerHTML = html.replace(/ filter="url\(#[^"]*\)"/g, "").replace('rfl)" opacity=".7"', 'rfl)" opacity=".3"');
    this.host.appendChild(svg);
    this.svg = svg;
    var q = function (s) { return svg.querySelector(s); };
    this.$glass = q(".st-glass"); this.$liq = q(".st-liq"); this.$body = q(".l-body"); this.$tint = q(".l-tint"); this.$edge = q(".l-edge"); this.$vert = q(".l-vert"); this.$tr = q(".l-tr");
    this.$blobs = q(".l-blobs"); this.$seeds = q(".l-seeds"); this.$ice = q(".l-ice"); this.$bub = q(".l-bub"); this.$surf = q(".l-surf"); this.$men = q(".l-men");
    this.$foam = q(".l-foam"); this.$ftop = q(".l-ftop"); this.$float = q(".l-float"); this.$gback = q(".st-gback"); this.$gfront = q(".st-gfront"); this.$spoon = q(".st-spoon");
    this.$side = q(".st-side"); this.$steam = q(".st-steam"); this.$stream = q(".st-stream"); this.$vessel = q(".st-vessel"); this.$fx = q(".st-fx");
    this.$glint = q(".st-glint"); this.$caustic = q(".st-caustic"); this.$lens = q(".st-lens"); this.$outline = svg.querySelector('path[stroke-opacity=".5"]');
    this.$grad = q("#" + id + "b"); this.$stops = Array.prototype.slice.call(this.$grad.querySelectorAll("stop"));
    this.$k0 = q(".k0"); this.$k1 = q(".k1");
    this.$band = q(".l-band"); this.$bgrad = q("#" + id + "bd"); this.$bstops = Array.prototype.slice.call(this.$bgrad.querySelectorAll("stop")); this.$veil = q(".st-veil");
    this.bandK = 0; this.stirX = null; this.vortex = 0;
    this.$spoon2 = q(".st-spoon2"); this.$spclip = q(".sp-clip"); this.$spclip2 = q(".sp-clip2"); this.$vortex = q(".l-vortex"); this.$vxc = q(".vx-c"); this.$vxa = q(".vx-a"); this.$vxb = q(".vx-b");
    this.$glow = q(".l-glow"); this.$jet = q(".l-jet"); this.$under = q(".l-under"); this.$spec = q(".l-spec"); this.$mousse = q(".l-mousse"); this.$fbub = q(".l-fbub"); this.$dew = q(".st-dew");
    this.$j0 = q(".j0"); this.$j1 = q(".j1");
    this.$caustic.setAttribute("opacity", "0");
    this.ice = iceSpec(g, this.item).map(function (c) {
      var el = self.mk("g", null, self.$ice);
      el.innerHTML = cubeSVG(c.s, id);
      c.el = el; c.b = el.querySelector(".ice-b"); c.sub = null;
      c.dy = 0; c.vy = 0; c.wait = 0;
      return c;
    });
    if (!this.instant && this.opt.iceDrop !== false) {
      var order = this.ice.slice().sort(function (a, b) { return b.rest - a.rest; });
      order.forEach(function (c, i) { c.dy = -(c.rest - g.rim + 50 + i * 8); c.wait = 0.25 + i * 0.085; c.spin = (i % 2 ? -1 : 1) * (40 + i * 9); });
    }
  };

  /* --- твины --- */
  SP.tween = function (dur, fn, ease) {
    var self = this;
    if (this.dead) return Promise.resolve();
    if (this.instant || dur <= 0) { fn(1); return Promise.resolve(); }
    return new Promise(function (res) { self.tweens.push({ s: performance.now(), d: dur, fn: fn, e: ease || easeInOut, res: res }); });
  };
  SP.wait = function (ms) { return this.instant ? Promise.resolve() : this.tween(ms, function () {}); };
  SP.kick = function (v) { this.tv += (Math.random() < 0.5 ? -1 : 1) * v; this.agit = Math.min(1.6, this.agit + v * 0.5); };

  SP.shareOf = function (key) {
    if (this.item.tea) return 0.92;
    var e = this.item.ing.filter(function (x) { return x.k === key; })[0];
    var w = e ? weightOf(e, this.item) : this.avgW;
    return w / this.total;
  };
  SP.liqF = function () { var s = 0; for (var i = 0; i < this.layers.length; i++) s += this.layers[i].cur; return s; };
  SP.foamF = function () { var s = 0; for (var i = 0; i < this.foamL.length; i++) s += this.foamL[i].cur; return s; };
  SP.surfaceY = function () { return yAt(this.g, this.liqF()); };
  SP.topY = function () { var f = this.foamF(); return f > 0 ? yAt(this.g, this.liqF() + f) : this.surfaceY(); };

  SP.vessel = function (type, ing, parent) {
    var el = this.mk("g", { opacity: 0 }, parent || this.$vessel);
    el.innerHTML = vesselSVG(type, ing, this.id);
    var v = { el: el, x: 0, y: 0, r: 0, sl: 0, liq: el.querySelector(".v-liq"), sc: VSCALE[type] || 0.82 };
    if (type === "bottle" || type === "syrup") {
      v.glg = this.mk("g", { fill: "#fff", "fill-opacity": ".28", stroke: "#fff", "stroke-opacity": ".7", "stroke-width": ".3", opacity: 0 }, el);
      v.gl = [];
      for (var gi = 0; gi < 4; gi++) v.gl.push(this.mk("circle", { r: (0.8 + gi * 0.28).toFixed(2) }, v.glg));
    }
    if (v.liq) { v.px = +v.liq.getAttribute("data-px"); v.a0 = +v.liq.getAttribute("data-a0"); v.a1 = +v.liq.getAttribute("data-a1"); v.pr = null; }
    v.set = function (x, y, r, op, sc) {
      if (v.liq) {
        v.sl = v.pr == null ? 0 : clamp(v.sl * 0.86 + (r - v.pr) * 0.8, -14, 14);
        v.pr = r;
        var ar = Math.abs(r), k = smooth(clamp((ar - 62) / 46, 0, 1)), a = lerp(v.a0, v.a1, k), rad = r * Math.PI / 180;
        var Y = v.px * Math.sin(rad) + a * Math.cos(rad) + Math.sin(performance.now() / 90) * 0.5 * Math.min(1, Math.abs(v.sl));
        v.liq.setAttribute("transform", "rotate(" + f1(-r + v.sl) + ") translate(0 " + f1(Y) + ")");
      }
      if (v.glg && (v.glug || v._g)) {
        /* воздух идёт в бутылку навстречу струе */
        if (v.glug) {
          var tg = performance.now() / 1000;
          for (var q = 0; q < v.gl.length; q++) {
            var u = (tg * 1.5 + q * 0.27) % 1;
            v.gl[q].setAttribute("cx", f1(Math.sin(u * 9 + q * 2) * 1.6));
            v.gl[q].setAttribute("cy", f1(26 + u * 30));
            v.gl[q].setAttribute("opacity", Math.sin(u * Math.PI).toFixed(2));
          }
        }
        if (v.glug !== v._g) { v._g = v.glug; v.glg.setAttribute("opacity", v.glug ? "1" : "0"); }
      }
      v.x = x; v.y = y; v.r = r;
      el.setAttribute("transform", "translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(r) + ") scale(" + (sc || v.sc) + ")");
      el.setAttribute("opacity", op.toFixed(2));
    };
    v.remove = function () { el.remove(); };
    return v;
  };

  /* --- налить ингредиент --- */
  SP.pour = function (key, o) {
    var self = this;
    this.queue = this.queue.then(function () { return self.dead ? null : self._pour(key, o || {}); });
    return this.queue;
  };
  SP._pour = function (key, o) {
    var ing = N.ING[key], kind = ing.kind;
    var sp = (o.fast ? 2 : 1) * this.speed;
    if (this.opt.onPour && !o.silent) this.opt.onPour(key);
    if (kind === "garnish") return this._garnish(key, sp);
    if (kind === "dye" || kind === "drops") return this._drops(key, sp);
    if (kind === "jam" || kind === "foam" || kind === "solid") return this._spoon(key, sp);
    return this._liquid(key, sp);
  };

  SP._addLayer = function (key) {
    var ing = N.ING[key];
    var L = { key: key, col: hex2rgb(ing.c), share: this.shareOf(key), cur: 0, alb: ing.kind === "albumin" };
    if (ing.kind === "albumin") L.col = { r: 238, g: 234, b: 222 };
    L.den = DENS[ing.kind] == null ? 2 : DENS[ing.kind]; L.i = this.layers.length;
    this.layers.push(L);
    this.lorder = this.layers.slice().sort(function (a, b) { return b.den - a.den || a.i - b.i; });
    if (["sparkling", "soda", "tonic", "energy"].indexOf(ing.kind) >= 0) this.fizz = true;
    return L;
  };

  SP._liquid = function (key, sp) {
    var self = this, ing = N.ING[key], g = this.g;
    var L = this._addLayer(key), share = L.share;
    if (this.instant) { L.cur = share; return Promise.resolve(); }
    var vt = ing.kind === "coffee" && g.opaque ? "cezve" : (VESSEL_OF[ing.kind] || "bottle");
    var P = g.pour, ang = ANGLE[vt], v = this.vessel(vt, ing);
    self.S.tick();
    return this.tween(460 / sp, function (p) {
      var e = easeOutExpo(p);
      v.set(lerp(P.x + 100, P.x + 16, e), lerp(P.y - 78, P.y - 8, e), lerp(14, -18, easeBack(p)), Math.min(1, p * 2.4));
    }, linear).then(function () {
      return self.tween(330 / sp, function (p) {
        v.set(lerp(P.x + 16, P.x, p), lerp(P.y - 8, P.y, p), lerp(-18, ang, easeBack(p)), 1);
      }, smooth);
    }).then(function () {
      var dur = clamp(560 + share * 1500, 640, 1700) / sp;
      self.S.pour(dur / 1000);
      var thin = ["spirit", "water", "soda", "tonic", "energy", "sparkling"].indexOf(ing.kind) >= 0;
      var visc = ["syrup", "puree", "conc", "jam"].indexOf(ing.kind) >= 0;
      self.$j0.setAttribute("stop-color", ing.c); self.$j1.setAttribute("stop-color", ing.c);
      v.glug = true;
      self.stream = { lx: P.lx, visc: visc, den: DENS[ing.kind] == null ? 2 : DENS[ing.kind], glug: vt === "bottle" || vt === "wine" ? 0.11 : 0.03, hit: false, airT: 0,
        sh: self.mk("path", { fill: "none", stroke: "#000", "stroke-opacity": ".22", "stroke-width": ".9", "stroke-linecap": "round" }, null),
        c: ing.c, x: P.x, y: P.y + 1, head: 0, tail: 0, w: ing.kind === "syrup" || ing.kind === "acid" || ing.kind === "conc" ? 3.1 : ing.kind === "puree" ? 4.8 : 4, el: self.mk("path", { fill: ing.c, "fill-opacity": thin ? ".62" : ".96" }, self.$stream), hl: self.mk("path", { fill: "none", stroke: "#fff", "stroke-opacity": thin ? ".8" : ".5", "stroke-width": ".8", "stroke-linecap": "round" }, self.$stream), blobT: 0, dense: ["syrup", "puree", "conc", "liqueur", "juice"].indexOf(ing.kind) >= 0 };
      self.$stream.appendChild(self.stream.sh);
      var lead = visc ? 0.2 : 0.12;
      var fizzK = ing.kind === "sparkling" ? 0.06 : ing.kind === "soda" || ing.kind === "tonic" || ing.kind === "energy" ? 0.04 : 0;
      var fizz0 = self.fizzH || 0, ftok = fizzK ? (self.fizzTok = (self.fizzTok || 0) + 1) : 0;
      return self.tween(dur, function (p) {
        if (fizzK) self.fizzH = Math.max(fizz0 * (1 - p), fizzK * Math.sin(Math.min(1, p * 1.5) * Math.PI / 2));
        self.stream.head = Math.min(1, p / lead);
        L.cur = share * smooth(clamp((p - lead * 0.8) / (1 - lead * 0.8), 0, 1));
        v.set(P.x + Math.sin(p * 24) * 0.4, P.y, ang + Math.sin(p * 17) * 1.3, 1);
      }, linear);
    }).then(function () {
      var st = self.stream;
      v.glug = false; v.set(v.x, v.y, v.r, 1);
      if (self.fizzH) {
        var fh = self.fizzH, ft = self.fizzTok;
        self.tween(1500, function (p) { if (self.fizzTok === ft) self.fizzH = fh * (1 - p) * (1 - p); }, linear);
      }
      return self.tween((st.visc ? 300 : 190) / sp, function (p) { st.tail = p; }, easeIn).then(function () {
        st.el.remove(); st.hl.remove(); st.sh.remove(); self.stream = null; self.$jet.setAttribute("d", "");
        for (var di = 0; di < 2; di++) {
          var de = self.mk("ellipse", { rx: 1.2 - di * 0.25, ry: 1.9 - di * 0.3, fill: ing.c, opacity: 0 }, self.$fx);
          self.parts.push({ el: de, x: P.x - 1.2, y: P.y + 3, vx: -7, vy: 10, g: 900, life: 3, kind: "drop", col: ing.c, quiet: true, delay: 0.02 + di * 0.17 });
        }
      });
    }).then(function () {
      self.tween(420 / sp, function (p) {
        v.set(lerp(P.x, P.x + 104, easeIn(p)), lerp(P.y, P.y - 84, easeIn(p)), lerp(ang, 6, easeOut(p)), 1 - smooth(p));
      }, linear).then(function () { v.remove(); });
      return self.wait(90 / sp);
    });
  };

  /* --- барная ложка: джем, пена, твёрдое --- */
  SP._spoon = function (key, sp) {
    var self = this, ing = N.ING[key], g = this.g, kind = ing.kind;
    var foam = kind === "foam";
    var L;
    if (foam) { L = { key: key, col: key === "raspFoam" ? FOAM_RASP : FOAM, share: this.shareOf(key), cur: 0 }; this.foamL.push(L); }
    else L = this._addLayer(key);
    if (this.instant) { L.cur = L.share; return Promise.resolve(); }
    var P = { x: 118, y: Math.max(26, g.rim - 22) }, v = this.vessel("spoon", ing);
    var loads = v.el.querySelectorAll(".v-load");
    self.S.tick();
    return this.tween(440 / sp, function (p) {
      var e = easeOutExpo(p);
      v.set(lerp(P.x + 90, P.x, e), lerp(P.y - 60, P.y, e), lerp(10, -4, easeBack(p)), Math.min(1, p * 2.4), 1.2);
    }, linear).then(function () {
      return self.tween(280 / sp, function (p) { v.set(P.x, P.y, lerp(-4, ANGLE.spoon, easeBack(p)), 1, 1.2); }, smooth);
    }).then(function () {
      for (var li = 0; li < loads.length; li++) loads[li].setAttribute("opacity", "0");
      var n = kind === "solid" ? 9 : 1;
      for (var i = 0; i < n; i++) {
        var el = self.mk("g", null, self.$fx);
        el.innerHTML = kind === "solid" ? '<rect x="-1.2" y="-1.2" width="2.4" height="2.4" rx=".6" fill="' + ing.c + '"/>' : '<ellipse rx="' + (foam ? 10 : 7) + '" ry="' + (foam ? 6 : 5.4) + '" fill="' + (foam ? css(L.col) : ing.c) + '"/><ellipse cx="-2.4" cy="-1.8" rx="' + (foam ? 3.6 : 2.4) + '" ry="1.3" fill="#fff" opacity="' + (foam ? ".6" : ".42") + '"/>';
        el.setAttribute("transform", "translate(" + f1(P.x - 2) + " " + f1(P.y + 4) + ")");
        if (i) el.setAttribute("opacity", "0");
        self.parts.push({ el: el, x: P.x - 2 + (n > 1 ? (Math.random() * 10 - 5) : 0), y: P.y + 4, vx: (Math.random() - 0.5) * 12, vy: 10 + Math.random() * 20, g: 700, kind: "lump", col: ing.c, foam: foam, delay: i * 0.04, life: 4 });
      }
      return self.wait(260 / sp);
    }).then(function () {
      self.tween(380 / sp, function (p) {
        v.set(lerp(P.x, P.x + 96, easeIn(p)), lerp(P.y, P.y - 70, easeIn(p)), lerp(ANGLE.spoon, 6, easeOut(p)), 1 - smooth(p), 1.2);
      }, linear).then(function () { v.remove(); });
      return self.tween(700 / sp, function (p) { L.cur = L.share * smooth(p); });
    });
  };

  /* --- капли: краситель / ароматизатор --- */
  SP._drops = function (key, sp) {
    var self = this, ing = N.ING[key], g = this.g;
    var isDye = ing.kind === "dye", n = isDye ? 3 : 2;
    if (this.instant) { if (isDye) this.tint = Math.min(0.55, this.tint + 0.55); return Promise.resolve(); }
    var v = this.vessel("dropper", ing), x = 124, y0 = g.rim - 22;
    var bulb = v.el.querySelector(".bulb");
    var chain = this.tween(380 / sp, function (p) { v.set(lerp(x + 60, x, easeOutExpo(p)), lerp(y0 - 50, y0, easeOutExpo(p)), 0, Math.min(1, p * 2), 1.3); }, linear);
    for (var i = 0; i < n; i++) {
      chain = chain.then(function () {
        return self.tween(220 / sp, function (p) {
          var s = 1 - Math.sin(p * Math.PI) * 0.24;
          bulb.setAttribute("transform", "translate(0 -53) scale(" + (2 - s).toFixed(3) + " " + s.toFixed(3) + ") translate(0 53)");
        }, linear);
      }).then(function () {
        var d = self.mk("ellipse", { cx: x, cy: y0 + 2, rx: 1.8, ry: 2.4, fill: ing.c }, self.$fx);
        self.parts.push({ el: d, x: x, y: y0 + 2, vx: 0, vy: 30, g: 900, life: 3, kind: "drop", col: ing.c, dye: isDye });
        return self.wait(300 / sp);
      });
    }
    return chain.then(function () {
      return self.tween(320 / sp, function (p) { v.set(lerp(x, x + 60, easeIn(p)), lerp(y0, y0 - 50, easeIn(p)), 0, 1 - p, 1.3); }, linear);
    }).then(function () { v.remove(); });
  };

  /* --- гарнир --- */
  SP._garnish = function (key, sp) {
    var self = this, ing = N.ING[key], g = this.g, gar = ing.gar;
    if (!this.instant) self.S.tick();
    if (gar === "wheel") {
      var R = Math.min(17, g.r0 * 0.52), gx = 120 + g.r0 - R * 0.35, gy = g.rim - R * 0.42;
      var el = this.mk("g", null, this.$gfront);
      el.innerHTML = wheelSVG(key, ing.c, R);
      if (this.instant) { el.setAttribute("transform", "translate(" + f1(gx) + " " + f1(gy) + ") rotate(-14) scale(1 .96)"); return Promise.resolve(); }
      return this.tween(620 / sp, function (p) {
        var e = easeBack(p);
        el.setAttribute("transform", "translate(" + f1(gx + (1 - p) * 30) + " " + f1(lerp(gy - 96, gy, e)) + ") rotate(" + f1(lerp(-150, -14, easeOut(p))) + ") scale(1 .96)");
        el.setAttribute("opacity", Math.min(1, p * 3).toFixed(2));
      }, linear).then(function () { self.kick(0.5); self.S.drop(); });
    }
    if (gar === "olives") {
      var pl = this.mk("g", null, this.$side);
      pl.innerHTML = olivesSVG(ing.c);
      var ox = 196, oy = Math.min(272, g.floor - 2);
      if (this.instant) { pl.setAttribute("transform", "translate(" + ox + " " + oy + ")"); return Promise.resolve(); }
      return this.tween(560 / sp, function (p) {
        pl.setAttribute("transform", "translate(" + f1(lerp(280, ox, easeOutExpo(p))) + " " + oy + ")");
        pl.setAttribute("opacity", Math.min(1, p * 2).toFixed(2));
      }, linear);
    }
    if (gar === "leaf" && tallGlass(g)) {
      var spr = this.mk("g", null, this.$gback);
      spr.innerHTML = sprigSVG(ing.c);
      var sx = 120 - g.r0 * 0.35;
      var place = function (y, rot) { spr.setAttribute("transform", "translate(" + f1(sx) + " " + f1(y) + ") rotate(" + f1(rot) + ") scale(1.05)"); };
      if (this.instant) { this.sprig = { el: spr, x: sx }; place(this.surfaceY() + 2, 0); return Promise.resolve(); }
      var target = function () { return Math.min(g.bot - 30, self.surfaceY() + 2); };
      return this.tween(640 / sp, function (p) { place(lerp(g.rim - 90, target(), easeBack(p)), lerp(-30, 0, easeOut(p))); spr.setAttribute("opacity", Math.min(1, p * 3).toFixed(2)); }, linear)
        .then(function () { self.sprig = { el: spr, x: sx }; self.kick(0.6); });
    }
    var count = gar === "seeds" ? 14 : gar === "crumbs" ? 22 : 3;
    for (var k = 0; k < count; k++) {
      var e = this.mk("g", null, this.$fx);
      if (gar === "seeds") e.innerHTML = seedSVG();
      else if (gar === "crumbs") e.innerHTML = crumbSVG(k);
      else e.innerHTML = leafSVG(ing.c, 0, -9, 0, 0.95);
      var ys = this.topY(), rs = rAt(g, ys);
      var fx = 120 + (Math.random() * 2 - 1) * rs * 0.55;
      var f = {
        el: e, x: fx, y: g.rim - 70 - Math.random() * 40, vy: 0, fall: true, kind: gar, inside: false,
        rot: Math.random() * 360, ph: Math.random() * 6, dz: (Math.random() * 2 - 1),
        rest: gar === "seeds" ? g.bot - 3 - Math.random() * Math.min(22, (g.bot - g.top) * 0.3) : 0, delay: this.instant ? 0 : k * (gar === "crumbs" ? 22 : gar === "seeds" ? 45 : 90), born: performance.now()
      };
      if (this.instant) this._landFloater(f, true);
      this.floaters.push(f);
    }
    return this.wait(gar === "seeds" ? 900 / sp : 700 / sp);
  };
  SP._landFloater = function (f, now) {
    f.fall = false; f.inside = true;
    if (f.kind === "seeds") { this.$seeds.appendChild(f.el); f.y = now ? f.rest : f.y; f.sink = !now; }
    else { this.$float.appendChild(f.el); if (f.off == null) f.off = (f.kind === "crumbs" ? -0.3 : -1) + Math.random() * 0.6; }
  };

  /* --- неверный выбор --- */
  SP.reject = function () {
    var self = this;
    this.wv -= 0.9;
    this.kick(0.7);
    if (this.$outline) {
      this.$outline.setAttribute("stroke", "#EF5B3A");
      this.$outline.setAttribute("stroke-opacity", ".9");
      setTimeout(function () { if (!self.dead && self.$outline) { self.$outline.setAttribute("stroke", "#fff"); self.$outline.setAttribute("stroke-opacity", ".5"); } }, 420);
    }
  };

  /* --- финал: размешать и подать --- */
  SP.complete = function (ok, o) {
    var self = this;
    o = o || {};
    return this.queue.then(function () {
      if (self.dead) return;
      if (ok === false) return self._fail();
      var sp = (o.fast ? 1.6 : 1) * self.speed, g = self.g;
      var fin = drinkColor(self.item);
      self.final = fin;
      var latte = g === GL.latte;
      if (latte) {
        var bc = [[0, shade(fin, 0.7)], [0.2, shade(fin, 0.86)], [0.36, fin], [0.52, lighten(fin, 0.45)], [1, lighten(fin, 0.6)]];
        self.$bstops.forEach(function (st, i) { st.setAttribute("offset", bc[i][0]); st.setAttribute("stop-color", css(bc[i][1])); });
      }
      var albs = self.layers.filter(function (l) { return l.alb; });
      var cap = null, a0 = albs.map(function (l) { return l.cur; });
      var needCap = albs.length || g === GL.latte;
      if (needCap && !self.foamL.length) {
        var fsum = 0;
        albs.forEach(function (l) { fsum += l.share; });
        if (g === GL.latte) fsum = Math.max(fsum, 0.15);
        cap = { key: "__cap", col: FOAM, share: Math.max(0.07, fsum), cur: 0 };
        self.foamL.push(cap);
      }
      var m0 = self.mixM, tint0 = self.tint;
      if (self.instant) {
        self.mixM = 1; self.tint = 0; albs.forEach(function (l) { l.cur = 0; }); if (cap) cap.cur = cap.share; self.bloom = 1; self.done = true;
        if (latte) self.bandK = 1;
        self.dew(true);
        if (self.opt.zoom !== false) self.zoomIn(true);
        return;
      }
      var stir = !g.opaque && !self.item.tea && !latte;
      var spoon = stir ? self.vessel("barspoon", { c: "#C9CDD2" }, self.$spoon) : null;
      var spoon2 = stir ? self.vessel("barspoon", { c: "#C9CDD2" }, self.$spoon2) : null;
      var setSp = function (x, y, r, o) { spoon.set(x, y, r, o, 0.92); spoon2.set(x + (x - 120) * 0.14 + 1.6, y + 1, r * 1.15, o * 0.8, 0.98); };
      var ys0 = self.surfaceY();
      var tipY = clamp(ys0 + (g.bot - ys0) * 0.55, g.rim + 10, g.bot - 6);
      if (stir) self.S.mix();
      var swirlT = 0;
      if (stir) self.stirX = 120;
      return self.tween(stir ? 420 / sp : 10, function (p) {
        if (spoon) setSp(120, lerp(tipY - 130, tipY, easeOutExpo(p)), 0, Math.min(1, p * 2));
      }, linear).then(function () {
        return self.tween((stir ? 1700 : 900) / sp, function (p) {
          var env = Math.sin(Math.min(1, p * 3.2) * Math.PI / 2) * (1 - Math.max(0, p - 0.8) * 2.2), ang = p * Math.PI * 9;
          var rr = rAt(g, tipY) * 0.46, w = Math.sin(ang) * env;
          if (spoon) { self.stirX = 120 + w * rr; setSp(self.stirX, tipY + Math.cos(ang) * 2.4 * env, w * 5, 1); self.vortex = env; self.tv += Math.cos(ang) * 0.05; }
          self.mixM = lerp(m0, 1, smooth(p));
          if (latte) self.bandK = smooth(p);
          self.tint = tint0 * (1 - p);
          albs.forEach(function (l, i) { l.cur = a0[i] * (1 - smooth(p)); });
          if (cap) cap.cur = cap.share * smooth(clamp(p * 1.2 - 0.1, 0, 1));
          if (stir) { self.agit = 1.1; swirlT += 1; if (swirlT % 7 === 0) self.swirl(); }
        }, linear);
      }).then(function () {
        if (spoon) {
          var sx0 = self.stirX, vx0 = self.vortex;
          self.tween(460 / sp, function (p) { self.stirX = lerp(sx0, 120, smooth(p)); setSp(self.stirX, lerp(tipY, tipY - 150, easeIn(p)), 0, 1 - smooth(p)); }, linear).then(function () { spoon.remove(); spoon2.remove(); self.stirX = null; });
          self.tween(1300, function (p) { self.vortex = vx0 * (1 - smooth(p)); if (p >= 1) self.vortex = 0; }, linear);
          for (var dr = 0; dr < 3; dr++) self.splash(sx0, self.surfaceY(), css(self.final));
        }
        self.done = true;
        self.S.complete();
        self.glint();
        self.dew();
        if (self.opt.zoom !== false) self.zoomIn();
        return self.tween(900, function (p) { self.bloom = smooth(p); }, linear);
      });
    });
  };
  SP.swirl = function () {
    var g = this.g, ys = this.surfaceY(), cols = this.layers.filter(function (l) { return l.cur > 0; });
    if (!cols.length) return;
    var L = cols[Math.floor(Math.random() * cols.length)];
    this.blob(120 + (Math.random() * 2 - 1) * rAt(g, ys) * 0.4, ys + (g.bot - ys) * (0.2 + Math.random() * 0.5), L.col, true);
  };
  SP._fail = function () {
    var self = this;
    var all = this.layers.filter(function (l) { return l.cur > 0; });
    var base = mixC(all.map(function (l) { return { c: l.col, w: l.cur }; }));
    this.final = shade(lerpC(base, gray(base), 0.65), 0.6);
    var m0 = this.mixM;
    if (!this.instant) { self.S.wrong(); this.reject(); }
    return this.tween(900, function (p) { self.mixM = lerp(m0, 1, p); self.tint *= (1 - p * 0.4); }).then(function () { self.done = true; self.bloom = 0.25; });
  };
  /* камера: после подачи плавно приближаемся к бокалу */
  SP.zoomIn = function (now) {
    var g = this.g, self = this, top = g.rim - (this.hot ? 74 : 50), bot = g.floor + 16;
    var h = Math.max(206, bot - top), w = h * 240 / 324, y = bot - h, x = 120 - w / 2;
    var from = [0, -24, 240, 324], to = [x, y, w, h];
    if (this.zoomed) return;
    this.zoomed = true;
    var set = function (p) { self.svg.setAttribute("viewBox", from.map(function (v, i) { return f1(lerp(v, to[i], p)); }).join(" ")); };
    if (now || this.instant) return set(1);
    this.tween(1700, set, easeInOut);
  };
  /* конденсат на холодном бокале */
  SP.dew = function (now) {
    var g = this.g, self = this;
    if (g.opaque || this.hot || this.dewOn) return;
    this.dewOn = true;
    var ys = this.surfaceY(), h = "", seed = 7 + this.item.id.length * 13, n = 38;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < n; i++) {
      var y = ys + 3 + rnd() * Math.max(4, g.bot - ys - 5), u = rnd() * 2 - 1;
      u = Math.sign(u) * Math.pow(Math.abs(u), 0.7);
      var x = 120 + u * (rAt(g, y) + g.t) * 0.97, r = 0.5 + rnd() * rnd() * 1.9;
      h += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + r.toFixed(2) + '" fill="#fff" fill-opacity=".09" stroke="#fff" stroke-opacity=".34" stroke-width=".35"/>' +
        (r > 0.9 ? '<circle cx="' + f1(x - r * 0.3) + '" cy="' + f1(y - r * 0.32) + '" r="' + (r * 0.26).toFixed(2) + '" fill="#fff" fill-opacity=".8"/>' : "");
    }
    this.$dew.innerHTML = h;
    if (now || this.instant) { this.$dew.setAttribute("opacity", "1"); return; }
    this.tween(2600, function (p) { self.$dew.setAttribute("opacity", p.toFixed(2)); }, easeOut);
  };
  SP.glint = function () {
    var self = this, g = this.g;
    this.$glint.setAttribute("opacity", "1");
    this.tween(1000, function (p) {
      self.$glint.setAttribute("transform", "translate(" + f1(lerp(120 - g.r0 - 70, 120 + g.r0 + 40, p)) + " 0) skewX(-16)");
      if (p >= 1) self.$glint.setAttribute("opacity", "0");
    }, easeInOut);
  };

  /* --- облако цвета в напитке --- */
  var bid = 0;
  SP.blob = function (x, y, col, swirl, dk) {
    if (this.blobs.length > 12) return;
    var gid = this.id + "bl" + (++bid);
    var grad = this.mk("radialGradient", { id: gid }, this.svg.querySelector("defs"));
    this.mk("stop", { offset: "0", "stop-color": css(col), "stop-opacity": ".85" }, grad);
    this.mk("stop", { offset: ".55", "stop-color": css(col), "stop-opacity": ".4" }, grad);
    this.mk("stop", { offset: "1", "stop-color": css(col), "stop-opacity": "0" }, grad);
    var el = this.mk("ellipse", { cx: x, cy: y, rx: 4, ry: 3, fill: "url(#" + gid + ")" }, this.$blobs);
    var g = this.g, depth = (g.bot - y) * (swirl ? 0.25 : dk != null ? dk * (0.82 + Math.random() * 0.22) : 0.55 + Math.random() * 0.3);
    this.blobs.push({ el: el, grad: grad, x: x, y0: y, y1: y + depth, dx: (Math.random() * 2 - 1) * 14, r0: 4, r1: 14 + Math.random() * 14, life: swirl ? 1.2 : 1.7, max: swirl ? 1.2 : 1.7, ph: Math.random() * 6, swirl: swirl });
  };

  /* --- мгновенное состояние (смена языка, reduced motion) --- */
  SP.fill = function (keys, done) {
    var self = this, was = this.instant;
    this.instant = true;
    this.ice.forEach(function (c) { c.dy = 0; c.vy = 0; c.wait = 0; });
    keys.forEach(function (k) { self._pour(k, { silent: true }); });
    var p = done ? this.complete(done === "fail" ? false : true) : Promise.resolve();
    return p.then(function () { self.instant = was; });
  };

  /* --- кадр --- */
  SP.colorNow = function () {
    var liq = this.layers.filter(function (l) { return l.cur > 0.0005; });
    if (!liq.length) return null;
    return mixC(liq.map(function (l) { return { c: l.col, w: l.cur }; }));
  };
  SP.paintGradient = function (ys, ytop) {
    var g = this.g, stops = this.$stops, list = [], i;
    var avg = this.colorNow();
    var target = this.final || avg;
    var span = Math.max(1, g.bot - ytop);
    {
      var cum = 0, bounds = [], LS = this.lorder || this.layers;
      for (i = 0; i < LS.length; i++) {
        var L = LS[i];
        if (L.cur <= 0.0005) continue;
        var y0 = yAt(g, cum); cum += L.cur; var y1 = yAt(g, cum);
        var c = lerpC(L.col, target, this.mixM);
        bounds.push({ top: (y1 - ytop) / span, bot: (y0 - ytop) / span, c: c });
      }
      bounds.reverse();
      this._topC = bounds.length ? bounds[0].c : null;
      var soft = 0.06;
      for (i = 0; i < bounds.length; i++) {
        var B = bounds[i], cc = css(B.c);
        list.push([Math.max(0, B.top + (i ? soft : 0)), cc]);
        list.push([Math.min(1, B.bot - (i < bounds.length - 1 ? soft : 0)), cc]);
      }
      if (!list.length) list = [[0, "#fff"], [1, "#fff"]];
      var top = lighten(this.final && this.mixM > 0.98 ? this.final : bounds.length ? bounds[0].c : WHITE, 0.16);
      list.unshift([0, css(top)]);
    }
    var y1s = f1(ytop);
    if (y1s !== this._gy) { this._gy = y1s; this.$grad.setAttribute("y1", y1s); this.$grad.setAttribute("y2", f1(g.bot)); }
    var sig = "";
    for (i = 0; i < list.length; i++) sig += list[i][0].toFixed(3) + list[i][1];
    if (sig !== this._gs) {
      this._gs = sig;
      for (i = 0; i < stops.length; i++) {
        var s = list[Math.min(i, list.length - 1)];
        stops[i].setAttribute("offset", Math.max(0, Math.min(1, s[0])).toFixed(3));
        stops[i].setAttribute("stop-color", s[1]);
      }
    }
    return this.final && this.mixM > 0.98 ? this.final : (avg ? lerpC(avg, target, this.mixM) : null);
  };

  SP.loop = function (now) {
    if (this.dead) return;
    var idle = !this.tweens.length && !this.parts.length && !this.blobs.length && !this.stream && this.agit < 0.03 && Math.abs(this.tv) < 0.02 && Math.abs(this.wv) < 0.02;
    if (now - this.last < (idle ? (this.fizz ? 30 : 46) : 12)) { this.raf = requestAnimationFrame(this.loop); return; }
    var dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    var t = (now - this.t0) / 1000, i, g = this.g, K = g.K;

    if (this.tweens.length) {
      var keep = [], list = this.tweens;
      this.tweens = [];
      for (i = 0; i < list.length; i++) {
        var tw = list[i];
        var p = Math.min(1, (now - tw.s) / tw.d);
        tw.fn(tw.e(p));
        if (p >= 1) tw.res(); else keep.push(tw);
      }
      this.tweens = keep.concat(this.tweens);
    }
    if (this.off) { this.raf = requestAnimationFrame(this.loop); return; }

    /* плеск: пружина наклона поверхности, затухание ряби */
    var acc = -70 * (this.tilt - GTILT) - 5 * this.tv;
    this.tv += acc * dt; this.tilt += this.tv * dt;
    this.tilt = clamp(this.tilt, -1, 1);
    this.agit += (0 - this.agit) * Math.min(1, dt * 1.4);
    var wacc = -120 * this.wob - 9 * this.wv;
    this.wv += wacc * dt; this.wob += this.wv * dt;
    this.$glass.setAttribute("transform", Math.abs(this.wob) > 0.001 ? "rotate(" + (this.wob * 4).toFixed(2) + " 120 " + f1(g.floor) + ")" : "");

    var lf = this.liqF(), ff = this.foamF() + (this.fizzH || 0);
    var ys = yAt(g, lf), rs = rAt(g, ys);
    var tilt = this.tilt * rs * 0.13, rip = 0.18 + this.agit * 1.3, ph = t * 3.2;
    var col = null;
    if (lf > 0.002) {
      var ld = liquidD(g, ys, tilt, rip, ph);
      if (!g.opaque) {
        this.$body.setAttribute("d", ld); this.$edge.setAttribute("d", ld); this.$vert.setAttribute("d", ld); this.$tint.setAttribute("d", ld);
        this.$tr.setAttribute("d", streakD(g, ys));
        if (this.bandK > 0) {
          this.$band.setAttribute("d", ld); this.$band.setAttribute("opacity", this.bandK.toFixed(3));
          this.$bgrad.setAttribute("y1", f1(ys - rs * K)); this.$bgrad.setAttribute("y2", f1(g.bot));
        }
        if (this.stirX != null) { this.$spclip.setAttribute("height", f1(260 + ys + 0.5)); this.$spclip2.setAttribute("y", f1(ys)); }
      }
      col = this.paintGradient(ys, ys - rs * K);
      if (col && !g.opaque) {
        var cl = 0;
        for (i = 0; i < this.layers.length; i++) cl += this.layers[i].cur * (CLOUDY[N.ING[this.layers[i].key].kind] || 0);
        var bo = bodyOpacity(col, cl / lf).toFixed(2);
        if (bo !== this._bo) { this._bo = bo; this.$body.setAttribute("opacity", bo); this.$surf.setAttribute("fill-opacity", surfOpacity(+bo).toFixed(2)); }
      }
      var top = g.opaque ? { r: 176, g: 124, b: 78 } : lighten(this._topC ? lerpC(this._topC, col, 0.4) : col, 0.3);
      if (g.opaque) {
        var cof = this.layers.some(function (l) { return N.ING[l.key].kind === "coffee"; });
        top = cof ? (this.done ? { r: 176, g: 124, b: 78 } : shade(col, 0.9)) : lighten(col, 0.1);
      }
      this.$surf.setAttribute("d", surfD(g, ys, tilt, rip, ph));
      this.$surf.setAttribute("fill", css(top));
      this.$men.setAttribute("d", g.opaque ? "" : ell(120, ys, rs, rs * K, 14, 166, 14, "M", tilt, rip, ph));
      this.$tint.setAttribute("opacity", this.tint.toFixed(3));
      if (this.vortex > 0.01 && !g.opaque) {
        var vtx = this.vortex, vta = t * 520, vtr = rs * 0.62, vtc = 120 + (this.stirX != null ? (this.stirX - 120) * 0.25 : 0);
        this.$vortex.setAttribute("opacity", Math.min(1, vtx).toFixed(2));
        this.$vxc.setAttribute("cx", f1(vtc)); this.$vxc.setAttribute("cy", f1(ys + 0.6)); this.$vxc.setAttribute("rx", f1(rs * 0.2 * vtx)); this.$vxc.setAttribute("ry", f1(Math.max(0.5, rs * K * 0.2 * vtx)));
        this.$vxa.setAttribute("d", ell(vtc, ys, vtr, vtr * K, vta, vta + 150, 10, "M") + ell(vtc, ys, vtr, vtr * K, vta + 180, vta + 330, 10, "M"));
        this.$vxb.setAttribute("d", ell(vtc, ys, vtr * 0.55, vtr * 0.55 * K, vta * 1.3 + 60, vta * 1.3 + 200, 8, "M") + ell(vtc, ys, vtr * 1.32, vtr * 1.32 * K, vta * 0.8 + 20, vta * 0.8 + 110, 8, "M"));
      } else if (this._vx !== 0) { this.$vortex.setAttribute("opacity", "0"); }
      this._vx = this.vortex > 0.01 ? 1 : 0;
      if (!g.opaque) {
        var yu = Math.min(g.bot, ys + 3.4), ru = rAt(g, yu), hh = g.bot - ys;
        this.$under.setAttribute("d", hh > 6 ? ell(120, ys, rs, rs * K, 0, 180, 14, "M", tilt, rip, ph) + ell(120, yu, ru, ru * K, 180, 0, 14, "L", tilt) + "Z" : "");
        this.$glow.setAttribute("cx", f1(120 + rs * 0.26)); this.$glow.setAttribute("cy", f1(ys + hh * 0.62));
        this.$glow.setAttribute("rx", f1(Math.max(5, rs * 0.62))); this.$glow.setAttribute("ry", f1(Math.max(4, hh * 0.44)));
        this.$glow.setAttribute("opacity", Math.min(1, lf * 2.2).toFixed(2));
      }
      var fo = ff > 0.004;
      this.$spec.setAttribute("cx", f1(120 - rs * 0.3)); this.$spec.setAttribute("cy", f1(ys - rs * K * 0.28 - tilt * 0.3));
      this.$spec.setAttribute("rx", f1(rs * 0.46)); this.$spec.setAttribute("ry", f1(Math.max(0.6, rs * K * 0.36)));
      this.$spec.setAttribute("opacity", fo || g.opaque ? "0" : Math.min(0.9, lf * 3).toFixed(2));
      if (this.fizz && !fo && lf > 0.06) {
        this.$mousse.setAttribute("opacity", Math.min(0.9, (lf - 0.06) * 6).toFixed(2));
        this.$mousse.setAttribute("transform", "translate(120 " + f1(ys) + ") scale(" + (rs / 40).toFixed(3) + " " + (rs * K / 40).toFixed(3) + ")");
      } else this.$mousse.setAttribute("opacity", "0");
    } else {
      this.$body.setAttribute("d", ""); this.$edge.setAttribute("d", ""); this.$vert.setAttribute("d", ""); this.$tr.setAttribute("d", ""); this.$tint.setAttribute("d", "");
      this.$surf.setAttribute("d", ""); this.$men.setAttribute("d", ""); this.$under.setAttribute("d", "");
      this.$glow.setAttribute("opacity", "0"); this.$spec.setAttribute("opacity", "0"); this.$mousse.setAttribute("opacity", "0");
    }
    if (ff > 0.002) {
      var yf = yAt(g, lf + ff), fc = this.foamL.length ? this.foamL[this.foamL.length - 1].col : lighten(col || WHITE, 0.78);
      if (this.foamL.length > 1) fc = mixC(this.foamL.map(function (l) { return { c: l.col, w: l.cur }; }));
      this.$foam.setAttribute("d", foamD(g, yf, ys, tilt));
      this.$foam.setAttribute("fill", css(shade(fc, 0.9)));
      this.$ftop.setAttribute("d", surfD(g, yf, tilt * 0.6, 0.45 + this.agit * 0.4, 1 + t * 0.6));
      this.$ftop.setAttribute("fill", css(fc));
      var rff = rAt(g, yf);
      this.$fbub.setAttribute("opacity", Math.min(1, ff * 14).toFixed(2));
      this.$fbub.setAttribute("transform", "translate(120 " + f1(yf) + ") scale(" + (rff / 40).toFixed(3) + " " + (rff * K / 40).toFixed(3) + ")");
    } else { this.$foam.setAttribute("d", ""); this.$ftop.setAttribute("d", ""); this.$fbub.setAttribute("opacity", "0"); }
    var topY = ff > 0.002 ? yAt(g, lf + ff) : ys;

    /* каустика и линза дна */
    var cc = col || (this.final || null);
    if (cc) {
      var vc = css(vivid(cc, 1.3));
      this.$k0.setAttribute("stop-color", vc); this.$k1.setAttribute("stop-color", vc);
      this.$caustic.setAttribute("opacity", (Math.min(1, lf * 1.4) * (0.55 + this.bloom * 0.45)).toFixed(2));
      if (this.$lens) { this.$lens.setAttribute("fill", vc); this.$lens.setAttribute("opacity", (0.1 + Math.min(1, lf) * 0.32).toFixed(2)); }
    }

    /* лёд */
    for (i = 0; i < this.ice.length; i++) {
      var c = this.ice[i];
      var cy = lf > 0.01 ? iceY(c, ys) + Math.sin(t * 1.5 + c.ph) * 0.9 * Math.min(1, this.agit + 0.4) : c.rest;
      var cox = this.vortex > 0.01 ? Math.sin(t * 7.5 + c.ph * 2.3) * rs * 0.2 * this.vortex : 0;
      if (c.dy < 0 || c.vy) {
        if (c.wait > 0) c.wait -= dt;
        else {
          c.vy += 1500 * dt; c.dy += c.vy * dt;
          if (c.dy >= 0) {
            if (c.vy > 130) { c.vy = -c.vy * 0.26; c.dy = -0.01; if (lf > 0.02) { this.kick(0.12); this.ripple(c.x, ys); } }
            else { c.vy = 0; c.dy = 0; }
          }
        }
        cy += c.dy; cox += c.dy * 0.02 * (c.spin > 0 ? 1 : -1);
      }
      c.el.setAttribute("transform", "translate(" + f1(c.x + cox) + " " + f1(cy) + ") rotate(" + f1(c.rot + Math.sin(t * 0.9 + c.ph) * 2.5 + cox * 1.6 + (c.dy < 0 ? c.dy * c.spin * 0.012 : 0)) + ")");
      var sub = lf > 0.01 && cy > ys - c.s * 0.1;
      if (sub !== c.sub || (sub && col && (now % 6 < 1))) {
        c.sub = sub;
        c.b.setAttribute("fill", sub && col ? css(lighten(col, 0.55), 0.42) : "rgba(235,244,255,.16)");
        c.el.setAttribute("opacity", sub ? ".74" : "1");
      }
    }

    /* пузырьки */
    if (this.fizz && lf > 0.06) {
      this.bubAcc = (this.bubAcc || 0) + dt * 10;
      while (this.bubAcc > 1 && this.bubbles.length < 30) {
        this.bubAcc -= 1;
        var yb = g.bot - 3, rb = rAt(g, yb), wall = Math.random() < 0.55;
        var bx = wall ? 120 + (Math.random() < 0.5 ? -1 : 1) * (rb - 3) : 120 + (Math.random() * 2 - 1) * rb * 0.7;
        var be = this.mk("circle", { cx: bx, cy: yb, r: (0.6 + Math.random() * 1.2).toFixed(2), fill: "none", stroke: "#fff", "stroke-opacity": ".7", "stroke-width": ".5" }, this.$bub);
        this.bubbles.push({ el: be, x: bx, y: yb, v: 16 + Math.random() * 30, ph: Math.random() * 6, wall: wall });
      }
    }
    if (this.bubbles.length) {
      var kb = [];
      for (i = 0; i < this.bubbles.length; i++) {
        var b = this.bubbles[i];
        b.y -= b.v * dt;
        if (b.y < ys + 1.5) { b.el.remove(); continue; }
        var bxx = b.wall ? 120 + Math.sign(b.x - 120) * (rAt(g, b.y) - 3) : b.x + Math.sin(t * 3 + b.ph) * 0.7;
        b.el.setAttribute("cy", f1(b.y)); b.el.setAttribute("cx", f1(bxx));
        kb.push(b);
      }
      this.bubbles = kb;
    }

    /* облака цвета */
    if (this.blobs.length) {
      var kbl = [];
      for (i = 0; i < this.blobs.length; i++) {
        var bl = this.blobs[i];
        bl.life -= dt;
        if (bl.life <= 0) { bl.el.remove(); bl.grad.remove(); continue; }
        var k = 1 - bl.life / bl.max, e2 = easeOut(k);
        var bxp = bl.swirl ? bl.x + Math.sin(k * 5 + bl.ph) * rs * 0.3 : bl.x + bl.dx * e2;
        bl.el.setAttribute("cx", f1(bxp));
        bl.el.setAttribute("cy", f1(Math.min(g.bot - 2, lerp(bl.y0, bl.y1, e2))));
        bl.el.setAttribute("rx", f1(lerp(bl.r0, bl.r1, e2)));
        bl.el.setAttribute("ry", f1(lerp(bl.r0 * 0.8, bl.r1 * 0.6, e2)));
        bl.el.setAttribute("opacity", (Math.sin(Math.min(1, k * 2.2) * Math.PI / 2) * (1 - k)).toFixed(2));
        kbl.push(bl);
      }
      this.blobs = kbl;
    }

    /* гарнир */
    for (i = 0; i < this.floaters.length; i++) {
      var f = this.floaters[i];
      if (f.fall) {
        if (now - f.born < f.delay) { f.el.setAttribute("transform", "translate(-99 -99)"); continue; }
        f.vy += 820 * dt; f.y += f.vy * dt;
        var land = f.kind === "seeds" ? topY : topY - (f.kind === "crumbs" ? 0.5 : 1);
        if (lf + ff <= 0.01) land = g.bot - 3;
        if (f.y >= land) {
          f.y = land;
          this.ripple(f.x, land);
          if (f.kind === "seeds") { f.vy = 26; }
          this._landFloater(f);
          if (f.kind !== "seeds") f.off = (f.kind === "crumbs" ? -0.3 : -1) + Math.random() * 0.6;
        }
      } else if (f.kind === "seeds") {
        if (f.sink && f.y < f.rest) { f.y = Math.min(f.rest, f.y + f.vy * dt); f.vy = Math.max(10, f.vy * 0.985); }
        f.x += Math.sin(t * 2 + f.ph) * 0.02;
      } else {
        var rr = rAt(g, topY) * 0.75;
        f.x = clamp(f.x, 120 - rr, 120 + rr);
        f.y = topY + f.off + Math.sin(t * 1.4 + f.ph) * 0.6 + f.dz * rr * K * 0.8;
      }
      var rot = f.rot + (f.kind === "leaf" ? Math.sin(t + f.ph) * 5 : 0);
      f.el.setAttribute("transform", "translate(" + f1(f.x) + " " + f1(f.y) + ") rotate(" + f1(rot) + ")" + (f.kind === "leaf" && f.inside ? " scale(1 .55)" : ""));
    }
    if (this.sprig) this.sprig.el.setAttribute("transform", "translate(" + f1(this.sprig.x) + " " + f1(Math.min(g.bot - 30, ys + 2)) + ") rotate(" + f1(Math.sin(t * 0.8) * 1.5) + ") scale(1.05)");

    /* струя: баллистическая дуга от горлышка, сужение, пульсация, подводная струя */
    var st = this.stream;
    if (st) {
      var yi = lf > 0.004 ? ys : g.bot - 1;
      var h0 = st.tail, h1 = st.head, n = 18, L2 = "", R2 = "", HL = "", SH = "", H = yi - st.y, dxs = st.x - st.lx;
      if (h1 > h0) {
        var xx = 0, yy = 0, w = 0;
        for (var j = 0; j <= n; j++) {
          var u = h0 + (h1 - h0) * j / n;
          yy = st.y + H * (0.16 * u + 0.84 * u * u);
          xx = st.x - dxs * u + (st.visc ? Math.sin(t * 8 + u * 11) * 1.3 * u * u : Math.sin(t * 22 + u * 9) * 0.4 * u);
          w = st.w * (0.46 + 0.54 / (1 + 2.4 * u)) * (1 + st.glug * Math.sin(t * 44 - u * 8));
          if (h1 < 0.995 && j >= n - 2) w *= j === n ? 1.25 : 1.6;
          if (h0 > 0.005 && j <= 1) w *= j === 0 ? 0.35 : 0.8;
          L2 += (j ? "L" : "M") + f1(xx - w / 2) + "," + f1(yy);
          R2 = "L" + f1(xx + w / 2) + "," + f1(yy) + R2;
          HL += (j ? "L" : "M") + f1(xx - w * 0.2) + "," + f1(yy);
          SH += (j ? "L" : "M") + f1(xx + w * 0.42) + "," + f1(yy);
        }
        st.el.setAttribute("d", L2 + "Q" + f1(xx) + "," + f1(yy + w * 0.9) + " " + f1(xx + w / 2) + "," + f1(yy) + R2 + "Z");
        st.hl.setAttribute("d", HL); st.sh.setAttribute("d", SH);
      } else { st.el.setAttribute("d", ""); st.hl.setAttribute("d", ""); st.sh.setAttribute("d", ""); }
      var pouring = st.head > 0.99 && st.tail < 0.01;
      if (pouring) {
        if (!st.hit) { st.hit = true; this.kick(0.5); for (var bi = 0; bi < 5; bi++) this.splash(st.lx, yi, st.c, 1.35); this.ripple(st.lx, yi); this.ripple(st.lx, yi, 0.6); }
        this.tv += (Math.random() - 0.5) * 6 * dt * 10;
        this.agit = Math.max(this.agit, 0.7);
        if (Math.random() < dt * (st.visc ? 5 : 16)) this.splash(st.lx, yi, st.c);
        st.blobT += dt;
        if (lf > 0.05 && st.blobT > 0.16) { st.blobT = 0; this.blob(st.lx + (Math.random() * 6 - 3), yi + 3, hex2rgb(st.c), false, st.den >= 4 ? 0.92 : st.den <= 1 ? 0.22 : 0.6); }
        if (Math.random() < dt * 5) this.ripple(st.lx, yi);
        var D = Math.min((g.bot - ys) * 0.78, 16 + lf * 46);
        if (lf > 0.03 && D > 4 && !g.opaque) {
          var JL = "", JR = "";
          for (var jj = 0; jj <= 8; jj++) {
            var v2 = jj / 8, jx = st.lx + Math.sin(t * 7 + v2 * 5) * 2.6 * v2 - 2 * v2, jw = st.w * 0.5 + v2 * st.w * 1.9, jy = ys + D * v2;
            JL += (jj ? "L" : "M") + f1(jx - jw) + "," + f1(jy);
            JR = "L" + f1(jx + jw) + "," + f1(jy) + JR;
          }
          this.$jet.setAttribute("d", JL + JR + "Z");
          var jg = this.$j0.parentNode; jg.setAttribute("y1", f1(ys)); jg.setAttribute("y2", f1(ys + D));
          st.airT += dt * (st.visc ? 7 : 24);
          while (st.airT > 1 && this.bubbles.length < 46) {
            st.airT -= 1;
            var ax = st.lx + (Math.random() * 2 - 1) * (3 + D * 0.16), ay = ys + 3 + Math.random() * D * 0.85;
            var ae = this.mk("circle", { cx: ax, cy: ay, r: (0.5 + Math.random() * 1.3).toFixed(2), fill: "#fff", "fill-opacity": ".4", stroke: "#fff", "stroke-opacity": ".75", "stroke-width": ".4" }, this.$bub);
            this.bubbles.push({ el: ae, x: ax, y: ay, v: 34 + Math.random() * 52, ph: Math.random() * 6, wall: false });
          }
        } else this.$jet.setAttribute("d", "");
      } else this.$jet.setAttribute("d", "");
    }

    /* частицы */
    if (this.parts.length) {
      var kp = [];
      for (i = 0; i < this.parts.length; i++) {
        var q = this.parts[i];
        if (q.delay) { q.delay -= dt; if (q.delay > 0) { q.el.setAttribute("opacity", "0"); kp.push(q); continue; } q.delay = 0; q.el.setAttribute("opacity", "1"); }
        q.life -= dt;
        q.max = q.max || q.life;
        if (q.kind === "drop" || q.kind === "lump") {
          q.max = q.max || 1;
          q.vy += q.g * dt; q.y += q.vy * dt; q.x += (q.vx || 0) * dt;
          var surf = lf + ff > 0.004 ? topY : g.bot - 2;
          if (q.y >= surf - 1 || q.life <= 0) {
            this.ripple(q.x, surf);
            if (!q.quiet && (q.kind === "drop" || !this.lumpSnd || now - this.lumpSnd > 160)) { this.S.drop(); this.lumpSnd = now; }
            if (q.dye) this.tint = Math.min(0.55, this.tint + 0.2);
            if (q.kind === "drop" && !q.quiet && lf > 0.02) this.blob(q.x, surf + 3, hex2rgb(q.col));
            if (q.kind === "lump" && !q.foam && lf > 0.02) this.blob(q.x, surf + 4, hex2rgb(q.col));
            this.kick(q.kind === "lump" ? 0.35 : q.quiet ? 0.06 : 0.2);
            q.el.remove(); continue;
          }
          q.el.setAttribute("transform", "translate(" + f1(q.x) + " " + f1(q.y) + ")");
          if (q.kind === "drop") { q.el.setAttribute("cx", "0"); q.el.setAttribute("cy", "0"); }
        } else if (q.kind === "splash") {
          q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
          if (q.life <= 0) { q.el.remove(); continue; }
          q.el.setAttribute("cx", f1(q.x)); q.el.setAttribute("cy", f1(q.y));
          q.el.setAttribute("opacity", Math.max(0, q.life / q.max).toFixed(2));
        } else if (q.kind === "ripple") {
          if (q.life <= 0) { q.el.remove(); continue; }
          var kk = 1 - q.life / q.max, rr2 = 2 + easeOut(kk) * q.R;
          q.el.setAttribute("rx", f1(rr2)); q.el.setAttribute("ry", f1(rr2 * K));
          q.el.setAttribute("cy", f1(topY));
          q.el.setAttribute("opacity", ((1 - kk) * 0.7).toFixed(2));
        }
        kp.push(q);
      }
      this.parts = kp;
    }

    if (this.hot && lf > 0.3 && !this.steamOn) { this.steamOn = true; this.$steam.innerHTML = steamSVG(g, this.id); }

    this.raf = requestAnimationFrame(this.loop);
  };

  SP.splash = function (x, y, c, k) {
    k = k || 1;
    for (var i = 0; i < 2; i++) {
      var el = this.mk("circle", { cx: f1(x), cy: f1(y - 1), r: (0.7 + Math.random() * 1.1).toFixed(2), fill: c, stroke: "#fff", "stroke-opacity": ".45", "stroke-width": ".35" }, this.$fx);
      this.parts.push({ el: el, x: x + (Math.random() * 6 - 3), y: y - 1, vx: (Math.random() * 2 - 1) * 46 * k, vy: (-50 - Math.random() * 60) * k, g: 620, life: 0.45 * k, kind: "splash" });
    }
  };
  SP.ripple = function (x, y, kR) {
    if (this.parts.length > 40) return;
    var el = this.mk("ellipse", { cx: x, cy: y, rx: 1, ry: 0.3, fill: "none", stroke: "#fff", "stroke-width": ".7" }, this.$liq);
    var rs = rAt(this.g, y);
    this.parts.push({ el: el, x: x, y: y, life: 0.8 * (kR ? 1.3 : 1), kind: "ripple", R: Math.min(22, rs * 0.6) * (kR || 1) });
  };

  SP.destroy = function () {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    document.removeEventListener("visibilitychange", this.visHandler);
    this.host.removeEventListener("pointerdown", this.ptrDown); this.host.removeEventListener("pointermove", this.ptrMove);
    this.host.removeEventListener("pointerleave", this.ptrEnd); this.host.removeEventListener("pointercancel", this.ptrEnd);
    if (this.io) this.io.disconnect();
    this.tweens.forEach(function (tw) { tw.res(); });
    this.tweens = [];
    if (this.svg) this.svg.remove();
  };

  /* псевдо-ингредиенты для сортов чая: чтобы «налить» чай из чайника */
  N.TEAS.forEach(function (t) {
    N.ING["tea_" + t.id] = { ru: t.ru, uz: t.uz, c: t.color, kind: "tea", g: ["__tea"] };
  });

  N.Glass = { GL: GL, mini: mini, Stage: Stage, drinkColor: drinkColor, hex2rgb: hex2rgb, css: css, REDUCE: REDUCE };
  N.Sound = Snd;
})();
