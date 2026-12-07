/* =========================================================================
   NIKA. Бар-академия: интерфейс
   ========================================================================= */
(function () {
  "use strict";
  var N = window.NIKA, E = N.Engine, Store = N.Store, G = N.Glass, Snd = N.Sound, I = N.icon;

  var app = { lang: Store.d.lang === "uz" ? "uz" : "ru", session: null, q: null, result: null, stages: [], sheet: null, modal: null, bstage: null, sheetStage: null, studyStage: null, liveT: null, liveIdx: 0, liveItem: null, bpending: 0 };
  Snd.on = Store.d.sound !== false;
  N.app = app;
  var STAGE_VB = "0 -24 240 324";

  /* ---------------- помощники ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function t(key) {
    var v = N.T[key];
    if (!v) return key;
    var x = v[app.lang] != null ? v[app.lang] : v.ru;
    if (typeof x === "function") return x.apply(null, Array.prototype.slice.call(arguments, 1));
    return x;
  }
  function L(o) { return o ? (o[app.lang] != null ? o[app.lang] : o.ru) : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function subOf(it) { return app.lang === "uz" && it.uz !== it.ru ? it.ru : ""; }
  function ingMain(k) { return L(N.ING[k]); }
  function ingSub(k) { var i = N.ING[k]; return app.lang === "uz" && i.uz !== i.ru ? i.ru : ""; }
  function fmtNum(n) { return String(n).replace(".", ","); }
  function amountText(e, k) {
    if (e) {
      if (e.u === "drop") return e.n + " " + t("drops");
      if (e.u === "taste") return t("taste");
      if (e.u === "top") return t("onTop");
      if (typeof e.n === "number") return fmtNum(e.n) + " " + t("ml");
    }
    if (k && N.ING[k] && N.ING[k].kind === "garnish") return t("garnish");
    return "";
  }
  function entryOf(it, k) { return (it.ing || []).filter(function (e) { return e.k === k; })[0]; }
  function haptic(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* нет вибро */ } }
  function sameSet(a, b) { if (a.length !== b.length) return false; var s = {}; a.forEach(function (x) { s[x] = 1; }); return b.every(function (x) { return s[x]; }); }
  function fmtTime(ms) { var s = Math.round(ms / 1000), m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); }
  function hl(s) { return '<span class="hl">' + esc(s) + "</span>"; }
  function boxOf(it) { var st = Store.d.items[it.id]; return st ? Math.min(4, st.b) : 0; }
  var GREEK = ["Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ", "Ι", "Κ", "Λ", "Μ"];
  var GO = function () { return I("arrowRight", "go"); };

  /* ---------------- маршрутизация ---------------- */
  function parse() {
    var h = location.hash.replace(/^#\/?/, "");
    var p = h.split("/");
    return { r: p[0] || "home", a: p[1] ? decodeURIComponent(p[1]) : null };
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  window.addEventListener("hashchange", function () { render(); });
  window.addEventListener("scroll", function () { document.body.classList.toggle("scrolled", window.scrollY > 4); }, { passive: true });

  var DEPTH = { home: 0, section: 1, errors: 1, book: 1, study: 2, recall: 2, quiz: 2, results: 3 };
  function routeBar() {
    var b = $("#rbar");
    if (!b) { b = document.createElement("div"); b.id = "rbar"; b.className = "rbar"; b.setAttribute("aria-hidden", "true"); document.body.appendChild(b); }
    b.classList.remove("run"); void b.offsetWidth; b.classList.add("run");
  }
  function destroyStages() {
    clearTimeout(app.liveT);
    app.liveT = null;
    app.stages.forEach(function (s) { s.destroy(); });
    app.stages = [];
    app.bstage = null;
    app.studyStage = null;
  }

  function render(opts) {
    opts = opts || {};
    var route = parse();
    var view = $("#view");
    var prevR = document.body.dataset.route, nextR = DEPTH[route.r] != null ? route.r : "home";
    view.dataset.dir = DEPTH[nextR] >= (DEPTH[prevR] || 0) ? "fwd" : "back";
    if (tour && route.r !== "home") endTour(false);
    closeSheet(true);
    closeModal();
    var doRender = function () {
      destroyStages();
      if (app.io) { app.io.disconnect(); app.io = null; }
      var html;
      switch (route.r) {
        case "section": html = N.SEC[route.a] ? viewSection(route.a) : null; break;
        case "study": html = N.SEC[route.a] ? viewStudy(route.a) : null; break;
        case "recall": html = viewRecall(route.a); break;
        case "quiz": html = app.session && app.q ? viewQuiz() : null; break;
        case "results": html = app.result ? viewResults() : null; break;
        case "errors": html = viewErrors(); break;
        case "book": html = viewBook(); break;
        default: html = viewHome(); route.r = "home";
      }
      if (html == null) { html = viewHome(); route.r = "home"; if (location.hash && location.hash !== "#/") history.replaceState(null, "", "#/"); }
      view.innerHTML = html;
      view.classList.remove("leaving", "entering");
      if (!opts.instant && !opts.keepScroll && !G.REDUCE) { void view.offsetWidth; view.classList.add("entering"); routeBar(); }
      document.body.dataset.route = route.r;
      if (!opts.keepScroll) window.scrollTo(0, 0);
      if (route.r === "quiz") showQuestion(app.q, { restore: true, first: true });
      if (route.r === "study") mountStudy(route.a);
      if (route.r === "recall") mountRecall();
      if (route.r === "results") mountResults();
      if (route.r === "home") mountHome(opts.delay || 0);
      if (route.r === "book") mountBook();
      animateMount(view);
    };
    if (opts.instant || !view.innerHTML.trim() || G.REDUCE) doRender();
    else { view.classList.add("leaving"); setTimeout(doRender, 200); }
  }

  function animateMount(root) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        $$(".mq > i[data-w], .path-bar > i[data-w]", root).forEach(function (b) { b.style.width = b.dataset.w + "%"; });
        $$("[data-count]", root).forEach(countUp);
      });
    });
  }
  function countUp(el) {
    var to = +el.dataset.count, t0 = performance.now(), d = 1300;
    if (G.REDUCE || !to) { el.textContent = to; return; }
    (function step(now) {
      var p = Math.min(1, (now - t0) / d);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------------- общие куски ---------------- */
  function mq(pct) { return '<div class="mq" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i data-w="' + pct + '"></i></div>'; }
  function segs(items) { return '<div class="segs" aria-hidden="true">' + items.map(function (it) { return '<i class="b' + boxOf(it) + '"></i>'; }).join("") + "</div>"; }
  function lines(words, cls) {
    return '<h1 class="' + cls + '" aria-label="' + esc(words.join(" ")) + '">' + words.map(function (w, i) { return '<span class="ln" style="--i:' + i + '"><span>' + esc(w) + "</span></span>"; }).join("") + "</h1>";
  }

  function recipeHTML(it, marks) {
    marks = marks || {};
    var miss = marks.missed || {}, html = '<ul class="recipe">';
    it.ing.forEach(function (e) {
      var ing = N.ING[e.k], sub = ingSub(e.k);
      html += '<li class="' + (miss[e.k] ? "miss" : "") + '" style="--c:' + ing.c + '"><span class="sw"></span><span class="nm"><span>' +
        esc(ingMain(e.k)) + (e.note ? " (" + esc(L(e.note)) + ")" : "") + "</span>" + (miss[e.k] ? '<span class="tg">' + esc(t("missed")) + "</span>" : "") +
        (sub ? "<small>" + esc(sub) + (e.note ? " (" + esc(e.note.ru) + ")" : "") + "</small>" : "") +
        '</span><span class="amt">' + esc(amountText(e, e.k)) + "</span></li>";
    });
    (marks.extra || []).forEach(function (k) {
      html += '<li class="extra" style="--c:' + N.ING[k].c + '"><span class="sw"></span><span class="nm"><span>' + esc(ingMain(k)) + '</span><span class="tg">' + esc(t("extra")) + '</span></span><span class="amt"></span></li>';
    });
    return html + "</ul>";
  }
  function hookHTML(it) {
    return '<div class="hook"><div class="hook-h">' + I("bulb") + esc(t("howRemember")) + "<small>" + esc(t("hookTag")) + "</small></div><p>" + esc(L(it.hook)) + "</p></div>";
  }
  function teaNotesHTML(it) {
    return '<div class="tags">' + L(it.notes).split(" · ").map(function (n) { return '<span class="tag">' + esc(n) + "</span>"; }).join("") + "</div>";
  }
  function herbalHTML(marks) {
    marks = marks || {};
    return '<ul class="recipe">' + N.HERBAL.map(function (h, i) {
      var m = marks.missed && marks.missed[i];
      return '<li class="' + (m ? "miss" : "") + '" style="--c:#C9A24A"><span class="sw"></span><span class="nm"><span>' + esc(L(h)) + "</span>" + (m ? '<span class="tg">' + esc(t("missed")) + "</span>" : "") + (app.lang === "uz" ? "<small>" + esc(h.ru) + "</small>" : "") + '</span><span class="amt"></span></li>';
    }).join("") + (marks.extra || []).map(function (h) {
      return '<li class="extra" style="--c:#EF5B3A"><span class="sw"></span><span class="nm"><span>' + esc(L(h)) + '</span><span class="tg">' + esc(t("extra")) + '</span></span><span class="amt"></span></li>';
    }).join("") + "</ul>";
  }
  function itemDetailsHTML(it) {
    var sub = subOf(it);
    var h = '<div class="iname"><h3>' + esc(L(it)) + "</h3>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>";
    if (it.tea) {
      h += '<div class="tags"><span class="tag">' + esc(L(it.type)) + '</span><span class="tag">' + it.gr + " " + t("gr") + " " + t("perServing") + "</span>" + (it.decaf ? '<span class="tag ok">' + t("decaf") + "</span>" : "") + "</div>";
      h += '<p class="tea-desc">' + esc(L(it.desc)) + "</p>" + teaNotesHTML(it);
      if (it.id === "herbal") h += herbalHTML();
    } else {
      h += '<div class="tags">' + (it.y ? '<span class="tag">' + t("yield") + " " + it.y + " " + t("ml") + "</span>" : "") + '<span class="tag">' + t("ingCount", it.keys.length) + "</span></div>";
      h += recipeHTML(it);
    }
    return h + hookHTML(it);
  }
  function stageBox(it, id) {
    return '<div class="stagebox" data-id="' + it.id + '"><div class="niche"' + (id ? ' id="' + id + '"' : "") + ">" + G.mini(it, { vb: STAGE_VB }) + '</div><span class="pour-cap"></span>' +
      '<button class="icon-btn replay" data-act="replay" aria-label="' + esc(t("replay")) + '">' + I("retry") + "</button></div>";
  }
  function captionFor(cap, it, k) {
    if (!cap) return;
    var ing = N.ING[k], a = amountText(entryOf(it, k), k);
    cap.innerHTML = '<i class="sw" style="background:' + ing.c + '"></i><b>' + esc(L(ing)) + "</b>" + (a ? "<span>" + esc(a) + "</span>" : "");
    clearTimeout(cap._bt);
    cap.classList.remove("bad");
    cap.classList.add("on");
  }
  /* ошибка в конструкторе учит: сразу показываем, где этот ингредиент стоит на самом деле */
  function whereElse(key, it) {
    var ing = N.ING[key];
    var list = ing.x ? [] : N.DRINKS.filter(function (d) { return d.id !== it.id && d.keys.indexOf(key) >= 0; });
    if (!list.length) return t("wrongNone");
    var first = L(list[0]), two = list.length > 1 && (first + L(list[1])).length < 26;
    var names = two ? first + ", " + L(list[1]) : first, rest = list.length - (two ? 2 : 1);
    return t("wrongFrom", names + (rest > 0 ? " +" + rest : ""));
  }
  function captionWrong(cap, it, k) {
    if (!cap) return;
    cap.innerHTML = I("xBold", "cap-x") + "<b>" + esc(L(N.ING[k])) + "</b><span>" + esc(whereElse(k, it)) + "</span>";
    cap.classList.add("on", "bad");
    clearTimeout(cap._bt);
    cap._bt = setTimeout(function () { cap.classList.remove("bad"); if (!app.bpending) cap.classList.remove("on"); }, 2800);
  }
  function autoPour(st, it, cap, speed) {
    st.speed = speed || 1.4;
    (it.tea ? ["tea_" + it.id] : it.keys).forEach(function (k) { st.pour(k); });
    return st.complete(true).then(function () { if (cap) cap.classList.remove("on"); });
  }
  /* живая сцена в нише: заменяет статичный бокал и наливает напиток */
  function playIn(box, speed) {
    var host = $(".niche", box), cap = $(".pour-cap", box), it = N.BY_ID[box.dataset.id];
    if (host._st) { host._st.destroy(); app.stages = app.stages.filter(function (s) { return s !== host._st; }); }
    var mg = $(".mini-glass", host); if (mg) mg.remove();
    var st = new G.Stage(host, it, { onPour: function (k) { captionFor(cap, it, k); } });
    host._st = st;
    app.stages.push(st);
    autoPour(st, it, cap, speed);
    return st;
  }
  function stopIn(box) {
    var host = $(".niche", box), st = host._st;
    if (!st) return;
    st.destroy();
    app.stages = app.stages.filter(function (s) { return s !== st; });
    host._st = null;
    host.insertAdjacentHTML("afterbegin", G.mini(N.BY_ID[box.dataset.id], { vb: STAGE_VB }));
    var cap = $(".pour-cap", box); if (cap) cap.classList.remove("on");
  }

  /* ---------------- главная ---------------- */
  function dedicHTML() {
    var H = 'M60 102 C 22 74, 6 52, 6 33 C 6 17, 18 6, 33 6 C 45 6, 54 12, 60 22 C 66 12, 75 6, 87 6 C 102 6, 114 17, 114 33 C 114 52, 98 74, 60 102 Z', W = 'M-120 0 Q -105 -5 -90 0 T -60 0 T -30 0 T 0 0 T 30 0 T 60 0 T 90 0 T 120 0 T 150 0 T 180 0 T 210 0 T 240 0 V 130 H -120 Z';
    return '<section class="dedic reveal" id="dedic" style="--i:6"><div class="dedic-glass"><svg viewBox="0 0 120 110" aria-hidden="true"><defs><clipPath id="dh"><path d="' + H + '"/></clipPath>' +
      '<linearGradient id="dg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF8FA3"/><stop offset="1" stop-color="#D2315A"/></linearGradient></defs>' +
      '<path d="' + H + '" fill="#fff" fill-opacity=".04"/><g clip-path="url(#dh)"><g class="dedic-lvl"><path class="dedic-w2" d="' + W + '" fill="#FFC2CC" opacity=".55"/><path class="dedic-w1" d="' + W + '" fill="url(#dg)"/>' +
      '<circle class="dedic-b b1" cx="42" cy="46" r="2"/><circle class="dedic-b b2" cx="64" cy="58" r="1.4"/><circle class="dedic-b b3" cx="80" cy="40" r="1.8"/></g>' +
      '<path d="M-10 0 H130 V110 H-10 Z" fill="url(#dg)" opacity="0"/></g>' +
      '<path d="' + H + '" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>' +
      '<path d="M20 30 C 21 20, 27 14, 36 13" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M100 36 C 100 46, 94 56, 86 64" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.4" stroke-linecap="round"/></svg></div>' +
      '<div class="dedic-text"><span class="dedic-over">' + esc(t("madeFor")) + '</span><b class="dedic-name">' + esc(t("madeName")) + '</b>' +
      '<span class="dedic-love">' + I("heart") + esc(t("loveHer")) + '</span></div><p class="dedic-note">' + esc(t("dedicNote")) + '</p></section>';
  }
  function pathHTML(st, ns) {
    var tot = st.total, bf = st.bestFinal;
    var steps = [
      { n: "Α", ti: t("path1"), d: t("path1d", ns.seen, tot), p: ns.seen / tot, done: ns.fresh === 0 },
      { n: "Β", ti: t("path2"), d: t("path2d", st.mastered, tot), p: st.mastered / tot, done: st.mastered >= tot },
      { n: "Γ", ti: t("path3"), d: t("path3d", bf), p: (bf || 0) / 100, done: bf >= 90 }
    ];
    var now = steps[0].done ? (steps[1].done ? 2 : 1) : 0;
    var h = '<section class="path reveal" style="--i:6"><h2 class="h2">' + esc(t("pathTitle")) + '</h2><ol class="path-list">';
    steps.forEach(function (x, i) {
      h += '<li class="' + (x.done ? "done" : i === now ? "now" : "") + '"><span class="path-n">' + (x.done ? I("check") : x.n) + '</span><div><b>' + esc(x.ti) + (i === now && !x.done ? '<em>' + esc(t("pathNow")) + '</em>' : "") + '</b><p>' + esc(x.d) + '</p>' +
        '<span class="path-bar"><i style="width:0" data-w="' + Math.round(Math.min(1, x.p) * 100) + '"></i></span></div></li>';
    });
    return h + "</ol></section>";
  }
  function endlessHTML() {
    var b = Store.d.best.endless, P = 'M60 28 C 48 8, 12 8, 12 28 C 12 48, 48 48, 60 28 C 72 8, 108 8, 108 28 C 108 48, 72 48, 60 28 Z';
    return '<button class="endless reveal" style="--i:6" data-act="endless"><svg class="inf" viewBox="0 0 120 56" aria-hidden="true"><path class="inf-bg" d="' + P + '"/><path class="inf-run" pathLength="100" d="' + P + '"/></svg>' +
      '<span class="endless-body"><b>' + esc(t("endlessTitle")) + '</b><small>' + esc(t("endlessSub")) + '</small></span>' +
      '<span class="endless-foot">' + (b ? '<em>' + esc(t("endlessBest", b)) + '</em>' : "<em></em>") + GO() + '</span></button>';
  }
  function viewHome() {
    var st = E.stats(), nErr = st.errors, ns = E.nextStep();
    var h = '<section class="hero">' + lines((t("heroTitle1") + " " + t("heroTitle2")).split(" "), "hero-title d-xl") +
      '<div class="hero-side reveal" style="--i:3"><p class="lead">' + esc(t("heroText")) + "</p>" +
      '<div class="hero-live"><div class="niche" id="hlive" data-act="liveItem" role="button" tabindex="0"></div><div class="hero-cap fade" id="hcap"><b></b><span></span></div></div></div>' +
      '<div class="hero-prog reveal" style="--i:4">' + mq(st.pct) + '<div class="stats">' +
      '<div class="stat"><b data-count="' + st.mastered + '">0</b><span>' + esc(t("ofTotalMastered", st.total)) + "</span></div>" +
      '<div class="stat"><b>' + st.due + "</b><span>" + esc(t("statDue")) + "</span></div>" +
      '<div class="stat"><b>' + (st.bestFinal != null ? st.bestFinal + "%" : "–") + "</b><span>" + esc(t("statBest")) + "</span></div></div></div>" +
      '<div class="hero-cta reveal" style="--i:5"><button class="btn btn-primary" data-act="smart">' + esc(ns.kind === "start" ? t("ctaStart") : ns.kind === "due" ? t("ctaDue", ns.due) : ns.kind === "new" ? t("ctaNew") : t("ctaKeep")) + GO() + "</button>" +
      '<button class="btn btn-line" data-act="final">' + esc(t("ctaFinal")) + "</button>" +
      '<p class="note">' + esc(ns.kind === "start" ? t("hintStart") : ns.kind === "due" ? t("hintDue") : ns.kind === "new" ? t("hintNew", L(N.SEC[ns.sec])) : t("hintKeep")) + "</p></div></section>";
    h += dedicHTML() + pathHTML(st, ns) + endlessHTML();
    h += '<button class="booklink reveal" style="--i:6" data-act="book"><span class="booklink-ico">' + I("book") + '</span><span class="booklink-body"><b>' + esc(t("bookTitle")) + "</b><small>" + esc(t("bookSub", N.ALL.length)) + "</small></span>" + GO() + "</button>";
    h += '<div class="sec-head reveal" style="--i:6"><h2 class="h2">' + esc(t("sections")) + "</h2><span>" + esc(t("allPositions", N.ALL.length)) + '</span></div><div class="bento">';
    N.SECTIONS.forEach(function (s, i) {
      var ss = E.statsFor(s.items), hero = N.BY_ID[s.hero];
      h += '<button class="tile reveal' + (i === 0 ? " big" : "") + '" style="--i:' + (7 + i) + '" data-act="section" data-id="' + s.id + '">' +
        '<span class="tile-num">' + s.num + '</span><span class="tile-glass">' + G.mini(hero) + "</span>" +
        '<span class="tile-body"><span class="tile-title">' + esc(L(s)) + "</span>" +
        '<span class="tile-meta"><span>' + esc(t("positions", s.items.length)) + "</span><b>" + ss.pct + "%</b></span>" + segs(s.items) + "</span></button>";
    });
    var bestEx = Store.d.best.expert;
    h += '<button class="tile wide reveal" style="--i:14" data-act="expert"><span class="tile-num">' + esc(t("expertLevel")) + "</span>" +
      '<span class="tile-type"><b>50<i>/</i>25<i>/</i>20</b><span>' + esc(t("ml")) + "</span></span>" +
      '<span class="tile-body"><span class="tile-title">' + esc(t("expertTitle")) + '</span><span class="tile-meta"><span>' + esc(t("expertSub")) + "</span>" + (bestEx != null ? "<b>" + bestEx + "%</b>" : "") + "</span></span></button>";
    h += "</div>";
    h += '<button class="row-link reveal' + (nErr ? " has" : "") + '" style="--i:15" data-act="errors"><span class="row-ico">' + I("retry") + "</span>" +
      "<span><b>" + esc(t("errorsTitle")) + "</b><small>" + esc(t("errorsSub", nErr)) + "</small></span>" +
      (nErr ? '<span class="badge">' + nErr + "</span>" : "<span></span>") + I("caretRight", "chev") + "</button>";
    h += '<footer class="foot reveal" style="--i:16"><p>' + esc(t("footer")) + '</p><div class="foot-links"><button class="link" data-act="tour">' + esc(t("tourReplay")) + '</button><button class="link" data-act="reset">' + esc(t("reset")) + "</button></div></footer>";
    return h;
  }
  var LIVE = ["nazar", "negroni", "skifos", "strawberryMango", "aperol", "parfenon", "rbPomVanilla", "zevs", "margarita", "pistachioLatte", "ikram", "whiskeySour"];
  function mountHome(delay) {
    var dd = $("#dedic");
    if (dd) {
      if (window.IntersectionObserver && !G.REDUCE) {
        var dio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { dd.classList.add("on"); dio.disconnect(); } }, { threshold: 0.35 });
        dio.observe(dd);
      } else dd.classList.add("on");
    }
    var ids = LIVE.filter(function (id) { return N.BY_ID[id]; });
    if (!ids.length) return;
    var next = function () {
      var host = $("#hlive"), cap = $("#hcap");
      if (!host) return;
      var it = N.BY_ID[ids[app.liveIdx++ % ids.length]];
      app.liveItem = it.id;
      host.setAttribute("aria-label", L(it));
      cap.innerHTML = "<b>" + esc(L(it)) + "</b><span>" + esc(L(N.SEC[it.s])) + "</span>";
      cap.classList.remove("fade");
      var st = new G.Stage(host, it, { mute: true });
      app.stages.push(st);
      st.svg.style.transition = "opacity .5s";
      st.speed = 1.2;
      it.keys.forEach(function (k) { st.pour(k); });
      st.complete(true).then(function () {
        if (st.dead) return;
        app.liveT = setTimeout(function () {
          if (st.dead) return;
          st.svg.style.opacity = "0";
          cap.classList.add("fade");
          app.liveT = setTimeout(function () {
            st.destroy();
            app.stages = app.stages.filter(function (s) { return s !== st; });
            next();
          }, 520);
        }, G.REDUCE ? 4000 : 2600);
      });
    };
    app.liveT = setTimeout(next, 350 + delay);
  }

  /* ---------------- раздел ---------------- */
  function modeBtn(act, id, icon, title, desc, best, i, main) {
    return '<button class="mode reveal' + (main ? " main" : "") + '" style="--i:' + i + '" data-act="' + act + '" data-id="' + id + '">' +
      '<span class="mode-ico">' + I(icon) + "</span><span><b>" + esc(title) + "</b><small>" + esc(desc) + "</small></span>" +
      (best != null ? '<span class="best">' + best + "%<small>" + esc(t("best")) + "</small></span>" : "<span></span>") + I("caretRight", "chev") + "</button>";
  }
  function hasBuild(s) { return s.items.some(function (it) { return E.canBuild(it); }); }
  function viewSection(id) {
    var s = N.SEC[id], ss = E.statsFor(s.items), hero = N.BY_ID[s.hero], B = Store.d.best, hb = hasBuild(s);
    var h = '<div class="sec-top reveal"><button class="back" data-act="home">' + I("arrowLeft") + "<span>" + esc(t("back")) + '</span></button><span class="sec-num">' + s.num + "</span></div>" +
      '<section class="sec-hero"><h1 class="d-l"><span class="ln"><span>' + esc(L(s)) + "</span></span></h1>" +
      '<p class="sec-desc reveal" style="--i:1">' + esc(L(s.desc)) + '</p><div class="niche reveal" style="--i:2">' + G.mini(hero) + "</div>" +
      '<div class="sec-prog reveal" style="--i:3"><div class="row"><span>' + esc(t("progress")) + "</span><b>" + esc(t("ofN", ss.mastered, ss.total)) + "</b></div>" + segs(s.items) + "</div></section>";
    var fresh = N.SEC[id].items.some(function (it) { return !(Store.d.items[it.id] && Store.d.items[it.id].t); });
    h += '<div class="sec-layout"><div><div class="modes">' +
      modeBtn("study", id, "cards", t("study"), t("studyDesc"), null, 4) +
      modeBtn("train", id, "flask", t("train"), t(fresh ? "trainDescNew" : "trainDesc"), B["train:" + id], 5, fresh || !hb) +
      (hb ? modeBtn("build", id, "martini", t("build"), t("buildDesc"), B["build:" + id], 6, !fresh) : "") +
      modeBtn("recall", id, "eye", t("recall"), t("recallDesc"), null, 7) +
      modeBtn("exam", id, "seal", t("exam"), t("examDesc"), B["exam:" + id], 8) + "</div>";
    h += '<details class="cheat reveal" style="--i:8"><summary><span><b>' + esc(t("cheat")) + "</b><small>" + esc(t("cheatHint")) + "</small></span>" + I("caretDown") + "</summary><ul>" +
      N.CHEAT[id].map(function (p) { return "<li>" + esc(L(p)) + "</li>"; }).join("") + "</ul></details></div>";
    h += '<div><div class="items-head reveal" style="--i:9"><h2 class="h2">' + esc(t("itemsTitle")) + "</h2><span>" + s.items.length + '</span></div><div class="item-list">';
    s.items.forEach(function (it, i) {
      var b = boxOf(it), sub = subOf(it);
      var meta = it.tea ? L(it.type) + ", " + it.gr + " " + t("gr") : t("ingCount", it.keys.length) + (it.y ? ", " + it.y + " " + t("ml") : "");
      var lv = "";
      for (var k = 0; k < 4; k++) lv += '<i class="' + (k < b ? "on" : "") + '"></i>';
      h += '<button class="item-row reveal" style="--i:' + Math.min(22, 10 + i) + '" data-act="item" data-id="' + it.id + '">' + G.mini(it) +
        "<span><b>" + esc(L(it)) + "</b><small>" + esc(sub ? sub + ", " + meta : meta) + "</small></span>" +
        '<span class="lvl" aria-hidden="true">' + lv + "</span></button>";
    });
    return h + "</div></div></div>";
  }

  /* ---------------- устный ответ: вспомнил вслух, открыл, оценил себя ---------------- */
  function startRecall(sec, ids) {
    var s = N.SEC[sec];
    if (!s) return;
    var list = ids || E.shuffle(s.items.map(function (it) { return it.id; })).sort(function (a, b) { return boxOf(N.BY_ID[a]) - boxOf(N.BY_ID[b]); });
    app.rc = { sec: sec, list: list, i: 0, shown: false, n: [0, 0, 0], weak: [] };
    go("#/recall/" + sec);
  }
  function viewRecall(sec) {
    var rc = app.rc, s = N.SEC[sec];
    if (!rc || !s || rc.sec !== sec) return null;
    rc.shown = false;
    var top = '<div class="study-top reveal"><button class="back" data-act="section" data-id="' + sec + '">' + I("arrowLeft") + "<span>" + esc(L(s)) + "</span></button>";
    if (rc.i >= rc.list.length) {
      var weak = rc.weak.length;
      return top + '</div><section class="rc-done"><p class="rc-eye reveal">' + esc(t("recall")) + "</p>" + lines(t("rcDone").split(" "), "d-l") +
        '<div class="rc-sum reveal" style="--i:2"><div class="ok"><b data-count="' + rc.n[2] + '">0</b><span>' + esc(t("rc2")) + '</span></div><div><b data-count="' + rc.n[1] + '">0</b><span>' + esc(t("rc1")) + '</span></div><div class="bad"><b data-count="' + rc.n[0] + '">0</b><span>' + esc(t("rc0")) + "</span></div></div>" +
        '<p class="rc-note reveal" style="--i:3">' + esc(t(weak ? "rcNoteWeak" : "rcNoteOk")) + "</p>" +
        (weak ? '<button class="btn btn-primary btn-block reveal" style="--i:4" data-act="rcAgain">' + esc(t("rcAgain", weak)) + GO() + "</button>" : "") +
        '<button class="btn ' + (weak ? "btn-line" : "btn-primary") + ' btn-block reveal" style="--i:5" data-act="section" data-id="' + sec + '">' + esc(t("rcBack")) + "</button></section>";
    }
    var it = N.BY_ID[rc.list[rc.i]], n = it.tea ? 3 : it.keys.length, slots = "", sub = subOf(it);
    for (var k = 0; k < n; k++) slots += '<li style="--i:' + k + '"><i></i><span style="width:' + (38 + (k * 29 % 34)) + '%"></span><em></em></li>';
    return top + '<span class="study-count"><b>' + (rc.i + 1) + "</b> / " + rc.list.length + "</span></div>" +
      '<div class="rc-prog reveal">' + rc.list.map(function (x, i) { return '<i class="' + (i < rc.i ? "done" : i === rc.i ? "on" : "") + '"></i>'; }).join("") + "</div>" +
      '<article class="rc reveal" style="--i:1">' +
      '<div class="stagebox"><div class="niche" id="rcstage"></div><span class="pour-cap" id="rccap"></span></div>' +
      '<p class="rc-eye">' + esc(t("recall")) + "</p>" +
      '<div class="rc-q"><div class="iname"><h3>' + esc(L(it)) + "</h3>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>" +
      '<p class="rc-ask">' + esc(t(it.tea ? "rcAskTea" : it.y ? "rcAskMl" : "rcAsk", n)) + '</p><ul class="rc-slots" aria-hidden="true">' + slots + "</ul>" +
      '<button class="btn btn-primary btn-block" data-act="rcShow">' + I("eye") + esc(t("rcShow")) + "</button></div>" +
      '<div class="rc-a" hidden>' + itemDetailsHTML(it) +
      '<small class="rc-why">' + esc(t("rcWhy")) + "</small>" +
      '<div class="rc-rate"><p>' + esc(t("rcHow")) + '</p><div class="rc-btns">' +
      '<button class="rc-b bad" data-act="rcRate" data-g="0">' + I("xBold") + "<span>" + esc(t("rc0")) + "</span></button>" +
      '<button class="rc-b mid" data-act="rcRate" data-g="1">' + I("retry") + "<span>" + esc(t("rc1")) + "</span></button>" +
      '<button class="rc-b ok" data-act="rcRate" data-g="2">' + I("check") + "<span>" + esc(t("rc2")) + "</span></button></div>" +
      "</div></div></article>";
  }
  function mountRecall() {
    var rc = app.rc, host = $("#rcstage");
    if (!rc || !host) return;
    var it = N.BY_ID[rc.list[rc.i]];
    var st = new G.Stage(host, it, { zoom: false, onPour: function (k) { captionFor($("#rccap"), it, k); } });
    app.stages.push(st);
    app.rcStage = st;
  }

  /* ---------------- изучение ---------------- */
  function viewStudy(id) {
    var s = N.SEC[id];
    var h = '<div class="study-top reveal"><button class="back" data-act="section" data-id="' + id + '">' + I("arrowLeft") + "<span>" + esc(L(s)) + '</span></button><span class="study-count"><b id="scur">1</b> / ' + s.items.length + "</span></div>";
    h += '<div class="study-track reveal" style="--i:1" id="strack">';
    s.items.forEach(function (it, i) {
      h += '<article class="scard' + (i ? "" : " active") + '" data-i="' + i + '">' + stageBox(it) + itemDetailsHTML(it) + "</article>";
    });
    h += "</div>";
    h += '<div class="study-nav reveal" style="--i:2"><button class="icon-btn" data-act="sprev" aria-label="' + esc(t("prev")) + '">' + I("arrowLeft") + '</button><div class="segs" id="sdots">' +
      s.items.map(function (x, i) { return '<i class="' + (i ? "" : "on") + '"></i>'; }).join("") +
      '</div><button class="icon-btn" data-act="snext" aria-label="' + esc(t("nextCard")) + '">' + I("arrowRight") + "</button></div>";
    h += '<button class="btn btn-primary btn-block reveal" style="--i:3" data-act="' + (hasBuild(s) ? "build" : "train") + '" data-id="' + id + '">' + esc(hasBuild(s) ? t("checkBuild") : t("checkYourself")) + GO() + "</button>";
    return h;
  }
  function mountStudy() {
    var track = $("#strack");
    if (!track) return;
    var cards = $$(".scard", track);
    var activate = function (i) {
      if (app.studyIdx === i) return;
      if (app.studyIdx >= 0 && cards[app.studyIdx]) stopIn($(".stagebox", cards[app.studyIdx]));
      app.studyIdx = i;
      cards.forEach(function (c, k) { c.classList.toggle("active", k === i); });
      $$("#sdots i").forEach(function (d, k) { d.classList.toggle("on", k <= i); });
      var cur = $("#scur"); if (cur) cur.textContent = i + 1;
      app.studyStage = playIn($(".stagebox", cards[i]), 1.5);
    };
    app.studyIdx = -1;
    app.io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { if (en.isIntersecting && en.intersectionRatio > 0.6) activate(+en.target.dataset.i); });
    }, { root: track, threshold: [0.6] });
    cards.forEach(function (c) { app.io.observe(c); });
    setTimeout(function () { if (app.studyIdx < 0 && $("#strack") === track) activate(0); }, 350);
  }
  function studyGo(d) {
    var track = $("#strack");
    if (!track) return;
    var cards = $$(".scard", track);
    var c = cards[Math.max(0, Math.min(cards.length - 1, (app.studyIdx < 0 ? 0 : app.studyIdx) + d))];
    track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.clientWidth) / 2, behavior: G.REDUCE ? "auto" : "smooth" });
  }

  /* ---------------- лист позиции ---------------- */
  function openItem(id) {
    var it = N.BY_ID[id];
    openSheet('<div class="isheet">' + stageBox(it) + '<div class="isheet-body">' + itemDetailsHTML(it) +
      '<button class="btn btn-primary btn-block" data-act="practiceItem" data-id="' + id + '">' + esc(t("practiceThis")) + GO() + "</button></div></div>", "", { dismissable: true });
    var box = $(".sheet .stagebox");
    setTimeout(function () { if (app.sheet && box.isConnected) app.sheetStage = playIn(box, 1.4); }, 380);
  }

  /* ---------------- квиз ---------------- */
  function startSession(cfg) {
    if (cfg.mode === "final" && !cfg.named) return askName();
    var s = E.createSession(cfg);
    if (!s.plan.length && cfg.mode === "build") s = E.createSession(Object.assign({}, cfg, { mode: "train" }));
    if (!s.plan.length) return;
    app.session = s;
    app.result = null;
    app.q = E.current(s);
    Snd.ac();
    go("#/quiz");
  }
  function viewQuiz() {
    return '<section class="quiz"><div class="qbar"><button class="icon-btn" data-act="quit" aria-label="' + esc(t("quitYes")) + '">' + I("x") + "</button>" +
      '<div class="mq"><i id="qbar"></i></div><span class="qcount" id="qcount"></span><span class="qstreak zero" id="qstreak" aria-label="' + esc(t("streak")) + '">' + I("fire") + "<b>0</b></span></div>" +
      '<div class="quiz-inner"><div class="qstage" id="qstage"></div></div></section>';
  }
  function updateQuizTop(pop) {
    var s = app.session;
    if (!s) return;
    var total = s.plan.length, done = s.idx + (app.q && app.q.ui.answered ? 1 : 0);
    var bar = $("#qbar"); if (bar) bar.style.width = (done / total * 100).toFixed(1) + "%";
    var c = $("#qcount"); if (c) c.textContent = Math.min(total, s.idx + 1) + "/" + total;
    if (s.cfg.mode === "endless") {
      var an = s.answers.length, okN = s.answers.filter(function (x) { return x.ui.ok; }).length;
      if (bar) bar.style.width = (s.streak ? ((s.streak % 10) || 10) * 10 : 0) + "%";
      if (c) c.textContent = "№ " + (an + (app.q && !app.q.ui.answered ? 1 : 0)) + (an ? " · " + Math.round(okN / an * 100) + "%" : "");
    }
    var st = $("#qstreak");
    if (st) {
      st.querySelector("b").textContent = s.streak;
      st.classList.toggle("zero", !s.streak);
      if (pop && s.streak) { st.classList.remove("pop"); void st.offsetWidth; st.classList.add("pop"); }
    }
  }

  function optLabel(o) {
    switch (o.k) {
      case "ing": return { main: ingMain(o.v), sub: ingSub(o.v), c: N.ING[o.v].c };
      case "drink": case "tea": { var d = N.BY_ID[o.v]; return { main: L(d), sub: subOf(d) }; }
      case "text": return { main: L(o.v), sub: app.lang === "uz" && o.v.ru !== o.v.uz && o.v.ru.length < 40 ? o.v.ru : "" };
      case "num": return { main: fmtNum(o.v), unit: o.u === "g" ? t("gr") : t("ml") };
      case "yes": return { main: t("yesHas") };
      case "no": return { main: t("noHas") };
    }
    return { main: "?" };
  }
  function optText(o) { var l = optLabel(o); return l.main + (l.unit ? " " + l.unit : ""); }
  function optById(q, id) { return q.options.filter(function (o) { return o.id === id; })[0]; }

  function promptHTML(q) {
    var it = q.item ? N.BY_ID[q.item] : null, dn = it ? hl(L(it)) : "";
    switch (q.type) {
      case "pickDrink": return t("p_pickDrink");
      case "hasIngredient": return t("p_hasIngredient", dn);
      case "notIngredient": return t("p_notIngredient", dn);
      case "multi": return t("p_multi", dn);
      case "where": return t("p_where", hl(ingMain(q.data.key)));
      case "tf": return t("p_tf", dn, hl(ingMain(q.data.key)));
      case "mlOf": return t("p_mlOf", dn, hl(ingMain(q.data.key)));
      case "yieldOf": return t("p_yieldOf", dn);
      case "mostOf": return t("p_mostOf", dn);
      case "whichMl": return t("p_whichMl", dn, fmtNum(q.data.value));
      case "teaByDesc": return t("p_teaByDesc");
      case "teaType": return t("p_teaType", dn);
      case "teaGrams": return t("p_teaGrams", dn);
      case "teaNotes": return t("p_teaNotes", dn);
      case "teaDecaf": return t("p_teaDecaf");
      case "teaHerbal": return t("p_teaHerbal");
      case "build": return (q.sec === "sig" || q.sec === "cls" || q.sec === "rb" ? t("buildOverCocktail") : t("buildOverDrink")) + ": " + dn;
    }
    return "";
  }

  function questionHTML(q) {
    var it = q.item ? N.BY_ID[q.item] : null, sec = q.sec ? N.SEC[q.sec] : null;
    var over = '<div class="q-over"><span class="label">' + esc(t("q_" + q.type)) + "</span>" + (sec ? '<span class="sec">' + esc(L(sec)) + "</span>" : "") + "</div>";
    if (q.type === "intro") {
      return '<div class="qcard intro-card">' + over + stageBox(it) + '<div class="intro-body">' + itemDetailsHTML(it) + '<p class="intro-tip">' + I("eye") + "<span>" + esc(t(it.tea ? "introTipTea" : "introTip")) + "</span></p></div></div>" +
        '<div class="q-actions"><button class="btn btn-primary" data-act="introNext">' + esc(t("introNext")) + GO() + "</button></div>";
    }
    if (q.mode === "build") return buildHTML(q, it, over);
    /* бокал рядом с вопросом: название связывается с видом. Не показываем там, где он выдал бы ответ, и на экзамене */
    var vis = it && !q.exam && ["pickDrink", "teaByDesc", "where", "teaDecaf"].indexOf(q.type) < 0;
    var h = '<div class="qcard">' + over + (vis
      ? '<div class="q-top"><h2 class="q-prompt">' + promptHTML(q) + '</h2><div class="q-glass" aria-hidden="true">' + G.mini(it) + "</div></div>"
      : '<h2 class="q-prompt">' + promptHTML(q) + "</h2>");
    if (q.type === "pickDrink") {
      h += '<div class="q-recipe">' + it.ing.map(function (e) { return '<span style="--c:' + N.ING[e.k].c + '">' + (q.exam ? "" : "<i></i>") + esc(ingMain(e.k)) + "</span>"; }).join("") + "</div>";
    }
    if (q.type === "teaByDesc") h += '<blockquote class="q-quote">' + esc(L(it.desc)) + "</blockquote>";
    if (q.mode === "multi") h += '<p class="q-sub">' + esc(t("severalAnswers")) + "</p>";
    var cls = q.type === "tf" ? "tf" : q.options[0] && q.options[0].k === "num" ? "num" : "";
    h += '<div class="opts ' + cls + '" role="group">';
    q.options.forEach(function (o, i) {
      var l = optLabel(o), sw = l.c && !q.exam;
      h += '<button class="opt" data-act="opt" data-o="' + o.id + '">' +
        '<span class="key"><span class="k">' + GREEK[i] + "</span>" + I("check", "i-ok") + I("xBold", "i-bad") + "</span>" +
        '<span class="txt">' + esc(l.main) + (l.unit ? "<small>" + esc(l.unit) + "</small>" : "") + (l.sub ? "<small>" + esc(l.sub) + "</small>" : "") + "</span>" +
        (sw ? '<span class="sw" style="--c:' + l.c + '"></span>' : "<span></span>") + "</button>";
    });
    h += "</div></div>";
    if (q.mode === "multi") h += '<div class="q-actions"><button class="btn btn-primary" data-act="mcheck" disabled>' + esc(t("check")) + GO() + "</button></div>";
    return h;
  }

  function buildHTML(q, it, over) {
    var n = q.correct.length, sub = subOf(it), dots = "";
    for (var i = 0; i < n; i++) dots += "<i></i>";
    var h = '<div class="qcard build"><div class="bstage-wrap"><div class="bstage"><div class="niche" id="bstage"></div>' +
      (q.exam ? "" : '<div class="bmeta"><span class="bcount"><span id="bcount">0</span><small>/' + n + '</small></span><span class="bsegs" id="bdots">' + dots + "</span></div>") +
      '<span class="pour-cap" id="bcap"></span><span class="ready" id="bready"></span></div></div>' +
      '<div class="bhead">' + over + "<h2>" + esc(L(it)) + "</h2>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</div>" +
      '<p class="bhint" id="bhint">' + esc(q.exam ? t("buildHintExam") : t("buildHintTrain", n)) + '</p><div class="chips">';
    q.options.forEach(function (o) {
      var ing = N.ING[o.v], sb = ingSub(o.v);
      h += '<button class="chip' + (q.exam ? " noc" : "") + '" data-act="chip" data-o="' + o.id + '" style="--c:' + ing.c + '">' + (q.exam ? "" : '<span class="sw"></span>') +
        '<span class="lbl">' + esc(ingMain(o.v)) + (sb ? "<small>" + esc(sb) + "</small>" : "") + "</span>" + I("check", "st i-ok") + I("xBold", "st i-bad") + "</button>";
    });
    h += "</div></div>";
    h += '<div class="q-actions">' + (q.exam
      ? '<button class="btn btn-primary" data-act="bpour" disabled>' + I("drop") + esc(t("pour")) + "</button>"
      : '<button class="btn btn-line" data-act="bhint">' + I("bulb") + esc(t("hint")) + "</button>") + "</div>";
    return h;
  }

  function showQuestion(q, opts) {
    opts = opts || {};
    var stage = $("#qstage");
    if (!stage || !q) return;
    app.q = q;
    destroyStages();
    stage.innerHTML = questionHTML(q);
    $(".quiz").classList.toggle("is-build", q.mode === "build");
    var card = $(".qcard", stage);
    if (card && (!opts.restore || opts.first)) card.classList.add("enter");
    updateQuizTop();
    if (!opts.restore) window.scrollTo(0, 0);
    if (q.mode === "build") mountBuild(q);
    if (q.type === "intro") {
      E.markSeen(q.item);
      var ibox = $(".stagebox", stage);
      setTimeout(function () { if (app.q === q && ibox.isConnected) playIn(ibox, 1.25); }, opts.restore ? 0 : 320);
    }
    if (opts.restore) {
      if (q.mode !== "build") {
        if (q.ui.answered) applyAnswerMarks(q);
        else if (q.mode === "multi") {
          q.ui.sel.forEach(function (id) { var b = $('.opt[data-o="' + id + '"]'); if (b) b.classList.add("sel"); });
          updateMultiBtn(q);
        }
      }
      if (q.ui.answered) showFeedback(q);
    }
  }

  /* --- одиночный и множественный выбор --- */
  function onOpt(el) {
    var q = app.q;
    if (!q || q.ui.answered) return;
    var oid = el.dataset.o;
    if (q.mode === "multi") {
      var i = q.ui.sel.indexOf(oid);
      if (i >= 0) q.ui.sel.splice(i, 1); else q.ui.sel.push(oid);
      el.classList.toggle("sel", i < 0);
      Snd.tick(); haptic(6);
      updateMultiBtn(q);
      return;
    }
    q.ui.sel = [oid];
    var ok = q.correct.indexOf(oid) >= 0;
    E.answer(app.session, q, ok, detailFor(q, q.ui.sel));
    applyAnswerMarks(q);
    feedbackFX(ok);
    setTimeout(function () { showFeedback(q); }, ok ? 480 : 780);
  }
  function updateMultiBtn(q) {
    var b = $('[data-act="mcheck"]');
    if (!b) return;
    b.disabled = !q.ui.sel.length;
    b.innerHTML = esc(t("check")) + (q.ui.sel.length ? " (" + q.ui.sel.length + ")" : "") + GO();
  }
  function onMultiCheck() {
    var q = app.q;
    if (!q || q.ui.answered || !q.ui.sel.length) return;
    var ok = sameSet(q.ui.sel, q.correct);
    E.answer(app.session, q, ok, detailFor(q, q.ui.sel));
    applyAnswerMarks(q);
    var b = $('[data-act="mcheck"]'); if (b) b.disabled = true;
    feedbackFX(ok);
    setTimeout(function () { showFeedback(q); }, ok ? 480 : 820);
  }
  function detailFor(q, sel) {
    var S = {}, C = {};
    sel.forEach(function (x) { S[x] = 1; });
    q.correct.forEach(function (x) { C[x] = 1; });
    var picked = q.options.filter(function (o) { return S[o.id] && !C[o.id]; }).map(function (o) { return { k: o.k, v: o.v }; });
    var missed = q.options.filter(function (o) { return C[o.id] && !S[o.id]; }).map(function (o) { return { k: o.k, v: o.v }; });
    if (q.type === "notIngredient") { missed = picked; picked = []; }
    if (q.type === "tf") {
      picked = []; missed = [];
      var saidYes = S.o0;
      if (saidYes && !q.data.truth) picked = [{ k: "ing", v: q.data.key }];
      if (!saidYes && q.data.truth) missed = [{ k: "ing", v: q.data.key }];
    }
    if (q.type === "pickDrink" || q.type === "teaByDesc") missed = [];
    var d = { picked: picked, missed: missed };
    if (q.type === "where" || q.type === "teaDecaf") {
      d.correctItems = q.options.filter(function (o) { return C[o.id]; }).map(function (o) { return o.v; });
      d.wrongItems = picked.concat(missed).map(function (x) { return x.v; });
    }
    return d;
  }
  function applyAnswerMarks(q) {
    var S = {}, C = {};
    q.ui.sel.forEach(function (x) { S[x] = 1; });
    q.correct.forEach(function (x) { C[x] = 1; });
    $$("#qstage .opt").forEach(function (b) {
      var id = b.dataset.o;
      b.disabled = true;
      b.classList.remove("sel");
      if (C[id] && S[id]) b.classList.add("ok");
      else if (!C[id] && S[id]) b.classList.add("bad");
      else if (C[id]) b.classList.add(q.mode === "multi" ? "miss" : "ok");
      else b.classList.add("dim");
    });
  }
  function feedbackFX(ok) {
    if (ok) { Snd.correct(); haptic(14); }
    else { Snd.wrong(); haptic([30, 40, 30]); }
    updateQuizTop(true);
  }

  /* --- конструктор --- */
  function mountBuild(q) {
    var it = N.BY_ID[q.item], host = $("#bstage"), cap = $("#bcap");
    var st = new G.Stage(host, it, { onPour: function (k) { if (!q.exam) captionFor(cap, it, k); } });
    app.stages.push(st);
    app.bstage = st;
    app.bpending = 0;
    var keys = q.ui.poured.map(function (id) { return optById(q, id).v; });
    if (keys.length || q.ui.answered) {
      st.fill(keys, q.ui.answered ? (q.ui.ok || !q.exam ? true : "fail") : false);
      markChips(q);
      if (q.ui.answered) setReady(q, true);
    }
    if (!q.exam) updateBuildCount(q);
    else { var b = $('[data-act="bpour"]'); if (b) b.disabled = !q.ui.sel.length || q.ui.answered; }
  }
  function markChips(q) {
    var C = {}, S = {};
    q.correct.forEach(function (x) { C[x] = 1; });
    (q.exam ? q.ui.sel : q.ui.poured).forEach(function (x) { S[x] = 1; });
    $$("#qstage .chip").forEach(function (c) {
      var id = c.dataset.o;
      c.classList.remove("sel", "poured", "wrong", "missed", "dim");
      if (q.exam && !q.ui.answered) { if (S[id]) c.classList.add("sel"); return; }
      if (!q.exam) {
        if (q.ui.poured.indexOf(id) >= 0) { c.classList.add("poured"); c.disabled = true; }
        if (q.ui.wrong.indexOf(id) >= 0) { c.classList.add("wrong"); c.disabled = true; }
        if (q.ui.answered && !C[id] && q.ui.wrong.indexOf(id) < 0) { c.classList.add("dim"); c.disabled = true; }
        return;
      }
      c.disabled = true;
      if (C[id] && S[id]) c.classList.add("poured");
      else if (!C[id] && S[id]) c.classList.add("wrong");
      else if (C[id]) c.classList.add("missed");
      else c.classList.add("dim");
    });
  }
  function updateBuildCount(q) {
    var k = q.ui.poured.length;
    var c = $("#bcount"); if (c) c.textContent = k;
    $$("#bdots i").forEach(function (d, i) { d.classList.toggle("on", i < k); });
  }
  function setReady(q, instant) {
    var r = $("#bready"), cap = $("#bcap");
    if (!r) return;
    if (cap) cap.classList.remove("on");
    var ok = q.exam ? q.ui.ok : true;
    r.innerHTML = I(ok ? "check" : "xBold") + esc(ok ? t("ready", L(N.BY_ID[q.item])) : t("mixFail"));
    r.classList.toggle("fail", !ok);
    if (instant) r.classList.add("on");
    else requestAnimationFrame(function () { r.classList.add("on"); });
  }
  function onChip(el) {
    var q = app.q;
    if (!q || q.ui.answered || !app.bstage) return;
    var oid = el.dataset.o, o = optById(q, oid), st = app.bstage;
    if (q.exam) {
      var i = q.ui.sel.indexOf(oid);
      if (i >= 0) q.ui.sel.splice(i, 1); else q.ui.sel.push(oid);
      el.classList.toggle("sel", i < 0);
      Snd.tick(); haptic(6);
      var b = $('[data-act="bpour"]');
      if (b) { b.disabled = !q.ui.sel.length; b.innerHTML = I("drop") + esc(t("pour")) + (q.ui.sel.length ? " (" + q.ui.sel.length + ")" : ""); }
      return;
    }
    if (q.ui.poured.indexOf(oid) >= 0 || q.ui.wrong.indexOf(oid) >= 0) return;
    if (q.correct.indexOf(oid) >= 0) {
      q.ui.poured.push(oid);
      el.classList.add("poured"); el.disabled = true;
      updateBuildCount(q);
      app.bpending++;
      st.speed = app.bpending > 2 ? 2.2 : app.bpending > 1 ? 1.6 : 1.1;
      st.pour(o.v).then(function () { app.bpending--; });
      haptic(10);
      if (q.ui.poured.length === q.correct.length) finishBuildTrain(q);
    } else {
      q.ui.wrong.push(oid);
      q.ui.mistakes++;
      el.classList.add("wrong"); el.disabled = true;
      st.reject();
      captionWrong($("#bcap"), N.BY_ID[q.item], o.v);
      Snd.wrong(); haptic([30, 40, 30]);
    }
  }
  function finishBuildTrain(q) {
    var ok = q.ui.mistakes === 0 && !q.ui.hints;
    E.answer(app.session, q, ok, {
      picked: q.ui.wrong.map(function (id) { return { k: "ing", v: optById(q, id).v }; }),
      missed: (q.ui.hinted || []).map(function (id) { return { k: "ing", v: optById(q, id).v }; })
    });
    q.ui.sel = q.ui.poured.slice();
    var bh = $('[data-act="bhint"]'); if (bh) bh.disabled = true;
    var st = app.bstage;
    st.complete(true).then(function () {
      if (app.q !== q || st.dead) return;
      markChips(q);
      setReady(q);
      updateQuizTop(ok);
      if (ok) haptic(16);
      setTimeout(function () { if (app.q === q) showFeedback(q); }, 750);
    });
  }
  function onBuildPour() {
    var q = app.q;
    if (!q || q.ui.answered || !q.ui.sel.length || !app.bstage) return;
    var sel = q.ui.sel.slice(), ok = sameSet(sel, q.correct);
    E.answer(app.session, q, ok, detailFor(q, sel));
    q.ui.poured = sel.slice();
    $$("#qstage .chip").forEach(function (c) { c.disabled = true; });
    var b = $('[data-act="bpour"]'); if (b) b.disabled = true;
    var st = app.bstage;
    window.scrollTo({ top: 0, behavior: G.REDUCE ? "auto" : "smooth" });
    sel.forEach(function (oid) { st.pour(optById(q, oid).v, { fast: true }); });
    st.complete(ok).then(function () {
      if (app.q !== q || st.dead) return;
      markChips(q);
      setReady(q);
      feedbackFX(ok);
      setTimeout(function () { if (app.q === q) showFeedback(q); }, 800);
    });
  }
  function onHint() {
    var q = app.q;
    if (!q || q.ui.answered) return;
    var rest = q.correct.filter(function (id) { return q.ui.poured.indexOf(id) < 0 && (q.ui.hinted || []).indexOf(id) < 0; });
    if (!rest.length) rest = q.correct.filter(function (id) { return q.ui.poured.indexOf(id) < 0; });
    if (!rest.length) return;
    var oid = rest[Math.floor(Math.random() * rest.length)];
    q.ui.hints++;
    q.ui.hinted = (q.ui.hinted || []).concat([oid]);
    var el = $('.chip[data-o="' + oid + '"]');
    if (el) { el.classList.remove("hint"); void el.offsetWidth; el.classList.add("hint"); el.scrollIntoView({ block: "center", behavior: G.REDUCE ? "auto" : "smooth" }); }
    var h = $("#bhint");
    if (h) { h.textContent = t("hintNote"); h.classList.add("warn"); }
    Snd.tick();
  }

  /* --- разбор ответа --- */
  function fbRecipeCard(it, marks) {
    return '<div class="fb-card"><h4>' + esc(L(it)) + (it.y ? "<span>" + t("yield") + " " + it.y + " " + t("ml") + "</span>" : "") + "</h4>" + recipeHTML(it, marks) + "</div>";
  }
  function fbTeaCard(it) {
    return '<div class="fb-card"><h4>' + esc(L(it)) + "<span>" + it.gr + " " + t("gr") + (it.decaf ? ", " + t("decaf").toLowerCase() : "") + "</span></h4>" +
      '<p class="fb-line">' + esc(L(it.type)) + ". " + esc(L(it.desc)) + "</p>" + teaNotesHTML(it) + "</div>";
  }
  function marksFor(q) {
    var miss = {}, extra = [], d = q.ui.detail || {};
    (d.missed || []).forEach(function (x) { if (x.k === "ing") miss[x.v] = 1; });
    (d.picked || []).forEach(function (x) { if (x.k === "ing") extra.push(x.v); });
    return { missed: miss, extra: extra };
  }
  function feedbackBody(q) {
    var it = q.item ? N.BY_ID[q.item] : null, ok = q.ui.ok, h = "";
    var nm = it ? "<b>" + esc(L(it)) + "</b>" : "";
    var sel = q.ui.sel.map(function (id) { return optById(q, id); }).filter(Boolean);
    var corr = q.correct.map(function (id) { return optById(q, id); });
    var line = function (s) { h += '<p class="fb-line">' + s + "</p>"; };
    var ansWas = function () {
      if (ok || !sel.length) return "";
      return '<br><span class="muted">' + esc(t("yourAnswer")) + ':</span> <span class="was">' + esc(optText(sel[0])) + "</span>";
    };
    var key = q.data && q.data.key ? '<b class="ans">' + esc(ingMain(q.data.key)) + "</b>" : "";
    switch (q.type) {
      case "pickDrink":
        line(ok ? t("x_isDrink", nm) : esc(t("correctAnswer")) + ': <b class="ans">' + esc(L(it)) + "</b>" + ansWas());
        h += fbRecipeCard(it); break;
      case "hasIngredient":
        line(t("x_has", nm, key) + (ok ? "" : " " + t("x_hasNot", nm, '<span class="was">' + esc(optText(sel[0])) + "</span>")));
        h += fbRecipeCard(it); break;
      case "notIngredient":
        line(t("x_hasNot", nm, key) + (ok ? "" : " " + t("x_has", nm, "<b>" + esc(optText(sel[0])) + "</b>")));
        h += fbRecipeCard(it); break;
      case "tf":
        line(q.data.truth ? t("x_has", nm, key) : t("x_hasNot", nm, key));
        h += fbRecipeCard(it); break;
      case "multi": case "build":
        h += fbRecipeCard(it, marksFor(q)); break;
      case "where":
        line(t("x_where", "<b>" + esc(ingMain(q.data.key)) + "</b>"));
        h += '<div class="fb-drinks">' + corr.map(function (o) { return '<span class="tag ok">' + esc(L(N.BY_ID[o.v])) + "</span>"; }).join("") + "</div>";
        break;
      case "mlOf": case "mostOf": case "whichMl":
        line(t("x_ml", nm, "<b>" + esc(ingMain(q.data.key)) + "</b>", '<b class="ans">' + fmtNum(q.data.value) + " " + t("ml") + "</b>") + ansWas());
        h += fbRecipeCard(it); break;
      case "yieldOf":
        line(t("x_yield", nm, '<b class="ans">' + it.y + " " + t("ml") + "</b>") + ansWas());
        h += fbRecipeCard(it); break;
      case "teaByDesc": case "teaType": case "teaGrams": case "teaNotes":
        if (!ok) line(esc(t("correctAnswer")) + ': <b class="ans">' + esc(optText(corr[0])) + "</b>" + ansWas());
        h += fbTeaCard(it); break;
      case "teaDecaf":
        line(esc(t("x_decaf")));
        break;
      case "teaHerbal": {
        var mm = {}, ex = [];
        q.options.forEach(function (o) {
          var inC = q.correct.indexOf(o.id) >= 0, inS = q.ui.sel.indexOf(o.id) >= 0;
          if (inC && !inS) mm[N.HERBAL.indexOf(o.v)] = 1;
          if (!inC && inS) ex.push(o.v);
        });
        h += '<div class="fb-card"><h4>' + esc(L(it)) + "</h4>" + herbalHTML({ missed: mm, extra: ex }) + "</div>";
        break;
      }
    }
    if (!q.exam && it && it.hook && q.type !== "where" && q.type !== "teaDecaf") h += hookHTML(it);
    return h;
  }
  function showFeedback(q) {
    if (app.q !== q || !q.ui.answered) return;
    var ok = q.ui.ok, s = app.session;
    var words = N.T[ok ? "okWords" : "badWords"][app.lang];
    if (q.ui.word == null) q.ui.word = Math.floor(Math.random() * 10);
    var title = words[q.ui.word % words.length];
    var last = s.idx >= s.plan.length - 1;
    var html = '<div class="fb-head"><div class="fb-ico">' + I(ok ? "check" : "xBold") + '</div><div><span class="fb-word">' + (ok ? "ΕΥΓΕ" : "ΠΑΛΙ") + '</span><h3 class="fb-title">' + esc(title) + "</h3></div></div>" +
      '<div class="fb-body">' + feedbackBody(q) + "</div>" +
      '<button class="btn btn-primary btn-block" data-act="next">' + esc(last ? t("toResults") : t("next")) + GO() + "</button>" +
      (s.cfg.mode === "endless" ? '<button class="link fb-stop" data-act="endFinish">' + esc(t("endlessStop")) + "</button>" : "");
    openSheet(html, ok ? "ok" : "bad", { light: true });
    var live = $("#live"); if (live) live.textContent = title;
  }
  function onNext() {
    var s = app.session;
    if (!s) return;
    closeSheet();
    var nq = E.advance(s);
    if (!nq) return finishSession();
    var card = $("#qstage .qcard");
    if (card && !G.REDUCE) {
      card.classList.add("leave");
      setTimeout(function () { if (app.session === s) showQuestion(nq); }, 230);
    } else showQuestion(nq);
  }
  function onIntroNext() {
    var s = app.session, q = app.q;
    if (!s || !q || q.type !== "intro") return;
    var nq = E.advance(s);
    if (!nq) return finishSession();
    var card = $("#qstage .qcard");
    if (card && !G.REDUCE) {
      card.classList.add("leave");
      setTimeout(function () { if (app.session === s) showQuestion(nq); }, 230);
    } else showQuestion(nq);
  }
  function fmtDur(ms) {
    var m = Math.max(1, Math.round(ms / 60000));
    if (m < 60) return t("durMin", m);
    if (m < 60 * 36) return t("durHour", Math.round(m / 60));
    return t("durDay", Math.round(m / 1440));
  }
  function finishSession() {
    app.result = E.finish(app.session);
    app.q = null;
    go("#/results");
  }

  /* ---------------- результаты ---------------- */
  function modeLabel(cfg) {
    var sec = cfg.sec ? L(N.SEC[cfg.sec]) + ". " : "";
    switch (cfg.mode) {
      case "train": return sec + t("train");
      case "build": return sec + t("buildMode");
      case "exam": return sec + t("exam");
      case "final": return t("finalMode");
      case "expert": return t("expertMode");
      case "errors": return t("errorsMode");
      case "retry": return t("retryErrors");
      case "smart": return t("smartTitle");
      case "endless": return t("endlessMode");
      case "item": return L(N.BY_ID[cfg.item]);
    }
    return "";
  }
  function correctText(q) {
    if (q.type === "tf") {
      var it = N.BY_ID[q.item];
      return q.data.truth ? t("x_has", L(it), ingMain(q.data.key)) : t("x_hasNot", L(it), ingMain(q.data.key));
    }
    return q.correct.map(function (id) { return optText(optById(q, id)); }).join(", ");
  }
  function yourText(q) {
    if (q.mode === "build" && !q.exam) {
      var w = q.ui.wrong.map(function (id) { return optText(optById(q, id)); });
      return w.length ? t("extra") + ": " + w.join(", ") : t("hint");
    }
    if (q.mode === "multi" || q.mode === "build") {
      var parts = [];
      var ex = q.ui.sel.filter(function (id) { return q.correct.indexOf(id) < 0; }).map(function (id) { return optText(optById(q, id)); });
      var ms = q.correct.filter(function (id) { return q.ui.sel.indexOf(id) < 0; }).map(function (id) { return optText(optById(q, id)); });
      if (ex.length) parts.push(t("extra") + ": " + ex.join(", "));
      if (ms.length) parts.push(t("missed") + ": " + ms.join(", "));
      return parts.join("; ");
    }
    return q.ui.sel.map(function (id) { return optText(optById(q, id)); }).join(", ");
  }
  function plainPrompt(q) {
    var tmp = document.createElement("div");
    tmp.innerHTML = promptHTML(q);
    return tmp.textContent;
  }
  function viewResults() {
    var r = app.result, cfg = app.session.cfg;
    var grade = r.pct >= 90 ? "A" : r.pct >= 70 ? "B" : "C";
    var h = '<section class="results"><p class="res-mode reveal">' + esc(modeLabel(cfg)) + "</p>" +
      '<div class="res-score" aria-label="' + r.pct + '%"><span class="ln"><span class="d-xl tnum" data-count="' + r.pct + '">0</span></span><sup class="reveal" style="--i:3">%</sup></div>' +
      '<div class="reveal" style="--i:2"><h1 class="res-title">' + esc(t("grade" + grade)) + '</h1><p class="res-text">' + esc(t("grade" + grade + "Text")) + "</p></div>" +
      '<div class="stats reveal" style="--i:3"><div class="stat"><b>' + r.correct + "/" + r.total + "</b><span>" + esc(t("correctCount")) + '</span></div><div class="stat"><b>' + r.best + "</b><span>" + esc(t("bestStreak")) + '</span></div><div class="stat"><b>' + fmtTime(r.time) + "</b><span>" + esc(t("timeSpent")) + "</span></div></div>";
    var ns = E.nextStep();
    if (ns.due || ns.wait) h += '<p class="res-next reveal" style="--i:4">' + I("retry") + "<span>" + esc(ns.due ? t("comeNow", ns.due) : t("comeBack", fmtDur(ns.wait))) + "</span></p>";
    h += '<div class="res-actions reveal" style="--i:4">' +
      (r.wrong.length ? '<button class="btn btn-primary" data-act="retryWrong">' + I("retry") + esc(t("retryErrors")) + "</button>" : "") +
      '<button class="btn ' + (r.wrong.length ? "btn-line" : "btn-primary") + '" data-act="again">' + esc(t("again")) + "</button>" +
      '<button class="btn btn-line" data-act="home">' + esc(t("home")) + "</button></div>";
    h += '<div class="side">';
    if (cfg.mode === "final") {
      h += '<div class="cert reveal" style="--i:5"><span class="label">Nika. ' + esc(t("brandSub")) + '</span><div class="cert-name">' + esc(Store.d.name || "") + '</div><div class="cert-meta">' + esc(t("certText")) + '</div><div class="cert-row"><span class="cert-score">' + r.pct + "%</span><small>" +
        new Date().toLocaleDateString(app.lang === "uz" ? "uz-UZ" : "ru-RU") + "<br>" + esc(t("certScreen")) + "</small></div></div>";
    }
    h += '<div class="review reveal" style="--i:6"><h3>' + esc(t("review")) + "</h3>";
    if (!r.wrong.length) h += '<div class="rv"><p class="muted">' + esc(t("noMistakes")) + "</p></div>";
    var seen = {};
    r.wrong.forEach(function (q) {
      var key = q.type + q.item + (q.data.key || "");
      if (seen[key]) return;
      seen[key] = 1;
      var yt = yourText(q);
      h += '<div class="rv"><div class="q">' + esc(plainPrompt(q)) + '</div><div class="a">' + esc(t("correctAnswer")) + ': <span class="ans">' + esc(correctText(q)) + "</span>" +
        (yt ? '<br><span class="was">' + esc(yt) + "</span>" : "") + "</div></div>";
    });
    return h + "</div></div></section>";
  }
  function mountResults() {
    var r = app.result;
    if (!r) return;
    if (r.pct >= 90) { if (!G.REDUCE) confetti(); setTimeout(function () { Snd.complete(); }, 500); }
  }
  function confetti() {
    var c = document.createElement("div"), h = "", col = ["#F1EEE8", "#3552F2", "#B4512C", "#8EA0FF"];
    c.className = "confetti";
    for (var i = 0; i < 40; i++) {
      h += '<i style="left:' + (Math.random() * 100).toFixed(1) + "%;background:" + col[i % 4] + ";--x:" + ((Math.random() * 2 - 1) * 120).toFixed(0) + "px;--r:" + (Math.random() * 720 - 360).toFixed(0) + "deg;--d:" + (2.4 + Math.random() * 2).toFixed(2) + "s;--dl:" + (Math.random() * 0.8).toFixed(2) + 's"></i>';
    }
    c.innerHTML = h;
    document.body.appendChild(c);
    setTimeout(function () { c.remove(); }, 6000);
  }

  /* ---------------- ошибки ---------------- */
  function viewErrors() {
    var errs = Store.d.errors;
    var ids = Object.keys(errs).filter(function (id) { return N.BY_ID[id]; }).sort(function (a, b) { return errs[b].n - errs[a].n || errs[b].t - errs[a].t; });
    var h = '<div class="sec-top reveal"><button class="back" data-act="home">' + I("arrowLeft") + "<span>" + esc(t("back")) + "</span></button></div>";
    if (!ids.length) {
      return h + '<div class="empty"><h1 class="d-l"><span class="ln"><span>' + esc(t("errorsEmptyTitle")) + '</span></span></h1><p class="reveal" style="--i:2">' + esc(t("errorsEmptyText")) + '</p><button class="btn btn-primary reveal" style="--i:3" data-act="smart">' + esc(t("ctaContinue")) + GO() + "</button></div>";
    }
    h += '<div class="page-head"><h1 class="d-l"><span class="ln"><span>' + esc(t("errorsScreenTitle")) + '</span></span></h1><p class="reveal" style="--i:2">' + esc(t("errorsScreenText")) + '</p></div><div class="err-list">';
    ids.forEach(function (id, i) {
      var e = errs[id], it = N.BY_ID[id], last = e.last || {}, ln = [];
      var conf = (last.picked || []).filter(function (x) { return x.k !== "ing" && x.k !== "yes" && x.k !== "no"; }).map(function (x) { return optText(x); });
      var extra = (last.picked || []).filter(function (x) { return x.k === "ing" && N.ING[x.v]; }).map(function (x) { return ingMain(x.v); });
      var forg = (last.missed || []).filter(function (x) { return x.k === "ing" && N.ING[x.v]; }).map(function (x) { return ingMain(x.v); });
      if (conf.length) ln.push("<span>" + esc(t("confuses")) + ":</span> " + esc(conf.join(", ")));
      if (forg.length) ln.push("<span>" + esc(t("forgets")) + ":</span> " + esc(forg.join(", ")));
      if (extra.length) ln.push("<span>" + esc(t("addsExtra")) + ":</span> " + esc(extra.join(", ")));
      h += '<button class="err reveal" style="--i:' + Math.min(16, 3 + i) + '" data-act="item" data-id="' + id + '">' + G.mini(it) + '<span><span class="n">' + esc(t("errTimes", e.n)) + "</span><b>" + esc(L(it)) + "</b>" + (ln.length ? "<p>" + ln.join("<br>") + "</p>" : "") + "</span></button>";
    });
    return h + '</div><div class="q-actions"><button class="btn btn-primary" data-act="startErrors">' + I("retry") + esc(t("startErrors")) + "</button></div>";
  }

  /* ---------------- карта бара: все напитки, состав, история для гостя ---------------- */
  var book = { q: "", test: false };
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, "е").replace(/[ʻ’`']/g, "'"); }
  function bookCard(it) {
    var sub = subOf(it), story = N.STORY && N.STORY[it.id];
    var meta = it.tea
      ? '<span class="tag">' + esc(L(it.type)) + '</span><span class="tag">' + it.gr + " " + t("gr") + " " + t("perServing") + "</span>" + (it.decaf ? '<span class="tag ok">' + t("decaf") + "</span>" : "")
      : (it.y ? '<span class="tag">' + t("yield") + " " + it.y + " " + t("ml") + "</span>" : "") + '<span class="tag">' + t("ingCount", it.keys.length) + "</span>";
    var body = it.tea ? '<p class="tea-desc">' + esc(L(it.desc)) + "</p>" + teaNotesHTML(it) : recipeHTML(it);
    var hay = it.ru + " " + it.uz + " " + (it.tea ? it.type.ru + " " + it.type.uz + " " + it.notes.ru + " " + it.notes.uz : it.keys.map(function (k) { return N.ING[k].ru + " " + N.ING[k].uz; }).join(" "));
    return '<article class="bk" data-hay="' + esc(norm(hay)) + '">' +
      '<button class="bk-glass" data-act="item" data-id="' + it.id + '" aria-label="' + esc(t("bookOpen") + ": " + L(it)) + '">' + G.mini(it) + "</button>" +
      '<div class="bk-head"><h3>' + esc(L(it)) + "</h3>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + '<div class="tags">' + meta + "</div></div>" +
      '<div class="bk-body"><div class="bk-hide">' + body +
      (story ? '<div class="bk-story"><span class="bk-story-h">' + I("book") + esc(t("bookStory")) + "</span><p>" + esc(L(story)) + "</p></div>" : "") +
      '</div><button class="bk-veil" data-act="bookReveal"><span>' + I("eye") + esc(t("bookVeil")) + "</span></button></div></article>";
  }
  function viewBook() {
    var h = '<div class="book' + (book.test ? " test" : "") + '"><div class="sec-top reveal"><button class="back" data-act="home">' + I("arrowLeft") + "<span>" + esc(t("back")) + "</span></button></div>" +
      '<div class="page-head"><h1 class="d-l"><span class="ln"><span>' + esc(t("bookTitle")) + '</span></span></h1><p class="reveal" style="--i:2">' + esc(t("bookLead", N.ALL.length)) + "</p></div>" +
      '<div class="bk-tools reveal" style="--i:3"><input class="field bk-search" id="bkq" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="' + esc(t("bookSearch")) + '" aria-label="' + esc(t("bookSearch")) + '">' +
      '<button class="bk-toggle" data-act="bookTest" aria-pressed="' + book.test + '">' + I("eye") + "<span>" + esc(t("bookTest")) + "</span></button></div>" +
      '<nav class="bk-nav reveal" style="--i:4" aria-label="' + esc(t("sections")) + '">';
    N.SECTIONS.forEach(function (s) { h += '<button data-act="bookJump" data-id="' + s.id + '"><b>' + s.num + "</b>" + esc(L(s)) + "</button>"; });
    h += '</nav><p class="bk-count" id="bkcount" aria-live="polite"></p>';
    N.SECTIONS.forEach(function (s, i) {
      h += '<section class="bk-sec' + (i < 2 ? " reveal" : "") + '" style="--i:' + (5 + i) + '" id="bk-' + s.id + '"><header><span class="bk-num">' + s.num + "</span><h2>" + esc(L(s)) + "</h2><span>" + esc(t("positions", s.items.length)) + '</span></header><div class="bk-grid">' +
        s.items.map(bookCard).join("") + "</div></section>";
    });
    return h + '<p class="bk-empty" hidden>' + esc(t("bookEmpty")) + '</p><p class="bk-note">' + esc(t("bookNote")) + "</p></div>";
  }
  function mountBook() {
    var inp = $("#bkq");
    if (!inp) return;
    inp.value = book.q;
    var apply = function () {
      var q = norm(inp.value.trim()), any = 0;
      book.q = inp.value;
      $$(".bk").forEach(function (c) { var ok = !q || c.dataset.hay.indexOf(q) >= 0; c.hidden = !ok; if (ok) any++; });
      $$(".bk-sec").forEach(function (s) { s.hidden = !$$(".bk:not([hidden])", s).length; });
      $(".bk-empty").hidden = !!any;
      $("#bkcount").textContent = q ? t("bookFound", any) : "";
    };
    inp.addEventListener("input", apply);
    apply();
  }

  /* ---------------- тур-знакомство: 6 шагов, можно пропустить ---------------- */
  var TOUR = [
    { demo: true },
    { sel: ".hero-cta .btn-primary", pad: 8 },
    { sel: ".hero-prog", pad: 10 },
    { sel: ".path", pad: 10 },
    { sel: ".endless", pad: 6 },
    { sel: ".bento .tile.big", pad: 6 }
  ];
  var tour = null;
  function maybeTour() {
    if (tour || Store.d.tour || parse().r !== "home" || app.modal || app.sheet) return;
    startTour();
  }
  function startTour() {
    if (tour) return;
    if (parse().r !== "home") { go("#/"); setTimeout(startTour, 700); return; }
    closeSheet(true); closeModal();
    var root = document.createElement("div");
    root.className = "tour";
    root.innerHTML = '<div class="tour-catch" data-act="tourNext"></div><div class="tour-hole none"></div><div class="tour-card" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(root);
    tour = { root: root, hole: $(".tour-hole", root), card: $(".tour-card", root), i: -1, st: null, tm: null };
    tour.onResize = function () { tourPlace(true); };
    window.addEventListener("resize", tour.onResize);
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add("on"); }); });
    tourGo(0);
  }
  function tourPlace(instant) {
    if (!tour) return;
    var step = TOUR[tour.i], hole = tour.hole, vw = window.innerWidth, vh = window.innerHeight;
    var el = step.sel ? $(step.sel) : null;
    if (!el) {
      hole.classList.add("none");
      hole.style.cssText = "left:" + vw / 2 + "px;top:" + (window.scrollY + vh / 2) + "px;width:0;height:0";
      return;
    }
    var r = el.getBoundingClientRect(), pad = step.pad || 8;
    var x = Math.max(4, r.left - pad), w = Math.min(vw - 8 - (x - 4), r.width + pad * 2), y = r.top + window.scrollY - pad, h = r.height + pad * 2;
    hole.classList.remove("none");
    hole.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
    var ch = tour.card.offsetHeight || 240, topbar = 60, room = vh - ch - 24 - topbar;
    var want = y - topbar - Math.max(12, Math.min(40, (room - h) / 2));
    var max = document.documentElement.scrollHeight - vh;
    window.scrollTo({ top: Math.max(0, Math.min(max, want)), behavior: instant || G.REDUCE ? "auto" : "smooth" });
  }
  function tourDemo() {
    var host = $(".tour-demo .niche", tour.card), cap = $(".tour-demo .pour-cap", tour.card);
    var it = N.BY_ID.aperol || N.BY_ID.negroni || N.ALL[0], my = tour;
    if (!host) return;
    var run = function () {
      if (tour !== my || my.i !== 0) return;
      if (my.st) my.st.destroy();
      var st = new G.Stage(host, it, { mute: true, onPour: function (k) { captionFor(cap, it, k); } });
      my.st = st;
      autoPour(st, it, cap, 1.15).then(function () { if (!st.dead) my.tm = setTimeout(run, 2600); });
    };
    run();
  }
  function tourGo(i) {
    if (!tour) return;
    if (i >= TOUR.length) return endTour(true);
    i = Math.max(0, i);
    var step = TOUR[i], n = TOUR.length, last = i === n - 1, card = tour.card, first = tour.i < 0;
    tour.i = i;
    clearTimeout(tour.tm);
    if (tour.st) { tour.st.destroy(); tour.st = null; }
    var dots = "";
    for (var k = 0; k < n; k++) dots += '<i class="' + (k === i ? "on" : k < i ? "was" : "") + '"></i>';
    card.classList.remove("in");
    var fill = function () {
      if (!tour || tour.i !== i) return;
      card.classList.toggle("center", !!step.demo);
      card.innerHTML = (step.demo ? '<div class="tour-demo"><div class="niche"></div><span class="pour-cap"></span></div>' : "") +
        '<div class="tour-top"><span class="tour-n">' + (i + 1) + "<i>/</i>" + n + '</span><span class="tour-dots" aria-hidden="true">' + dots + '</span><button type="button" class="tour-skip" data-act="tourSkip">' + esc(t("tourSkip")) + "</button></div>" +
        "<h3>" + esc(t("tour" + i + "t")) + "</h3><p>" + esc(t("tour" + i + "d")) + "</p>" +
        '<div class="tour-actions' + (i ? "" : " one") + '">' + (i ? '<button type="button" class="btn btn-line" data-act="tourBack">' + esc(t("tourBack")) + "</button>" : "") +
        '<button type="button" class="btn btn-primary" data-act="tourNext">' + esc(t(last ? "tourDone" : "tourNext")) + GO() + "</button></div>";
      tourPlace();
      void card.offsetWidth;
      card.classList.add("in");
      if (step.demo) tourDemo();
      var live = $("#live"); if (live) live.textContent = t("tour" + i + "t") + ". " + t("tour" + i + "d");
    };
    if (first || G.REDUCE) fill(); else setTimeout(fill, 220);
  }
  function endTour(done) {
    if (!tour) return;
    var tr = tour;
    tour = null;
    Store.set("tour", 1);
    clearTimeout(tr.tm);
    window.removeEventListener("resize", tr.onResize);
    if (tr.st) tr.st.destroy();
    tr.root.classList.remove("on");
    setTimeout(function () { tr.root.remove(); }, 450);
    if (parse().r !== "home") return;
    window.scrollTo({ top: 0, behavior: G.REDUCE ? "auto" : "smooth" });
    if (done) {
      var b = $(".hero-cta .btn-primary");
      if (b) { b.classList.add("nudge"); setTimeout(function () { b.classList.remove("nudge"); }, 3600); }
    }
  }

  /* ---------------- листы и модалки ---------------- */
  function openSheet(html, cls, opts) {
    closeSheet(true);
    opts = opts || {};
    var root = $("#sheet-root");
    var back = document.createElement("div");
    back.className = "sheet-back" + (opts.light ? " light" : "");
    var sh = document.createElement("div");
    sh.className = "sheet " + (cls || "");
    sh.setAttribute("role", "dialog");
    sh.innerHTML = html;
    root.appendChild(back);
    root.appendChild(sh);
    app.sheet = { back: back, sh: sh, opts: opts };
    if (opts.dismissable) back.addEventListener("click", function () { closeSheet(); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { back.classList.add("on"); sh.classList.add("on"); }); });
    var f = sh.querySelector('[data-act="next"]');
    if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { /* старый браузер */ } }, 450);
  }
  function closeSheet(instant) {
    if (app.sheetStage) { app.sheetStage.destroy(); app.stages = app.stages.filter(function (s) { return s !== app.sheetStage; }); app.sheetStage = null; }
    if (!app.sheet) return;
    var s = app.sheet;
    app.sheet = null;
    if (instant) { s.back.remove(); s.sh.remove(); return; }
    s.back.classList.remove("on");
    s.sh.classList.remove("on");
    setTimeout(function () { s.back.remove(); s.sh.remove(); }, 520);
  }
  function modal(html) {
    closeModal();
    var m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = '<div class="modal-back" data-act="closeModal"></div><div class="modal-box" role="dialog" aria-modal="true">' + html + "</div>";
    document.body.appendChild(m);
    app.modal = m;
    var f = m.querySelector("input") || m.querySelector(".btn-primary");
    if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function closeModal() { if (app.modal) { app.modal.remove(); app.modal = null; } }
  function confirmBox(title, text, no, yes, act) {
    modal("<h3>" + esc(title) + "</h3><p>" + esc(text) + '</p><div class="modal-actions"><button class="btn btn-line" data-act="closeModal">' + esc(no) + '</button><button class="btn btn-primary" data-act="' + act + '">' + esc(yes) + "</button></div>");
  }

  function askName() {
    modal("<h3>" + esc(t("namePrompt")) + "</h3><p>" + esc(t("finalDesc")) + ". " + esc(t("nameHint")) + "</p>" +
      '<input class="field" id="nameField" maxlength="40" autocomplete="name" placeholder="' + esc(t("namePh")) + '" value="' + esc(Store.d.name || "") + '">' +
      '<div class="modal-actions"><button class="btn btn-line" data-act="closeModal">' + esc(t("cancel")) + '</button><button class="btn btn-primary" data-act="startFinal">' + esc(t("startExam")) + "</button></div>");
    var f = $("#nameField");
    if (f) f.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); startFinal(); } });
  }
  function startFinal() {
    var f = $("#nameField"), v = f ? f.value.trim() : "";
    if (!v) { if (f) { f.classList.remove("err"); void f.offsetWidth; f.classList.add("err"); f.focus(); } return; }
    Store.set("name", v);
    closeModal();
    startSession({ mode: "final", named: true });
  }

  /* ---------------- действия ---------------- */
  var ACT = {
    home: function () { go("#/"); },
    section: function (el) { go("#/section/" + el.dataset.id); },
    study: function (el) { go("#/study/" + el.dataset.id); },
    train: function (el) { startSession({ mode: "train", sec: el.dataset.id }); },
    build: function (el) { startSession({ mode: "build", sec: el.dataset.id }); },
    exam: function (el) { startSession({ mode: "exam", sec: el.dataset.id }); },
    smart: function () { startSession({ mode: "smart" }); },
    final: function () { startSession({ mode: "final" }); },
    expert: function () { startSession({ mode: "expert" }); },
    errors: function () { go("#/errors"); },
    startErrors: function () { startSession({ mode: "errors" }); },
    item: function (el) { openItem(el.dataset.id); },
    liveItem: function () { if (app.liveItem) openItem(app.liveItem); },
    practiceItem: function (el) { var id = el.dataset.id; closeSheet(true); startSession({ mode: "item", item: id }); },
    replay: function (el) {
      var box = el.closest(".stagebox"), st = playIn(box, 1.3);
      if (box.closest(".sheet")) app.sheetStage = st; else app.studyStage = st;
    },
    opt: onOpt,
    mcheck: onMultiCheck,
    chip: onChip,
    bpour: onBuildPour,
    bhint: onHint,
    next: onNext,
    introNext: onIntroNext,
    sprev: function () { studyGo(-1); },
    snext: function () { studyGo(1); },
    quit: function () {
      var s = app.session;
      if (s && s.cfg.mode === "endless" && s.answers.length) return confirmBox(t("endlessQuit"), t("endlessQuitText"), t("quitNo"), t("endlessYes"), "endFinish");
      confirmBox(t("quitTitle"), t("quitText"), t("quitNo"), t("quitYes"), "quitYes");
    },
    endless: function () { startSession({ mode: "endless" }); },
    endFinish: function () { if (!app.session) return; closeModal(); closeSheet(true); if (app.session.answers.length) finishSession(); else ACT.quitYes(); },
    quitYes: function () {
      var cfg = app.session && app.session.cfg;
      closeModal();
      app.session = null; app.q = null;
      go(cfg && cfg.sec ? "#/section/" + cfg.sec : "#/");
    },
    closeModal: closeModal,
    startFinal: startFinal,
    again: function () { startSession(Object.assign({}, app.session.cfg)); },
    retryWrong: function () {
      var seen = {}, entries = [];
      app.result.wrong.forEach(function (q) {
        if (!q.item || seen[q.item + q.type]) return;
        seen[q.item + q.type] = 1;
        entries.push({ item: q.item, type: q.type === "where" || q.type === "teaDecaf" ? undefined : q.type });
      });
      startSession({ mode: "retry", entries: entries });
    },
    lang: function (el) { setLang(el.dataset.v); },
    sound: function () {
      Snd.on = !Snd.on;
      Store.set("sound", Snd.on);
      syncTopbar();
      if (Snd.on) Snd.tick();
    },
    book: function () { go("#/book"); },
    bookTest: function (el) {
      book.test = !book.test;
      el.setAttribute("aria-pressed", book.test);
      var b = $(".book"); if (b) b.classList.toggle("test", book.test);
      $$(".bk.open").forEach(function (c) { c.classList.remove("open"); });
    },
    bookReveal: function (el) { var c = el.closest(".bk"); if (c) c.classList.add("open"); haptic(8); },
    bookJump: function (el) {
      var sct = $("#bk-" + el.dataset.id);
      if (!sct) return;
      sct.scrollIntoView({ behavior: G.REDUCE ? "auto" : "smooth", block: "start" });
      /* карточки рисуются лениво и уточняют высоту по ходу прокрутки: дотягиваем до точной позиции */
      var want = parseFloat(getComputedStyle(sct).scrollMarginTop) || 0, n = 0;
      clearInterval(app.jumpT);
      app.jumpT = setInterval(function () {
        if (++n > 5 || !sct.isConnected) return clearInterval(app.jumpT);
        if (n > 2 && Math.abs(sct.getBoundingClientRect().top - want) > 16) sct.scrollIntoView({ behavior: "auto", block: "start" });
      }, 300);
    },
    tour: function () { startTour(); },
    tourNext: function () { if (tour) tourGo(tour.i + 1); },
    tourBack: function () { if (tour) tourGo(tour.i - 1); },
    tourSkip: function () { endTour(false); },
    recall: function (el) { startRecall(el.dataset.id); },
    rcShow: function () {
      var rc = app.rc, box = $(".rc");
      if (!rc || !box || rc.shown) return;
      rc.shown = true;
      $(".rc-q", box).hidden = true;
      var a = $(".rc-a", box);
      a.hidden = false; a.classList.add("in");
      var st = app.rcStage;
      if (st && !st.dead) autoPour(st, N.BY_ID[rc.list[rc.i]], $("#rccap"), 2.4);
      haptic(8);
    },
    rcRate: function (el) {
      var rc = app.rc;
      if (!rc || !rc.shown) return;
      var g = +el.dataset.g, id = rc.list[rc.i];
      E.selfRate(id, g);
      rc.n[g]++;
      if (g < 2) rc.weak.push(id);
      if (g === 2) Snd.correct(); else Snd.tick();
      haptic(g === 2 ? 14 : 8);
      rc.i++; rc.shown = false;
      render();
    },
    rcAgain: function () { var rc = app.rc; if (rc && rc.weak.length) startRecall(rc.sec, rc.weak.slice()); },
    reset: function () { confirmBox(t("reset"), t("resetConfirm"), t("cancel"), t("resetYes"), "resetYes"); },
    resetYes: function () { Store.reset(); closeModal(); render({ keepScroll: true }); }
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el || el.disabled) return;
    var f = ACT[el.dataset.act];
    if (f) { e.preventDefault(); f(el, e); }
  });

  document.addEventListener("keydown", function (e) {
    if (tour) {
      if (e.key === "Escape") endTour(false);
      else if (e.key === "Enter" || e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); tourGo(tour.i + 1); }
      else if (e.key === "ArrowLeft") tourGo(tour.i - 1);
      return;
    }
    if (app.modal) { if (e.key === "Escape") closeModal(); return; }
    if (app.sheet) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
        var b = app.sheet.sh.querySelector('[data-act="next"]');
        if (b && document.activeElement !== b) { e.preventDefault(); b.click(); }
      }
      if (e.key === "Escape" && app.sheet.opts.dismissable) closeSheet();
      return;
    }
    var r = parse().r;
    if (r === "quiz" && app.q && !app.q.ui.answered) {
      var n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) {
        var bt = $$("#qstage .opt, #qstage .chip")[n - 1];
        if (bt && !bt.disabled) bt.click();
      }
      if (e.key === "Enter") {
        var c = $('[data-act="mcheck"]:not(:disabled), [data-act="bpour"]:not(:disabled), [data-act="introNext"]');
        if (c) { e.preventDefault(); c.click(); }
      }
    }
    if (r === "study") {
      if (e.key === "ArrowRight") studyGo(1);
      if (e.key === "ArrowLeft") studyGo(-1);
    }
    if (r === "home" && (e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.id === "hlive") { e.preventDefault(); ACT.liveItem(); }
  });

  /* ---------------- язык, верхняя панель, интро ---------------- */
  function setLang(v) {
    if ((v !== "ru" && v !== "uz") || v === app.lang) return;
    app.lang = v;
    Store.set("lang", v);
    syncTopbar();
    render({ keepScroll: true, instant: parse().r === "quiz" });
  }
  function syncTopbar() {
    document.documentElement.lang = app.lang;
    var lg = $(".lang");
    if (lg) {
      lg.dataset.v = app.lang;
      lg.setAttribute("aria-label", t("langLabel"));
      $$("button", lg).forEach(function (b) { b.classList.toggle("on", b.dataset.v === app.lang); b.setAttribute("aria-pressed", b.dataset.v === app.lang); });
    }
    var bs = $(".brand-sub"); if (bs) bs.textContent = t("brandSub");
    var sb = $('[data-act="sound"]');
    if (sb) { sb.innerHTML = I(Snd.on ? "soundOn" : "soundOff"); sb.setAttribute("aria-label", t("sound")); sb.setAttribute("aria-pressed", Snd.on); }
    var tb = $('.topbar [data-act="tour"]');
    if (tb) { tb.innerHTML = I("question"); tb.setAttribute("aria-label", t("tourReplay")); tb.title = t("tourReplay"); }
    document.title = "Nika. " + t("brandSub");
  }
  function intro() {
    var el = $("#intro"), seen = false;
    if (!el) return 0;
    /* посвящение показывается при каждой загрузке страницы */
    if (seen) return 0;
    var H = 'M60 102 C 22 74, 6 52, 6 33 C 6 17, 18 6, 33 6 C 45 6, 54 12, 60 22 C 66 12, 75 6, 87 6 C 102 6, 114 17, 114 33 C 114 52, 98 74, 60 102 Z', W = 'M-120 0 Q -105 -5 -90 0 T -60 0 T -30 0 T 0 0 T 30 0 T 60 0 T 90 0 T 120 0 T 150 0 T 180 0 T 210 0 T 240 0 V 130 H -120 Z';
    var bub = "";
    for (var i = 0; i < 12; i++) bub += '<i style="left:' + (6 + (i * 37) % 88) + '%;--s:' + (4 + (i * 5) % 9) + 'px;--t:' + (5.5 + (i * 7 % 5) * 0.9).toFixed(1) + 's;--dl:' + ((i * 13 % 10) * 0.42).toFixed(2) + 's;--dx:' + ((i % 2 ? -1 : 1) * (8 + (i * 3) % 14)) + 'px"></i>';
    el.innerHTML = '<div class="ded-bubs" aria-hidden="true">' + bub + '</div><div class="ded">' +
      '<div class="ded-brand"><b>NIKA</b><span>' + esc(t("brandSub")) + '</span></div>' +
      '<div class="ded-mid"><div class="ded-stage"><svg viewBox="0 -78 120 188" aria-hidden="true"><defs><clipPath id="ih"><path d="' + H + '"/></clipPath>' +
      '<linearGradient id="ig1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF9DB0"/><stop offset="1" stop-color="#CF2B56"/></linearGradient>' +
      '<linearGradient id="ig2" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#E24368"/><stop offset=".45" stop-color="#FFC2CC"/><stop offset="1" stop-color="#D2315A"/></linearGradient>' +
      '<radialGradient id="ig3"><stop offset="0" stop-color="#F26B7A" stop-opacity=".5"/><stop offset="1" stop-color="#F26B7A" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse class="ded-glow" cx="60" cy="108" rx="62" ry="9" fill="url(#ig3)"/>' +
      '<path d="' + H + '" fill="#fff" fill-opacity=".035"/>' +
      '<path class="ded-stream" pathLength="100" d="M60 -78 C 59.4 -40, 60.6 -8, 60 96" fill="none" stroke="url(#ig2)" stroke-width="3.4" stroke-linecap="round"/>' +
      '<g clip-path="url(#ih)"><g class="ded-lvl"><path class="dedic-w2" d="' + W + '" fill="#FFC2CC" opacity=".55"/><path class="dedic-w1" d="' + W + '" fill="url(#ig1)"/>' +
      '<circle class="dedic-b b1" cx="42" cy="46" r="2"/><circle class="dedic-b b2" cx="64" cy="58" r="1.4"/><circle class="dedic-b b3" cx="80" cy="40" r="1.8"/><circle class="dedic-b b2" cx="52" cy="66" r="1.1"/></g></g>' +
      '<path d="' + H + '" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="1.5"/>' +
      '<path d="M20 30 C 21 20, 27 14, 36 13" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M100 36 C 100 46, 94 56, 86 64" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.4" stroke-linecap="round"/></svg></div>' +
      '<p class="ded-over">' + esc(t("madeFor")) + '</p>' +
      '<div class="ded-name" aria-label="' + esc(t("madeName")) + '">' + t("madeName").split("").map(function (ch, j) { return '<span style="--j:' + j + '">' + esc(ch) + "</span>"; }).join("") + '</div>' +
      '<p class="ded-love">' + I("heart") + '<span>' + esc(t("loveHer")) + '</span></p></div>' +
      '<div class="ded-foot"><div class="mq"><i></i></div><span>' + esc(t("introSkip")) + '</span></div></div>';
    el.classList.remove("gone");
    if (G.REDUCE) el.classList.add("still");
    document.body.classList.add("intro-on");
    requestAnimationFrame(function () { requestAnimationFrame(function () { var m = $(".mq > i", el); if (m) m.style.width = "100%"; }); });
    var total = G.REDUCE ? 2600 : 4300, fin = false;
    var done = function () {
      if (fin) return;
      fin = true;
      clearTimeout(tm);
      document.body.style.removeProperty("--d0");
      document.body.classList.remove("intro-on");
      el.classList.add("out");
      setTimeout(function () { el.classList.add("gone"); el.innerHTML = ""; }, 1000);
      setTimeout(maybeTour, 1500);
    };
    var tm = setTimeout(done, total);
    el.addEventListener("click", done);
    document.addEventListener("keydown", function onK(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { document.removeEventListener("keydown", onK); done(); } });
    return total - 250;
  }

  /* ---------------- старт ---------------- */
  syncTopbar();
  var introDelay = intro();
  if (introDelay) document.body.style.setProperty("--d0", introDelay + "ms");
  if (parse().r === "quiz" || parse().r === "results") history.replaceState(null, "", "#/");
  render({ instant: true, delay: introDelay });
  if (!introDelay) setTimeout(maybeTour, 900);
})();
