/* =========================================================================
   NIKA · Бар-академия — движок квиза
   · генерация 17 типов вопросов из техкарты
   · «умные» ловушки: похожие ингредиенты из того же раздела, без нечестных
     пар (лимон фреш vs сок лимона и т.п. никогда не ставятся друг против друга)
   · равномерное распределение позиции правильного ответа (мешок позиций)
   · адаптивное повторение (коробки Лейтнера) + список ошибок
   ========================================================================= */
(function () {
  "use strict";
  var N = window.NIKA;
  var ING = N.ING;

  /* ---------------- утилиты ---------------- */
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /* entries: [[value, weight], ...] — выборка без возвращения */
  function wsample(entries, k) {
    var pool = entries.filter(function (e) { return e[1] > 0; }).slice();
    var out = [];
    while (out.length < k && pool.length) {
      var tot = 0;
      pool.forEach(function (e) { tot += e[1]; });
      var r = Math.random() * tot, i = 0;
      for (; i < pool.length; i++) { r -= pool[i][1]; if (r <= 0) break; }
      if (i >= pool.length) i = pool.length - 1;
      out.push(pool[i][0]);
      pool.splice(i, 1);
    }
    return out;
  }
  function wpick(obj) {
    var e = Object.keys(obj).map(function (k) { return [k, obj[k]]; });
    return wsample(e, 1)[0];
  }
  var uidN = 0;
  function uid() { return "q" + (++uidN) + "_" + Date.now().toString(36); }

  /* ---------------- хранилище ---------------- */
  var KEY = "nika-bar-academy-v1";
  function def() { return { lang: "ru", sound: true, name: "", items: {}, errors: {}, best: {}, sessions: 0 }; }
  var Store = {
    d: def(),
    load: function () {
      try {
        var raw = localStorage.getItem(KEY);
        this.d = raw ? Object.assign(def(), JSON.parse(raw)) : def();
      } catch (e) { this.d = def(); }
      return this.d;
    },
    save: function () { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { /* приватный режим */ } },
    get: function (k) { return this.d[k]; },
    set: function (k, v) { this.d[k] = v; this.save(); },
    item: function (id) { return this.d.items[id] || (this.d.items[id] = { b: 0, c: 0, w: 0, t: 0 }); },
    reset: function () {
      var keep = { lang: this.d.lang, sound: this.d.sound, name: this.d.name };
      this.d = Object.assign(def(), keep);
      this.save();
    }
  };
  Store.load();
  N.Store = Store;

  /* ---------------- индексы ---------------- */
  var SEC_KEYS = {};
  var FREQ = {};
  N.DRINKS.forEach(function (d) {
    SEC_KEYS[d.s] = SEC_KEYS[d.s] || {};
    d.keys.forEach(function (k) { SEC_KEYS[d.s][k] = 1; FREQ[k] = (FREQ[k] || 0) + 1; });
  });
  var EXTRA_KEYS = Object.keys(ING).filter(function (k) { return ING[k].x; });

  function conflicts(key, gset) { return ING[key].g.some(function (g) { return gset[g]; }); }
  function addGroups(gset, key) { ING[key].g.forEach(function (g) { gset[g] = 1; }); }

  function numericIngs(it) {
    return (it.ing || []).filter(function (x) { return typeof x.n === "number" && !x.u; });
  }
  function uniqueMlIngs(it) {
    var list = numericIngs(it);
    return list.filter(function (x) { return list.filter(function (y) { return y.n === x.n; }).length === 1; });
  }
  function uniqueMax(it) {
    var list = numericIngs(it);
    if (list.length < 3) return null;
    var mx = Math.max.apply(null, list.map(function (x) { return x.n; }));
    var top = list.filter(function (x) { return x.n === mx; });
    return top.length === 1 ? top[0] : null;
  }

  /* ключи, по которым честно спрашивать «в каких напитках раздела есть X» */
  var WHERE = {};
  N.SECTIONS.forEach(function (sec) {
    if (sec.kind === "tea") return;
    var items = sec.items, res = [];
    Object.keys(SEC_KEYS[sec.id] || {}).forEach(function (k) {
      var has = items.filter(function (d) { return d.keys.indexOf(k) >= 0; });
      if (!has.length || has.length === items.length) return;
      var bad = items.some(function (d) {
        return d.keys.some(function (k2) {
          return k2 !== k && ING[k2].g.some(function (g) { return ING[k].g.indexOf(g) >= 0; });
        });
      });
      if (!bad) res.push(k);
    });
    WHERE[sec.id] = res;
  });

  /* ---------------- мешок позиций: правильный ответ равномерно по местам ---------------- */
  var BAGS = {};
  var lastPos = {};
  function nextPos(n) {
    if (!BAGS[n] || !BAGS[n].length) {
      var b = [];
      for (var r = 0; r < 2; r++) for (var i = 0; i < n; i++) b.push(i);
      shuffle(b);
      if (b[b.length - 1] === lastPos[n] && b.length > 1) { var t = b[0]; b[0] = b[b.length - 1]; b[b.length - 1] = t; }
      BAGS[n] = b;
    }
    var p = BAGS[n].pop();
    lastPos[n] = p;
    return p;
  }
  var TRUTH = [];
  function nextTruth() {
    if (!TRUTH.length) TRUTH = shuffle([true, false, true, false, true, false]);
    return TRUTH.pop();
  }
  function placeCorrect(correct, others) {
    var opts = shuffle(others.slice());
    var p = nextPos(opts.length + 1);
    opts.splice(p, 0, correct);
    return { opts: mkOpts(opts), ci: "o" + p };
  }
  function mkOpts(list) {
    return list.map(function (o, i) { return Object.assign({ id: "o" + i }, o); });
  }

  /* ---------------- ловушки-ингредиенты ---------------- */
  function ingDistractors(item, count, opt) {
    opt = opt || {};
    var excl = Object.assign({}, item.groups, opt.excl || {});
    var dom = N.SEC[item.s].dom;
    var scores = {};
    function add(k, w) {
      if (conflicts(k, excl)) return;
      scores[k] = Math.max(scores[k] || 0, w);
    }
    N.SECTIONS.forEach(function (sec) {
      var ks = SEC_KEYS[sec.id];
      if (!ks) return;
      Object.keys(ks).forEach(function (k) {
        var kind = ING[k].kind, w;
        if (sec.id === item.s) w = 3;
        else if (sec.dom === dom) w = dom === "bar" ? 1.3 : 0.6;
        else w = ["syrup", "juice", "puree", "conc", "jam"].indexOf(kind) >= 0 ? 0.7 : 0.12;
        add(k, w);
      });
    });
    EXTRA_KEYS.forEach(function (k) {
      var d = ING[k].d;
      if (d === "all" || d === dom) add(k, 1.4);
    });
    if (opt.like) Object.keys(scores).forEach(function (k) {
      if (opt.like.indexOf(ING[k].kind) >= 0) scores[k] += 1.6;
    });
    var entries = Object.keys(scores).map(function (k) { return [k, scores[k] * (0.55 + Math.random() * 0.9)]; });
    var out = [], used = {};
    while (out.length < count && entries.length) {
      var k = wsample(entries, 1)[0];
      entries = entries.filter(function (e) { return e[0] !== k; });
      if (conflicts(k, used)) continue;
      out.push(k);
      addGroups(used, k);
    }
    return out;
  }

  function overlap(a, b) {
    var n = 0;
    Object.keys(a.groups).forEach(function (g) { if (b.groups[g]) n++; });
    return n;
  }

  function pickKey(item) {
    var e = item.keys.map(function (k) { return [k, 1 / (FREQ[k] || 1)]; });
    return wsample(e, 1)[0];
  }

  /* ---------------- генераторы вопросов ---------------- */
  function Q(type, item, mode, opts, correct, data) {
    return {
      id: uid(), type: type, item: item ? item.id : null, sec: item ? item.s : null,
      mode: mode, options: opts, correct: correct, data: data || {}, ui: { sel: [], answered: false }
    };
  }

  var GEN = {};
  /* знакомство с новой позицией: карточка без оценки, за ней сразу проверка */
  GEN.intro = function (item) { return Q("intro", item, "intro", [], []); };

  GEN.pickDrink = function (item) {
    var sec = N.SEC[item.s];
    var c = sec.items.filter(function (x) { return x !== item; })
      .map(function (x) { return [x, 1 + overlap(item, x)]; });
    var ds = wsample(c, 3);
    if (ds.length < 3) {
      var more = N.DRINKS.filter(function (x) { return x.s !== item.s && N.SEC[x.s].dom === sec.dom; })
        .map(function (x) { return [x, 0.5 + overlap(item, x)]; });
      ds = ds.concat(wsample(more, 3 - ds.length));
    }
    var p = placeCorrect({ k: "drink", v: item.id }, ds.map(function (d) { return { k: "drink", v: d.id }; }));
    return Q("pickDrink", item, "single", p.opts, [p.ci]);
  };

  GEN.hasIngredient = function (item) {
    var key = pickKey(item);
    var ds = ingDistractors(item, 3, { like: [ING[key].kind] });
    var p = placeCorrect({ k: "ing", v: key }, ds.map(function (k) { return { k: "ing", v: k }; }));
    return Q("hasIngredient", item, "single", p.opts, [p.ci], { key: key });
  };

  GEN.notIngredient = function (item) {
    if (item.keys.length < 3) return null;
    var ins = wsample(item.keys.map(function (k) { return [k, 1]; }), 3);
    var odd = ingDistractors(item, 1)[0];
    if (!odd) return null;
    var p = placeCorrect({ k: "ing", v: odd }, ins.map(function (k) { return { k: "ing", v: k }; }));
    return Q("notIngredient", item, "single", p.opts, [p.ci], { key: odd });
  };

  GEN.multi = function (item) {
    var n = item.keys.length;
    var d = clamp(Math.ceil(n * 0.6), 3, 5);
    if (n + d > 12) d = 12 - n;
    var ds = ingDistractors(item, d);
    var list = shuffle(item.keys.map(function (k) { return { k: "ing", v: k, ok: 1 }; })
      .concat(ds.map(function (k) { return { k: "ing", v: k }; })));
    var opts = mkOpts(list);
    var correct = opts.filter(function (o) { return o.ok; }).map(function (o) { return o.id; });
    opts.forEach(function (o) { delete o.ok; });
    return Q("multi", item, "multi", opts, correct);
  };

  GEN.where = function (item) {
    var keys = WHERE[item.s] || [];
    var mine = keys.filter(function (k) { return item.keys.indexOf(k) >= 0; });
    if (!mine.length) return null;
    var sec = N.SEC[item.s];
    var key = wsample(mine.map(function (k) {
      var c = sec.items.filter(function (d) { return d.keys.indexOf(k) >= 0; }).length;
      return [k, c >= 2 ? 3 : 1];
    }), 1)[0];
    var list = shuffle(sec.items.slice()).map(function (d) { return { k: "drink", v: d.id, ok: d.keys.indexOf(key) >= 0 ? 1 : 0 }; });
    var opts = mkOpts(list);
    var correct = opts.filter(function (o) { return o.ok; }).map(function (o) { return o.id; });
    opts.forEach(function (o) { delete o.ok; });
    return Q("where", item, "multi", opts, correct, { key: key });
  };

  GEN.tf = function (item) {
    var truth = nextTruth();
    var key = truth ? pickKey(item) : ingDistractors(item, 1)[0];
    if (!key) { truth = true; key = pickKey(item); }
    var opts = mkOpts([{ k: "yes" }, { k: "no" }]);
    return Q("tf", item, "single", opts, [truth ? "o0" : "o1"], { key: key, truth: truth });
  };

  GEN.build = function (item) {
    var n = item.keys.length;
    var d = clamp(Math.round(n * 0.7) + 2, 4, 6);
    if (n + d > 14) d = 14 - n;
    var ds = ingDistractors(item, d);
    var list = shuffle(item.keys.map(function (k) { return { k: "ing", v: k, ok: 1 }; })
      .concat(ds.map(function (k) { return { k: "ing", v: k }; })));
    var opts = mkOpts(list);
    var correct = opts.filter(function (o) { return o.ok; }).map(function (o) { return o.id; });
    opts.forEach(function (o) { delete o.ok; });
    var q = Q("build", item, "build", opts, correct);
    q.ui.poured = []; q.ui.wrong = []; q.ui.mistakes = 0; q.ui.hints = 0;
    return q;
  };

  /* --- граммовки --- */
  var COMMON_ML = [5, 7, 10, 12, 13, 15, 20, 22.5, 25, 30, 35, 36, 37.5, 40, 45, 48, 50, 100, 150];
  function numOptions(v, cand, unit) {
    var uniq = {};
    cand.forEach(function (c) { c = Math.round(c * 2) / 2; if (c > 0 && c !== v) uniq[c] = 1; });
    var e = Object.keys(uniq).map(function (c) {
      c = parseFloat(c);
      return [c, 1 / (1 + Math.abs(c - v) / (v > 60 ? 20 : 6))];
    });
    var ds = wsample(e, 3);
    var all = ds.concat([v]).sort(function (a, b) { return a - b; });
    var opts = mkOpts(all.map(function (x) { return { k: "num", v: x, u: unit }; }));
    var ci = opts.filter(function (o) { return o.v === v; })[0].id;
    return { opts: opts, ci: ci };
  }

  GEN.mlOf = function (item) {
    var list = numericIngs(item);
    if (!list.length) return null;
    var x = list[Math.floor(Math.random() * list.length)];
    var v = x.n;
    var cand = list.map(function (y) { return y.n; });
    if (v >= 60) cand = cand.concat([v - 50, v + 50, v - 20, v + 20, v - 10, v + 10]);
    else if (v < 5) cand = cand.concat([2, 2.5, 3, 4, 5, 6.5, 7, 10].filter(function (c) { return c !== v; }));
    else cand = cand.concat([v - 5, v + 5, v - 10, v + 10])
      .concat(COMMON_ML.filter(function (c) { return Math.abs(c - v) <= 15 && c < 60; }));
    var p = numOptions(v, cand, "ml");
    return Q("mlOf", item, "single", p.opts, [p.ci], { key: x.k, value: v });
  };

  GEN.yieldOf = function (item) {
    if (!item.y) return null;
    var ys = N.DRINKS.filter(function (d) { return d.y; }).map(function (d) { return d.y; });
    var v = item.y;
    var p = numOptions(v, ys.concat([v - 10, v + 10, v - 20, v + 20]), "ml");
    return Q("yieldOf", item, "single", p.opts, [p.ci], { value: v });
  };

  GEN.mostOf = function (item) {
    var mx = uniqueMax(item);
    if (!mx) return null;
    var others = numericIngs(item).filter(function (x) { return x !== mx; });
    var ds = wsample(others.map(function (x) { return [x.k, 1]; }), 3);
    var p = placeCorrect({ k: "ing", v: mx.k }, ds.map(function (k) { return { k: "ing", v: k }; }));
    return Q("mostOf", item, "single", p.opts, [p.ci], { key: mx.k, value: mx.n });
  };

  GEN.whichMl = function (item) {
    var list = uniqueMlIngs(item);
    if (!list.length) return null;
    var x = list[Math.floor(Math.random() * list.length)];
    var others = item.keys.filter(function (k) { return k !== x.k; });
    var ds = wsample(others.map(function (k) { return [k, 1]; }), 3);
    if (ds.length < 3) ds = ds.concat(ingDistractors(item, 3 - ds.length));
    var p = placeCorrect({ k: "ing", v: x.k }, ds.map(function (k) { return { k: "ing", v: k }; }));
    return Q("whichMl", item, "single", p.opts, [p.ci], { key: x.k, value: x.n });
  };

  /* --- чайная карта --- */
  function otherTeas(t, n) {
    return wsample(N.TEAS.filter(function (x) { return x !== t; }).map(function (x) { return [x, 1]; }), n);
  }
  GEN.teaByDesc = function (t) {
    var p = placeCorrect({ k: "tea", v: t.id }, otherTeas(t, 3).map(function (x) { return { k: "tea", v: x.id }; }));
    return Q("teaByDesc", t, "single", p.opts, [p.ci]);
  };
  GEN.teaType = function (t) {
    var p = placeCorrect({ k: "text", v: t.type }, otherTeas(t, 3).map(function (x) { return { k: "text", v: x.type }; }));
    return Q("teaType", t, "single", p.opts, [p.ci]);
  };
  GEN.teaGrams = function (t) {
    var opts = mkOpts([5, 7, 10, 15].map(function (g) { return { k: "num", v: g, u: "g" }; }));
    var ci = opts.filter(function (o) { return o.v === t.gr; })[0].id;
    return Q("teaGrams", t, "single", opts, [ci]);
  };
  GEN.teaNotes = function (t) {
    var p = placeCorrect({ k: "text", v: t.notes }, otherTeas(t, 3).map(function (x) { return { k: "text", v: x.notes }; }));
    return Q("teaNotes", t, "single", p.opts, [p.ci]);
  };
  GEN.teaDecaf = function (t) {
    var list = shuffle(N.TEAS.slice()).map(function (x) { return { k: "tea", v: x.id, ok: x.decaf ? 1 : 0 }; });
    var opts = mkOpts(list);
    var correct = opts.filter(function (o) { return o.ok; }).map(function (o) { return o.id; });
    opts.forEach(function (o) { delete o.ok; });
    return Q("teaDecaf", t, "multi", opts, correct);
  };
  GEN.teaHerbal = function (t) {
    var xs = shuffle(N.HERBAL_X.slice()).slice(0, 4);
    var list = shuffle(N.HERBAL.map(function (h) { return { k: "text", v: h, ok: 1 }; })
      .concat(xs.map(function (h) { return { k: "text", v: h }; })));
    var opts = mkOpts(list);
    var correct = opts.filter(function (o) { return o.ok; }).map(function (o) { return o.id; });
    opts.forEach(function (o) { delete o.ok; });
    return Q("teaHerbal", N.BY_ID.herbal, "multi", opts, correct);
  };

  /* ---------------- выбор типа ---------------- */
  var ELIG = {
    intro: function () { return true; },
    pickDrink: function (it) { return !it.tea; },
    hasIngredient: function (it) { return !it.tea; },
    notIngredient: function (it) { return !it.tea && it.keys.length >= 3; },
    multi: function (it) { return !it.tea && it.keys.length >= 2; },
    where: function (it) { return !it.tea && (WHERE[it.s] || []).some(function (k) { return it.keys.indexOf(k) >= 0; }); },
    tf: function (it) { return !it.tea; },
    build: function (it) { return !it.tea && it.keys.length >= 2; },
    mlOf: function (it) { return !it.tea && !!it.y && numericIngs(it).length > 0; },
    yieldOf: function (it) { return !it.tea && !!it.y; },
    mostOf: function (it) { return !it.tea && !!uniqueMax(it); },
    whichMl: function (it) { return !it.tea && !!it.y && uniqueMlIngs(it).length > 0; },
    teaByDesc: function (it) { return !!it.tea; },
    teaType: function (it) { return !!it.tea; },
    teaGrams: function (it) { return !!it.tea; },
    teaNotes: function (it) { return !!it.tea; },
    teaDecaf: function (it) { return !!it.tea; },
    teaHerbal: function (it) { return it.id === "herbal"; }
  };

  var TYPE_W = [
    { pickDrink: 3, hasIngredient: 3, tf: 2, build: 4 },
    { hasIngredient: 2, notIngredient: 2, pickDrink: 1, build: 3, multi: 2, tf: 1 },
    { build: 4, multi: 3, notIngredient: 2, where: 1.5, pickDrink: 0.5 },
    { build: 4, multi: 3, where: 1.5, notIngredient: 1, hasIngredient: 0.5 }
  ];

  function chooseType(item, mode, s) {
    var box = (Store.d.items[item.id] || { b: 0 }).b;
    var W;
    if (mode === "expert") W = { mlOf: 5, yieldOf: 2, mostOf: 1.5, whichMl: 1.5 };
    else if (item.tea) W = box < 1
      ? { teaByDesc: 3, teaType: 2, teaGrams: 2, teaNotes: 2, teaDecaf: 0.5, teaHerbal: 1.5 }
      : { teaByDesc: 2, teaType: 2, teaGrams: 2.5, teaNotes: 2.5, teaDecaf: 1, teaHerbal: 2 };
    else if (mode === "exam" || mode === "final") W = { build: 5, multi: 3, notIngredient: 1.5, pickDrink: 1.5, where: 1 };
    else W = TYPE_W[Math.min(3, box)];
    var E = {};
    Object.keys(W).forEach(function (t) {
      if (!ELIG[t](item)) return;
      var w = W[t];
      if (s && s.lastType === t) w *= 0.35;
      E[t] = w;
    });
    if (!Object.keys(E).length) return item.tea ? "teaByDesc" : "hasIngredient";
    return wpick(E);
  }

  function generate(entry, s) {
    var item = N.BY_ID[entry.item];
    var type = entry.type && ELIG[entry.type] && ELIG[entry.type](item) ? entry.type : chooseType(item, s.cfg.mode, s);
    var q = GEN[type](item);
    if (!q) q = item.tea ? GEN.teaByDesc(item) : GEN.hasIngredient(item);
    q.exam = s.cfg.mode === "exam" || s.cfg.mode === "final";
    return q;
  }

  /* ---------------- планы сессий ---------------- */
  function boxOf(id) { return (Store.d.items[id] || { b: 0 }).b; }
  function seenOf(id) { return !!(Store.d.items[id] && Store.d.items[id].t); }
  /* интервальное повторение: чем выше коробка, тем позже позиция вернётся */
  var MIN = 60000, GAP = [0, 10 * MIN, 6 * 60 * MIN, 24 * 60 * MIN, 3 * 24 * 60 * MIN, 7 * 24 * 60 * MIN];
  var CHUNK = 4;
  function isDue(id, now) { var st = Store.d.items[id]; return !!(st && st.t && (st.d || 0) <= (now || Date.now())); }
  function weakW(it) { return [it.id, Math.pow(6 - Math.min(5, boxOf(it.id)), 1.5) * (isDue(it.id) ? 2 : 1)]; }
  function firstType(it) { return ELIG.build(it) ? "build" : undefined; }
  /* новые позиции порциями: карточка, сразу проверка, через пару вопросов ещё раз, в конце общий круг */
  function introBlock(fresh, olds) {
    var plan = [], oi = 0;
    fresh.forEach(function (it, i) {
      plan.push({ item: it.id, type: "intro" }, { item: it.id, type: firstType(it) });
      if (i >= 1) plan.push({ item: fresh[i - 1].id });
      if (i >= 1 && oi < olds.length) plan.push({ item: olds[oi++] });
    });
    var tail = shuffle(fresh.map(function (it) { return it.id; }).concat(olds.slice(oi)));
    var lastId = plan.length ? plan[plan.length - 1].item : null;
    if (tail.length > 1 && tail[0] === lastId) tail.push(tail.shift());
    tail.forEach(function (id) { plan.push({ item: id }); });
    return plan;
  }

  function noRepeats(plan) {
    for (var i = 1; i < plan.length; i++) {
      if (plan[i].item === plan[i - 1].item) {
        for (var j = i + 1; j < plan.length; j++) {
          if (plan[j].item !== plan[i - 1].item && (j + 1 >= plan.length || plan[j + 1].item !== plan[i].item)) {
            var t = plan[i]; plan[i] = plan[j]; plan[j] = t; break;
          }
        }
      }
    }
    return plan;
  }

  /* бесконечный квиз: весь бар подряд, чаще то, что пора повторить и что знаешь хуже */
  function endlessBatch(plan, n) {
    var now = Date.now(), recent = {}, out = [];
    plan.slice(-7).forEach(function (e) { recent[e.item] = 1; });
    var pool = N.ALL.filter(function (it) { return !recent[it.id]; }).map(function (it) {
      var w = Math.pow(6 - Math.min(5, boxOf(it.id)), 1.3);
      if (!seenOf(it.id)) w = 5;
      else if (isDue(it.id, now)) w *= 2.5;
      return [it.id, w];
    });
    wsample(pool, Math.min(n, pool.length)).forEach(function (id) { out.push({ item: id }); });
    return out;
  }
  function planFor(cfg) {
    var m = cfg.mode, plan = [];
    if (m === "train") {
      var items = N.SEC[cfg.sec].items;
      var unseen = items.filter(function (it) { return !seenOf(it.id); });
      if (unseen.length) {
        var known = items.filter(function (it) { return seenOf(it.id); });
        var fresh = unseen.slice(0, unseen.length <= CHUNK + 1 ? unseen.length : CHUNK);
        return introBlock(fresh, wsample(known.map(weakW), Math.min(3, known.length)));
      }
      var n = clamp(items.length * 2, 8, 14);
      plan = shuffle(items.slice()).map(function (it) { return { item: it.id }; });
      /* конструктор с первого вопроса и примерно на каждой третьей позиции первого круга */
      var canBuild = plan.filter(function (e) { return ELIG.build(N.BY_ID[e.item]); });
      if (canBuild.length) {
        var firstB = canBuild[0];
        plan.splice(plan.indexOf(firstB), 1);
        plan.unshift(firstB);
        plan.forEach(function (e, i) { if (ELIG.build(N.BY_ID[e.item]) && (i === 0 || i % 3 === 0)) e.type = "build"; });
      }
      while (plan.length < n) {
        var e = items.map(function (it) { return [it.id, Math.pow(6 - Math.min(5, boxOf(it.id)), 1.5)]; });
        plan.push({ item: wsample(e, 1)[0] });
      }
      if (cfg.sec === "teas") {
        plan.splice(Math.floor(plan.length / 2), 0, { item: "buckwheat", type: "teaDecaf" });
      }
      return noRepeats(plan);
    }
    if (m === "build") {
      plan = shuffle(N.SEC[cfg.sec].items.filter(function (it) { return ELIG.build(it); })).map(function (it) { return { item: it.id, type: "build" }; });
      return noRepeats(plan);
    }
    if (m === "exam") {
      plan = shuffle(N.SEC[cfg.sec].items.slice()).map(function (it) { return { item: it.id }; });
      if (cfg.sec === "teas") plan.push({ item: "herbal", type: "teaHerbal" }, { item: "rooibosTea", type: "teaDecaf" });
      return noRepeats(shuffle(plan));
    }
    if (m === "smart") {
      /* сначала то, что пора повторить, затем порция новых, остаток добирается слабыми */
      var now = Date.now(), used = {};
      var due = N.ALL.filter(function (it) { return seenOf(it.id) && isDue(it.id, now); })
        .sort(function (a, b) { return (boxOf(a.id) - boxOf(b.id)) || ((Store.d.items[a.id].d || 0) - (Store.d.items[b.id].d || 0)); }).slice(0, 10);
      plan = shuffle(due.map(function (it) { used[it.id] = 1; return { item: it.id }; }));
      noRepeats(plan);
      if (plan.length < 8) {
        var fr = N.ALL.filter(function (it) { return !seenOf(it.id); }).slice(0, plan.length >= 4 ? 3 : CHUNK);
        fr.forEach(function (it) { used[it.id] = 1; });
        plan = plan.concat(introBlock(fr, []));
      }
      if (plan.length < 10) {
        var rest = N.ALL.filter(function (it) { return seenOf(it.id) && !used[it.id]; }).map(weakW);
        wsample(rest, Math.min(rest.length, 10 - plan.length)).forEach(function (id) { plan.push({ item: id }); });
      }
      return plan;
    }
    if (m === "endless") return endlessBatch([], 8);
    if (m === "errors") {
      var errs = Store.d.errors;
      var ids = Object.keys(errs).sort(function (a, b) { return (errs[b].n - errs[a].n) || (errs[b].t - errs[a].t); });
      var first = ids.map(function (id) {
        var t = errs[id].last && errs[id].last.type;
        return { item: id, type: t && t !== "where" && t !== "teaDecaf" ? t : undefined };
      });
      var second = shuffle(ids.map(function (id) { return { item: id }; }));
      plan = first.concat(second).slice(0, 16);
      return noRepeats(plan);
    }
    if (m === "final") {
      var quota = { sig: 7, cls: 6, lem: 5, rb: 3, tea: 3, cof: 2, teas: 4 };
      Object.keys(quota).forEach(function (sid) {
        var its = shuffle(N.SEC[sid].items.slice()).slice(0, quota[sid]);
        its.forEach(function (it) { plan.push({ item: it.id }); });
      });
      return noRepeats(shuffle(plan));
    }
    if (m === "expert") {
      var pool = N.DRINKS.filter(function (d) { return d.y; });
      var e3 = pool.map(function (it) { return [it.id, 1]; });
      plan = wsample(e3, 14).map(function (id) { return { item: id }; });
      return plan;
    }
    if (m === "retry") {
      plan = (cfg.entries || []).filter(function (e) { return N.BY_ID[e.item]; }).map(function (e) { return { item: e.item, type: e.type }; });
      return noRepeats(shuffle(plan));
    }
    if (m === "item") {
      var it2 = N.BY_ID[cfg.item];
      var types = it2.tea ? ["teaByDesc", "teaType", "teaGrams", "teaNotes"]
        : ["build", "multi", it2.keys.length >= 3 ? "notIngredient" : "tf", "pickDrink"];
      if (it2.id === "herbal") types.push("teaHerbal");
      return types.map(function (t) { return { item: it2.id, type: t }; });
    }
    return plan;
  }

  /* ---------------- сессия ---------------- */
  var RETRY_MODES = { train: 1, build: 1, smart: 1, errors: 1, item: 1, retry: 1, endless: 1 };

  function createSession(cfg) {
    return { cfg: cfg, plan: planFor(cfg), idx: 0, answers: [], streak: 0, best: 0, start: Date.now(), rq: {}, promo: {}, lastType: null };
  }
  function current(s) {
    if (s.idx >= s.plan.length) return null;
    var e = s.plan[s.idx];
    if (!e.q) e.q = generate(e, s);
    return e.q;
  }
  function advance(s) {
    s.idx++;
    if (s.cfg.mode === "endless" && s.idx >= s.plan.length - 2) s.plan = s.plan.concat(endlessBatch(s.plan, 8));
    return current(s);
  }

  function answer(s, q, ok, detail) {
    if (q.ui.answered) return;
    q.ui.answered = true;
    q.ui.ok = ok;
    q.ui.detail = detail || {};
    s.answers.push(q);
    if (ok) { s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    s.lastType = q.type;
    record(q, ok, q.ui.detail, s);
    if (!ok && RETRY_MODES[s.cfg.mode] && q.item) {
      var c = s.rq[q.item] || 0;
      if (c < 2) {
        s.rq[q.item] = c + 1;
        var pos = Math.min(s.plan.length, s.idx + 4);
        while (pos < s.plan.length && s.plan[pos - 1] && s.plan[pos - 1].type === "intro") pos++;
        var multiItem = q.type === "where" || q.type === "teaDecaf";
        s.plan.splice(pos, 0, { item: q.item, type: multiItem ? undefined : q.type, retry: true });
      }
    }
  }

  function bump(id, ok, q, detail, s) {
    var st = Store.item(id);
    st.t = Date.now();
    var errs = Store.d.errors;
    if (ok) {
      st.c++;
      /* коробка растёт не чаще раза за сессию: подряд угаданное не считается выученным */
      if (!s || !s.promo[id]) { st.b = Math.min(5, st.b + 1); if (s) s.promo[id] = 1; }
      st.d = Date.now() + GAP[st.b];
      if (errs[id]) {
        errs[id].fix = (errs[id].fix || 0) + 1;
        if (errs[id].fix >= 2) delete errs[id];
      }
    } else {
      st.w++;
      st.b = Math.max(0, st.b - 2);
      st.d = Date.now();
      if (s) s.promo[id] = 0;
      var prev = errs[id] || { n: 0 };
      errs[id] = { n: prev.n + 1, t: Date.now(), fix: 0, last: { type: q.type, picked: detail.picked || [], missed: detail.missed || [] } };
    }
  }

  /* устный ответ: человек сам оценивает себя. 2 = без ошибок, 1 = с ошибками, 0 = не вспомнил */
  function selfRate(id, g) {
    var st = Store.item(id), errs = Store.d.errors, now = Date.now();
    st.t = now;
    if (g === 2) {
      st.c++; st.b = Math.min(5, st.b + 1); st.d = now + GAP[st.b];
      if (errs[id]) { errs[id].fix = (errs[id].fix || 0) + 1; if (errs[id].fix >= 2) delete errs[id]; }
    } else if (g === 1) {
      st.b = Math.max(1, Math.min(st.b, 2)); st.d = now + GAP[1];
    } else {
      st.w++; st.b = Math.max(0, st.b - 2); st.d = now;
      var prev = errs[id] || { n: 0 };
      errs[id] = { n: prev.n + 1, t: now, fix: 0, last: { type: "recall", picked: [], missed: [] } };
    }
    Store.save();
  }

  function record(q, ok, detail, s) {
    if (q.type === "where" || q.type === "teaDecaf") {
      if (ok) {
        (detail.correctItems || []).forEach(function (id) { Store.item(id).c++; });
      } else {
        (detail.wrongItems || []).forEach(function (id) {
          bump(id, false, q, { picked: [], missed: [] }, s);
        });
      }
    } else if (q.item) {
      bump(q.item, ok, q, detail, s);
    }
    Store.save();
  }

  function finish(s) {
    var total = s.answers.length;
    var correct = s.answers.filter(function (q) { return q.ui.ok; }).length;
    var pct = total ? Math.round(correct / total * 100) : 0;
    var m = s.cfg.mode;
    var key = m === "exam" ? "exam:" + s.cfg.sec : m === "final" ? "final" : m === "expert" ? "expert" : m === "train" ? "train:" + s.cfg.sec : m === "build" ? "build:" + s.cfg.sec : null;
    if (key) Store.d.best[key] = Math.max(Store.d.best[key] || 0, pct);
    if (m === "endless") {
      Store.d.best.endless = Math.max(Store.d.best.endless || 0, s.best);
      Store.d.best.endlessN = Math.max(Store.d.best.endlessN || 0, total);
    }
    Store.d.sessions = (Store.d.sessions || 0) + 1;
    Store.save();
    return {
      total: total, correct: correct, pct: pct, best: s.best, time: Date.now() - s.start,
      wrong: s.answers.filter(function (q) { return !q.ui.ok; })
    };
  }

  /* ---------------- статистика ---------------- */
  function mastery(id) {
    var st = Store.d.items[id];
    return st ? Math.min(st.b, 4) / 4 : 0;
  }
  function statsFor(items) {
    var m = 0, sum = 0, started = false;
    items.forEach(function (it) {
      var st = Store.d.items[it.id];
      if (!st) return;
      if (st.b >= 3) m++;
      sum += Math.min(st.b, 4) / 4;
      if (st.t) started = true;
    });
    return { mastered: m, total: items.length, pct: Math.round(sum / items.length * 100), started: started };
  }
  function markSeen(id) {
    var st = Store.item(id);
    if (!st.t) { st.t = Date.now(); st.d = st.t; Store.save(); }
  }
  /* что полезнее всего сделать сейчас */
  function nextStep() {
    var now = Date.now(), due = 0, fresh = 0, firstNew = null, soon = 0;
    N.ALL.forEach(function (it) {
      if (!seenOf(it.id)) { fresh++; if (!firstNew) firstNew = it; return; }
      if (isDue(it.id, now)) due++;
      else { var d = Store.d.items[it.id].d; if (!soon || d < soon) soon = d; }
    });
    var kind = due >= 3 || (due && !fresh) ? "due" : fresh ? (fresh === N.ALL.length ? "start" : "new") : "keep";
    return { kind: kind, due: due, fresh: fresh, seen: N.ALL.length - fresh, sec: firstNew ? firstNew.s : null, wait: soon ? Math.max(0, soon - now) : 0 };
  }
  function stats() {
    var s = statsFor(N.ALL);
    s.due = nextStep().due;
    s.errors = Object.keys(Store.d.errors).length;
    s.bestFinal = Store.d.best.final;
    return s;
  }

  N.Engine = {
    shuffle: shuffle, wsample: wsample, clamp: clamp,
    createSession: createSession, current: current, advance: advance, answer: answer, finish: finish,
    selfRate: selfRate, stats: stats, statsFor: statsFor, nextStep: nextStep, markSeen: markSeen, isDue: isDue, CHUNK: CHUNK, canBuild: function (it) { return ELIG.build(it); }, mastery: mastery, numericIngs: numericIngs, WHERE: WHERE
  };
})();
