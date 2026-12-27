(function () {
  "use strict";

  var THEME_KEY = "bloodbank:theme";
  var THEME_COLORS = {
    "suspense-dark": "#0B0E14",
    "didatico-m3": "#FFFFFF",
    espresso: "#14100E",
    blood: "#0A0A0A"
  };

  var QUICKSTART = {
    cli: {
      text: "blood build bloodbank.main -o build/bloodbank\n./build/bloodbank search grep\n./build/bloodbank transfuse",
      lines: [
        [["tk-f", "blood"], ["", " build bloodbank.main -o build/bloodbank"]],
        [["tk-f", "./build/bloodbank"], ["", " search "], ["tk-s", "grep"]],
        [["tk-f", "./build/bloodbank"], ["", " transfuse"]]
      ]
    },
    devenv: {
      text: "cd ~/projects/bloodbank\ndirenv allow\ndevenv shell -- check",
      lines: [
        [["tk-f", "cd"], ["", " ~/projects/bloodbank"]],
        [["tk-f", "direnv"], ["", " allow"]],
        [["tk-f", "devenv"], ["", " shell -- "], ["tk-s", "check"]]
      ]
    },
    registry: {
      text: "python3 tools/build_registry.py --write\npython3 tools/build_registry.py --check",
      lines: [
        [["tk-f", "python3"], ["", " tools/build_registry.py "], ["tk-k", "--write"]],
        [["tk-f", "python3"], ["", " tools/build_registry.py "], ["tk-k", "--check"]]
      ]
    }
  };

  var EFFECTS_DECK = {
    pure: {
      fnLabel: "search_apps",
      wires: [],
      caption: "pkg/core/search.blood — zero host authority",
      raw: "pub fn search_apps(apps: Vec<AppEntry>, query: SearchQuery) -> Vec<SearchResult>",
      lines: [
        [["tk-k", "pub fn"], ["", " "], ["tk-f", "search_apps"], ["tk-p", "("], ["", "apps, query"], ["tk-p", ") -> "], ["tk-t", "Vec<SearchResult>"], ["tk-p", " {"]],
        [["tk-c", "    // Pure: no needs { ... } clause"]],
        [["", "    hits.sort_by "], ["tk-p", "{"], ["", " a, b => "], ["tk-k", "if"], ["", " a.score > b.score "], ["tk-p", "{"], ["", " .Less "], ["tk-p", "}"], ["", " "], ["tk-k", "else"], ["", " "], ["tk-p", "{"], ["", " .Greater "], ["tk-p", "} }"]],
        [["tk-p", "}"]]
      ]
    },
    json: {
      fnLabel: "decode_apps_json",
      wires: [],
      caption: "pkg/core/catalog_json.blood — pure parser",
      raw: "pub fn decode_apps_json(bytes: [u8]) -> Vec<AppEntry> fails { std.json.Bad }",
      lines: [
        [["tk-k", "pub fn"], ["", " "], ["tk-f", "decode_apps_json"], ["tk-p", "("], ["", "bytes: "], ["tk-t", "[u8]"], ["tk-p", ") "], ["tk-k", "fails"], ["", " "], ["tk-p", "{"], ["", " std.json."], ["tk-t", "Bad"], ["", " "], ["tk-p", "} {"]],
        [["", "    "], ["tk-k", "let"], ["", " items = std.json."], ["tk-t", "Cursor"], ["", "."], ["tk-f", "new"], ["tk-p", "("], ["", "bytes"], ["tk-p", ")."], ["tk-f", "field"], ["tk-p", "("], ["tk-s", "\"items\""], ["tk-p", ")?"]],
        [["tk-p", "}"]]
      ]
    },
    cli: {
      fnLabel: "cmd_transfuse",
      wires: ["env", "fs", "stdio"],
      caption: "apps/bloodbank/main.blood — local scan only",
      raw: "priv fn cmd_transfuse() -> u8 needs { std.sys.Env, std.sys.Fs, std.sys.Stdio }",
      lines: [
        [["tk-k", "priv fn"], ["", " "], ["tk-f", "cmd_transfuse"], ["tk-p", "() "], ["tk-k", "needs"], ["", " "], ["tk-p", "{"], ["", " "], ["tk-t", "Env"], ["tk-p", ", "], ["tk-t", "Fs"], ["tk-p", ", "], ["tk-t", "Stdio"], ["", " "], ["tk-p", "} {"]],
        [["", "    "], ["tk-k", "let"], ["", " raw = std.sys."], ["tk-t", "Fs"], ["", "."], ["tk-f", "read_regular_bounded"], ["tk-p", "("], ["", "path, "], ["tk-n", "8388608"], ["tk-p", ")?"]],
        [["tk-p", "}"]]
      ]
    },
    guard: {
      fnLabel: "install (blocked)",
      wires: ["stdio"],
      caption: "Refuses unverified remote downloads (exit 1)",
      raw: "\"install\" => { write_line(\"Refusing unverified remote install...\")?; 1 }",
      lines: [
        [["tk-s", "\"install\""], ["", " => "], ["tk-p", "{"]],
        [["", "    "], ["tk-f", "write_line"], ["tk-p", "("], ["tk-s", "\"Refusing unverified remote install.\""], ["tk-p", ")?"]],
        [["", "    "], ["tk-n", "1"]],
        [["tk-p", "}"]]
      ]
    }
  };

  var SIM_PRESETS = {
    unix: ["grep", "fd", "cat", "du", "awk", "sed", "diff"],
    rust: ["grep", "fd", "fzf", "tokei", "jq", "just"],
    "data-ai": ["jq", "qsv", "sqlite3", "playwright", "llama-cpp"],
    clear: []
  };

  var REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var state = {
    apps: [],
    incumbents: [],
    features: [],
    categories: [],
    snapshot: "",
    query: "",
    sort: "relevance",
    category: "",
    need: [],
    officialOnly: false,
    guiOnly: false,
    includeUnknown: false,
    compare: [],
    activeChart: "categories",
    activeQs: "cli",
    activeFx: "pure",
    simSelected: ["grep", "fd", "jq", "du"],
    rankQuery: "grep",
    inkStir: null
  };

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function renderTokens(pre, lines) {
    pre.textContent = "";
    lines.forEach(function (segs, idx) {
      if (idx > 0) pre.appendChild(document.createTextNode("\n"));
      segs.forEach(function (seg) {
        if (seg[0]) pre.appendChild(el("span", { class: seg[0] }, seg[1]));
        else pre.appendChild(document.createTextNode(seg[1]));
      });
    });
  }

  function copyText(btn, text) {
    function flash() {
      var orig = btn.textContent;
      btn.setAttribute("data-copied", "true");
      btn.textContent = "copied";
      window.setTimeout(function () {
        btn.removeAttribute("data-copied");
        btn.textContent = orig;
      }, 1100);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(flash).catch(flash);
    } else {
      flash();
    }
  }

  function moveIndicator(groupEl) {
    var active = groupEl.querySelector('[aria-selected="true"]');
    var bar = groupEl.querySelector(".bs-tab-indicator");
    if (!active || !bar) return;
    bar.style.transform = "translateX(" + active.offsetLeft + "px) scaleX(" + (active.offsetWidth / 100) + ")";
  }

  function refreshAllIndicators() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-tab-group]"), moveIndicator);
  }

  function initInkCanvas() {
    var canvas = document.getElementById("ink-canvas");
    if (!canvas || REDUCED_MOTION || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var ripples = [];
    var raf = 0;
    var width = 0;
    var height = 0;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function readColor(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "rgba(239,35,60,0.24)";
    }

    function addRipple(x, y, strength) {
      if (ripples.length > 10) ripples.shift();
      ripples.push({ x: x, y: y, r: 10, max: 140 + strength * 110, alpha: 0.42 * strength });
      if (!raf) raf = requestAnimationFrame(step);
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      var ink = readColor("--bs-canvas-ink");
      var ring = readColor("--bs-canvas-ring");
      for (var i = ripples.length - 1; i >= 0; i--) {
        var p = ripples[i];
        p.r += 3.0;
        p.alpha *= 0.96;
        if (p.alpha < 0.015 || p.r > p.max) { ripples.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = i % 2 === 0 ? ink : ring;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (ripples.length > 0) raf = requestAnimationFrame(step);
      else raf = 0;
    }

    resize();
    window.addEventListener("resize", resize);
    var hero = canvas.parentElement;
    var lastMove = 0;
    hero.addEventListener("pointermove", function (ev) {
      var now = performance.now();
      if (now - lastMove < 110) return;
      lastMove = now;
      var rect = hero.getBoundingClientRect();
      addRipple(ev.clientX - rect.left, ev.clientY - rect.top, 0.65);
    });
    state.inkStir = function (strength) {
      addRipple(width * 0.5, height * 0.35, strength || 0.9);
    };
    state.inkStir(0.9);
  }

  function applyTheme(name) {
    if (!THEME_COLORS[name]) name = "suspense-dark";
    document.documentElement.setAttribute("data-theme", name);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[name]);
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-theme]"), function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-theme") === name ? "true" : "false");
    });
    try { localStorage.setItem(THEME_KEY, name); } catch (_) {}
    if (state.inkStir) state.inkStir(0.9);
  }

  function initTheme() {
    var saved = "suspense-dark";
    try {
      var raw = localStorage.getItem(THEME_KEY);
      if (raw && THEME_COLORS[raw]) saved = raw;
    } catch (_) {}
    applyTheme(saved);
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-theme]"), function (btn) {
      btn.addEventListener("click", function () { applyTheme(btn.getAttribute("data-set-theme")); });
    });
  }

  function animateNumber(node, target) {
    if (REDUCED_MOTION || target === 0) { node.textContent = target.toLocaleString(); return; }
    var start = performance.now();
    function tick(now) {
      var t = Math.min(1, (now - start) / 480);
      node.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString();
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderKpis() {
    var wrap = document.getElementById("kpi-grid");
    wrap.textContent = "";
    var official = state.apps.filter(function (a) { return a.official; }).length;
    var activeInc = state.incumbents.filter(function (i) { return i.alternatives && i.alternatives.length > 0; }).length;
    var starsSum = state.apps.reduce(function (acc, a) { return acc + (a.official ? 0 : (a.stars || 0)); }, 0);
    [
      [state.apps.length, "apps"],
      [official, "official"],
      [activeInc, "replaced tools"],
      [starsSum, "stars"]
    ].forEach(function (pair) {
      var card = el("div", { class: "bs-kpi" });
      var strong = el("strong", null, "0");
      card.appendChild(strong);
      card.appendChild(el("span", null, pair[1]));
      wrap.appendChild(card);
      animateNumber(strong, pair[0]);
    });
  }

  function scoreBreakdown(app, tokens, incumbentMap) {
    var b = { id: 0, rep: 0, feat: 0, meta: 0, total: 0, matched: true };
    if (!tokens.length) {
      b.meta = (app.official ? 10 : 0) + (app.stars > 0 ? 5 : 0);
      b.total = b.meta;
      return b;
    }
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var sId = 0, sRep = 0, sFeat = 0, sMeta = 0;
      var id = app.id.toLowerCase();
      var name = app.name.toLowerCase();
      if (id === tok || name === tok) sId += 100;
      else if (id.indexOf(tok) !== -1 || name.indexOf(tok) !== -1) sId += 45;
      for (var r = 0; r < app.replaces.length; r++) {
        var repId = app.replaces[r].id.toLowerCase();
        var inc = incumbentMap[repId];
        if (repId === tok) sRep += 80;
        else if (repId.indexOf(tok) !== -1) sRep += 30;
        else if (inc && inc.aliases.some(function (a) { return a.toLowerCase() === tok; })) sRep += 70;
      }
      if (app.category.toLowerCase() === tok) sMeta += 20;
      if (app.description.toLowerCase().indexOf(tok) !== -1) sMeta += 15;
      if (app.features.indexOf(tok) !== -1) sFeat += 25;
      if (sId + sRep + sFeat + sMeta === 0) { b.matched = false; return b; }
      b.id += sId; b.rep += sRep; b.feat += sFeat; b.meta += sMeta;
    }
    if (app.official) b.meta += 10;
    if (app.stars > 0) b.meta += 5;
    b.total = b.id + b.rep + b.feat + b.meta;
    return b;
  }

  function renderChart() {
    var list = document.getElementById("chart-list");
    var cap = document.getElementById("chart-caption");
    var tot = document.getElementById("chart-total");
    list.textContent = "";
    var rows = [];
    if (state.activeChart === "categories") {
      rows = state.categories.slice().sort(function (a, b) { return b.apps - a.apps; }).map(function (c) {
        return { label: c.id, val: c.apps, text: String(c.apps) };
      });
      cap.textContent = "Apps per category";
      tot.textContent = state.snapshot;
    } else if (state.activeChart === "features") {
      rows = state.features.slice().sort(function (a, b) { return b.apps - a.apps; }).slice(0, 8).map(function (f) {
        return { label: f.name, val: f.apps, text: String(f.apps) };
      });
      cap.textContent = "Verified claims only";
      tot.textContent = state.features.length + " features";
    } else if (state.activeChart === "stars") {
      rows = state.apps.filter(function (a) { return !a.official && a.stars > 0; })
        .sort(function (a, b) { return b.stars - a.stars; }).slice(0, 8)
        .map(function (a) { return { label: a.name, val: a.stars, text: a.stars.toLocaleString() }; });
      cap.textContent = "Standalone GitHub stars";
      tot.textContent = "monorepo excluded";
    } else {
      rows = state.incumbents.filter(function (i) { return i.alternatives && i.alternatives.length > 0; })
        .sort(function (a, b) { return b.alternatives.length - a.alternatives.length || a.id.localeCompare(b.id); })
        .slice(0, 8).map(function (i) { return { label: i.id, val: i.alternatives.length, text: String(i.alternatives.length) }; });
      cap.textContent = "Alternatives per tool";
      tot.textContent = "schema 1";
    }
    var max = rows.reduce(function (m, r) { return Math.max(m, r.val); }, 1);
    var fills = [];
    rows.forEach(function (r) {
      var row = el("div", { class: "bs-chart-row" });
      row.appendChild(el("span", { class: "bs-chart-label", title: r.label }, r.label));
      var track = el("div", { class: "bs-chart-track" });
      var fill = el("div", { class: "bs-chart-fill" });
      track.appendChild(fill);
      track.appendChild(el("div", { class: "bs-chart-void" }));
      row.appendChild(track);
      row.appendChild(el("span", { class: "bs-chart-val" }, r.text));
      list.appendChild(row);
      fills.push([fill, Math.max(5, Math.round((r.val / max) * 100))]);
    });
    requestAnimationFrame(function () {
      fills.forEach(function (pair) { pair[0].style.width = pair[1] + "%"; });
    });
  }

  function renderTransfuseSim() {
    var chips = document.getElementById("sim-chips");
    chips.textContent = "";
    var activeInc = state.incumbents.filter(function (i) { return i.alternatives && i.alternatives.length > 0; });
    activeInc.forEach(function (inc) {
      var on = state.simSelected.indexOf(inc.id) !== -1;
      var btn = el("button", { type: "button", class: "bs-chip", "aria-pressed": on ? "true" : "false" }, inc.id);
      btn.addEventListener("click", function () {
        var idx = state.simSelected.indexOf(inc.id);
        if (idx === -1) state.simSelected.push(inc.id);
        else state.simSelected.splice(idx, 1);
        renderTransfuseSim();
      });
      chips.appendChild(btn);
    });

    var direct = 0, partial = 0;
    var results = document.getElementById("sim-results");
    results.textContent = "";
    var cmdLines = [];

    state.simSelected.forEach(function (incId) {
      var inc = activeInc.find(function (i) { return i.id === incId; });
      if (!inc) return;
      var best = inc.alternatives.slice().sort(function (a, b) {
        return (a.relation === "direct" ? 0 : 1) - (b.relation === "direct" ? 0 : 1);
      })[0];
      if (!best) return;
      if (best.relation === "direct") direct += 1;
      else partial += 1;
      results.appendChild(el("span", {
        class: best.relation === "direct" ? "bs-badge bs-badge-direct" : "bs-badge bs-badge-partial"
      }, inc.id + " -> " + best.id));
      cmdLines.push("./build/bloodbank info " + best.id);
    });

    var total = direct + partial;
    document.getElementById("sim-summary").textContent = total
      ? direct + " direct · " + partial + " partial"
      : "Select tools above.";
    document.getElementById("sim-ratio-label").textContent = total
      ? Math.round((direct / total) * 100) + "% direct"
      : "";
    document.getElementById("sim-bar-direct").style.width = total ? (direct / total) * 100 + "%" : "0%";
    document.getElementById("sim-bar-partial").style.width = total ? (partial / total) * 100 + "%" : "0%";
    var cmdPre = document.getElementById("sim-cmd");
    if (cmdLines.length) {
      renderTokens(cmdPre, cmdLines.map(function (ln) {
        var parts = ln.split(" ");
        return [["tk-f", parts[0]], ["", " " + parts[1] + " "], ["tk-s", parts[2]]];
      }));
    } else {
      renderTokens(cmdPre, [[["tk-c", "# no tools selected"]]]);
    }
    cmdPre.dataset.raw = cmdLines.join("\n") || "# no tools selected";
  }

  function renderRankingLab() {
    var incMap = {};
    state.incumbents.forEach(function (i) { incMap[i.id.toLowerCase()] = i; });
    var tokens = state.rankQuery.trim().toLowerCase() ? state.rankQuery.trim().toLowerCase().split(/\s+/) : [];
    var scored = [];
    state.apps.forEach(function (app) {
      var b = scoreBreakdown(app, tokens, incMap);
      if (b.matched) scored.push({ app: app, b: b });
    });
    scored.sort(function (a, b) { return b.b.total - a.b.total || b.app.stars - a.app.stars; });
    document.getElementById("rank-match-count").textContent = scored.length + " match" + (scored.length === 1 ? "" : "es");
    var bars = document.getElementById("rank-bars");
    bars.textContent = "";
    var top = scored.slice(0, 6);
    var max = top.reduce(function (m, x) { return Math.max(m, x.b.total); }, 1);
    if (!top.length) {
      bars.appendChild(el("p", { class: "bs-rail-note" }, "No match."));
      return;
    }
    top.forEach(function (entry) {
      var row = el("div", { class: "bs-stack-row" });
      row.appendChild(el("span", { class: "bs-chart-label" }, entry.app.id));
      var track = el("div", { class: "bs-stack-track" });
      [["bs-seg-id", entry.b.id], ["bs-seg-rep", entry.b.rep], ["bs-seg-feat", entry.b.feat], ["bs-seg-meta", entry.b.meta]].forEach(function (s) {
        if (s[1] <= 0) return;
        var seg = el("div", { class: "bs-seg " + s[0] });
        seg.style.width = ((s[1] / max) * 100) + "%";
        track.appendChild(seg);
      });
      row.appendChild(track);
      row.appendChild(el("span", { class: "bs-chart-val" }, String(entry.b.total)));
      bars.appendChild(row);
    });
  }

  function renderEffectsDeck() {
    var fx = EFFECTS_DECK[state.activeFx];
    document.getElementById("wire-fn-label").textContent = fx.fnLabel;
    document.getElementById("wire-caption").textContent = fx.caption;
    renderTokens(document.getElementById("fx-code"), fx.lines);
    ["env", "fs", "stdio"].forEach(function (w) {
      var on = fx.wires.indexOf(w) !== -1;
      document.getElementById("wire-" + w).classList.toggle("is-active", on);
      document.getElementById("node-" + w).classList.toggle("is-active", on);
    });
    var pure = fx.wires.length === 0;
    document.getElementById("wire-pure").classList.toggle("is-active", pure);
    document.getElementById("node-pure").classList.toggle("is-active", pure);
  }

  function openInspector(app) {
    var back = document.getElementById("drawer-backdrop");
    var body = document.getElementById("drawer-body");
    document.getElementById("drawer-title").textContent = app.name;
    document.getElementById("drawer-sub").textContent = app.category + " · " + (app.official ? "official" : app.stars + " ★") + " · " + (app.license || "no license");
    body.textContent = "";
    body.appendChild(el("p", null, app.description));

    var badges = el("div", { class: "bs-badges" });
    if (app.official) badges.appendChild(el("span", { class: "bs-badge bs-badge-official" }, "official"));
    badges.appendChild(el("span", { class: "bs-badge" }, app.checksum_verified ? "sha256 pinned" : "unverified"));
    app.replaces.forEach(function (r) {
      badges.appendChild(el("span", { class: r.relation === "direct" ? "bs-badge bs-badge-direct" : "bs-badge bs-badge-partial" }, r.id + " (" + r.relation + ")"));
    });
    app.features.forEach(function (f) { badges.appendChild(el("span", { class: "bs-badge bs-badge-info" }, f)); });
    body.appendChild(badges);

    var linkRow = el("div", { class: "bs-badges" });
    linkRow.appendChild(el("a", { class: "bs-btn", href: app.url, target: "_blank", rel: "noopener noreferrer" }, "Open repo"));
    var copyInfo = el("button", { type: "button", class: "bs-copy-btn" }, "copy cli");
    copyInfo.addEventListener("click", function () { copyText(copyInfo, "./build/bloodbank info " + app.id); });
    linkRow.appendChild(copyInfo);
    body.appendChild(linkRow);

    var pre = el("pre", { class: "bs-source" });
    renderTokens(pre, [
      [["tk-k", "id"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.id)]],
      [["tk-k", "name"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.name)]],
      [["tk-k", "repository"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.repository)]],
      [["tk-k", "category"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.category)]],
      [["tk-k", "license"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.license || "")]],
      [["tk-k", "official"], ["tk-p", " = "], ["tk-n", String(app.official)]]
    ]);
    var det = el("details", { class: "bs-details", open: "open" });
    det.appendChild(el("summary", null, "Manifest (TOML)"));
    var db = el("div", { class: "bs-details-body" });
    db.appendChild(pre);
    det.appendChild(db);
    body.appendChild(det);

    var featDet = el("details", { class: "bs-details" });
    featDet.appendChild(el("summary", null, "Features (" + app.features.length + " known)"));
    var fdb = el("div", { class: "bs-details-body" });
    var tbl = el("table", { class: "bs-table" });
    var tb = el("tbody");
    state.features.forEach(function (f) {
      var tr = el("tr");
      tr.appendChild(el("th", null, f.name));
      tr.appendChild(el("td", null, app.features.indexOf(f.id) !== -1 ? "yes" : "unknown"));
      tb.appendChild(tr);
    });
    tbl.appendChild(tb);
    fdb.appendChild(tbl);
    featDet.appendChild(fdb);
    body.appendChild(featDet);

    back.hidden = false;
    requestAnimationFrame(function () { back.classList.add("is-open"); });
  }

  function closeInspector() {
    var back = document.getElementById("drawer-backdrop");
    back.classList.remove("is-open");
    window.setTimeout(function () { back.hidden = true; }, 180);
  }

  function syncUrl() {
    var p = new URLSearchParams();
    if (state.query) p.set("q", state.query);
    if (state.category) p.set("cat", state.category);
    if (state.need.length) p.set("need", state.need.join(","));
    if (state.officialOnly) p.set("official", "1");
    if (state.guiOnly) p.set("gui", "1");
    var qs = p.toString();
    try { window.history.replaceState(null, "", qs ? ("?" + qs) : window.location.pathname); } catch (_) {}
  }

  function restoreUrl() {
    try {
      var p = new URLSearchParams(window.location.search);
      state.query = p.get("q") || "";
      state.category = p.get("cat") || "";
      state.need = p.get("need") ? p.get("need").split(",").filter(Boolean) : [];
      state.officialOnly = p.get("official") === "1";
      state.guiOnly = p.get("gui") === "1";
      document.getElementById("search-input").value = state.query;
      document.getElementById("official-only").checked = state.officialOnly;
      document.getElementById("gui-only").checked = state.guiOnly;
    } catch (_) {}
  }

  function renderCatalog() {
    var incMap = {};
    state.incumbents.forEach(function (i) { incMap[i.id.toLowerCase()] = i; });
    var tokens = state.query.trim().toLowerCase() ? state.query.trim().toLowerCase().split(/\s+/) : [];
    var unknownLeftOut = 0;
    var rows = [];

    state.apps.forEach(function (app) {
      if (state.category && app.category !== state.category) return;
      if (state.officialOnly && !app.official) return;
      if (state.guiOnly && !app.gui) return;
      var br = scoreBreakdown(app, tokens, incMap);
      if (!br.matched) return;
      var hasAll = state.need.every(function (fid) { return app.features.indexOf(fid) !== -1; });
      if (!hasAll && !state.includeUnknown) { unknownLeftOut += 1; return; }
      rows.push({ app: app, score: br.total, missingClaim: !hasAll });
    });

    rows.sort(function (a, b) {
      if (state.sort === "name") return a.app.name.localeCompare(b.app.name);
      if (state.sort === "stars") return (b.app.stars - a.app.stars) || a.app.id.localeCompare(b.app.id);
      if (a.missingClaim !== b.missingClaim) return a.missingClaim ? 1 : -1;
      return (b.score - a.score) || (b.app.stars - a.app.stars) || a.app.id.localeCompare(b.app.id);
    });

    document.getElementById("result-count").textContent = rows.length + " apps";
    document.getElementById("unknown-note").textContent = unknownLeftOut > 0 ? unknownLeftOut + " unknown hidden" : "";

    var grid = document.getElementById("apps-grid");
    grid.textContent = "";
    if (!rows.length) {
      grid.appendChild(el("p", { class: "bs-rail-note" }, "No matching apps."));
      return;
    }
    rows.forEach(function (row) {
      var app = row.app;
      var card = el("article", { class: "bs-card" });
      var head = el("div", { class: "bs-card-head" });
      var title = el("h3", { class: "bs-card-title" });
      title.appendChild(el("a", { href: app.url, target: "_blank", rel: "noopener noreferrer" }, app.name));
      head.appendChild(title);
      head.appendChild(el("span", { class: "bs-badge" }, app.category));
      card.appendChild(head);
      card.appendChild(el("p", { class: "bs-card-desc" }, app.description));

      var badges = el("div", { class: "bs-badges" });
      if (app.official) badges.appendChild(el("span", { class: "bs-badge bs-badge-official" }, "official"));
      app.replaces.slice(0, 2).forEach(function (r) {
        badges.appendChild(el("span", { class: r.relation === "direct" ? "bs-badge bs-badge-direct" : "bs-badge bs-badge-partial" }, r.id));
      });
      app.features.slice(0, 2).forEach(function (f) { badges.appendChild(el("span", { class: "bs-badge bs-badge-info" }, f)); });
      var extra = Math.max(0, app.features.length - 2) + Math.max(0, app.replaces.length - 2);
      if (extra > 0) badges.appendChild(el("span", { class: "bs-badge" }, "+" + extra));
      if (row.missingClaim) badges.appendChild(el("span", { class: "bs-badge" }, "unknown"));
      card.appendChild(badges);

      var foot = el("div", { class: "bs-card-foot" });
      foot.appendChild(el("span", null, app.official ? "MIT · monorepo" : (app.license || "—") + " · " + app.stars + " ★"));
      var actions = el("div", { class: "bs-card-actions" });
      var insBtn = el("button", { type: "button", class: "bs-btn" }, "Inspect");
      insBtn.addEventListener("click", function () { openInspector(app); });
      actions.appendChild(insBtn);

      var cmpActive = state.compare.indexOf(app.id) !== -1;
      var cmpBtn = el("button", { type: "button", class: "bs-btn", "aria-pressed": cmpActive ? "true" : "false" }, cmpActive ? "Picked" : "+");
      cmpBtn.setAttribute("aria-label", "Compare " + app.name);
      cmpBtn.addEventListener("click", function () {
        var idx = state.compare.indexOf(app.id);
        if (idx !== -1) state.compare.splice(idx, 1);
        else if (state.compare.length < 4) state.compare.push(app.id);
        renderCompare();
        renderCatalog();
      });
      actions.appendChild(cmpBtn);
      foot.appendChild(actions);
      card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  function renderFilterControls() {
    var sel = document.getElementById("category-select");
    sel.textContent = "";
    sel.appendChild(el("option", { value: "" }, "All categories (" + state.apps.length + ")"));
    state.categories.forEach(function (c) { sel.appendChild(el("option", { value: c.id }, c.id + " (" + c.apps + ")")); });
    sel.value = state.category;

    var featWrap = document.getElementById("feature-chips");
    featWrap.textContent = "";
    state.features.forEach(function (f) {
      if (!f.apps) return;
      var btn = el("button", { type: "button", class: "bs-chip", "aria-pressed": state.need.indexOf(f.id) !== -1 ? "true" : "false" }, f.name);
      btn.addEventListener("click", function () {
        var idx = state.need.indexOf(f.id);
        if (idx === -1) state.need.push(f.id);
        else state.need.splice(idx, 1);
        syncUrl(); renderFilterControls(); renderCatalog();
      });
      featWrap.appendChild(btn);
    });
  }

  function renderCompare() {
    var bar = document.getElementById("compare-bar");
    var panel = document.getElementById("compare-panel");
    if (!state.compare.length) { bar.hidden = true; panel.hidden = true; panel.textContent = ""; return; }
    bar.hidden = false;
    document.getElementById("compare-summary").textContent = "Compare (" + state.compare.length + "/4): " + state.compare.join(", ");
  }

  function showCompareTable() {
    var panel = document.getElementById("compare-panel");
    panel.textContent = "";
    if (state.compare.length < 2) {
      panel.hidden = false;
      panel.appendChild(el("p", { class: "bs-rail-note" }, "Pick at least 2 apps."));
      return;
    }
    var selected = state.compare.map(function (id) { return state.apps.find(function (a) { return a.id === id; }); }).filter(Boolean);
    var featIds = [];
    selected.forEach(function (a) { a.features.forEach(function (f) { if (featIds.indexOf(f) === -1) featIds.push(f); }); });
    featIds.sort();
    var table = el("table", { class: "bs-table" });
    var thead = el("thead");
    var hr = el("tr");
    hr.appendChild(el("th", null, "Field"));
    selected.forEach(function (a) { hr.appendChild(el("th", null, a.name)); });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el("tbody");
    [
      ["Category", function (a) { return a.category; }],
      ["License", function (a) { return a.license || "—"; }],
      ["Stars", function (a) { return a.official ? "monorepo" : String(a.stars); }],
      ["Replaces", function (a) { return a.replaces.map(function (r) { return r.id + " (" + r.relation + ")"; }).join(", ") || "—"; }]
    ].forEach(function (pair) {
      var tr = el("tr");
      tr.appendChild(el("th", null, pair[0]));
      selected.forEach(function (a) { tr.appendChild(el("td", null, pair[1](a))); });
      tbody.appendChild(tr);
    });
    featIds.forEach(function (fid) {
      var tr = el("tr");
      tr.appendChild(el("th", null, fid));
      selected.forEach(function (a) { tr.appendChild(el("td", null, a.features.indexOf(fid) !== -1 ? "yes" : "unknown")); });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    panel.appendChild(table);
    panel.hidden = false;
  }

  function loadDataPreview(url) {
    document.getElementById("data-raw-link").setAttribute("href", url);
    var pre = document.getElementById("data-preview");
    pre.textContent = "Loading...";
    fetch(url).then(function (r) { return r.text(); }).then(function (txt) {
      pre.textContent = txt.length > 2000 ? txt.slice(0, 2000) + "\n... (truncated)" : txt;
      pre.dataset.raw = txt;
    }).catch(function () { pre.textContent = "Failed to load."; });
  }

  function bindTabs() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-qs]"), function (btn) {
      btn.addEventListener("click", function () {
        state.activeQs = btn.getAttribute("data-qs");
        Array.prototype.forEach.call(btn.parentElement.querySelectorAll("[data-qs]"), function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
        renderTokens(document.getElementById("qs-code"), QUICKSTART[state.activeQs].lines);
        moveIndicator(btn.parentElement);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-chart]"), function (btn) {
      btn.addEventListener("click", function () {
        state.activeChart = btn.getAttribute("data-chart");
        Array.prototype.forEach.call(btn.parentElement.querySelectorAll("[data-chart]"), function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
        renderChart();
        moveIndicator(btn.parentElement);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-fx]"), function (btn) {
      btn.addEventListener("click", function () {
        state.activeFx = btn.getAttribute("data-fx");
        Array.prototype.forEach.call(btn.parentElement.querySelectorAll("[data-fx]"), function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
        renderEffectsDeck();
        moveIndicator(btn.parentElement);
      });
    });
  }

  function bindControls() {
    document.getElementById("qs-copy").addEventListener("click", function () { copyText(this, QUICKSTART[state.activeQs].text); });
    document.getElementById("sim-copy").addEventListener("click", function () { copyText(this, document.getElementById("sim-cmd").dataset.raw || ""); });
    document.getElementById("fx-copy").addEventListener("click", function () { copyText(this, EFFECTS_DECK[state.activeFx].raw); });
    document.getElementById("data-copy").addEventListener("click", function () { copyText(this, document.getElementById("data-preview").dataset.raw || ""); });
    document.getElementById("data-select").addEventListener("change", function (ev) { loadDataPreview(ev.target.value); });
    document.getElementById("sim-preset").addEventListener("change", function (ev) {
      var k = ev.target.value;
      if (k && Object.prototype.hasOwnProperty.call(SIM_PRESETS, k)) {
        state.simSelected = SIM_PRESETS[k].slice();
        renderTransfuseSim();
      }
      ev.target.value = "";
    });
    document.getElementById("rank-input").addEventListener("input", function (ev) { state.rankQuery = ev.target.value; renderRankingLab(); });
    document.getElementById("search-input").addEventListener("input", function (ev) { state.query = ev.target.value; syncUrl(); renderCatalog(); });
    document.getElementById("sort-select").addEventListener("change", function (ev) { state.sort = ev.target.value; renderCatalog(); });
    document.getElementById("category-select").addEventListener("change", function (ev) { state.category = ev.target.value; syncUrl(); renderCatalog(); });
    document.getElementById("official-only").addEventListener("change", function (ev) { state.officialOnly = ev.target.checked; syncUrl(); renderCatalog(); });
    document.getElementById("gui-only").addEventListener("change", function (ev) { state.guiOnly = ev.target.checked; syncUrl(); renderCatalog(); });
    document.getElementById("include-unknown").addEventListener("change", function (ev) { state.includeUnknown = ev.target.checked; renderCatalog(); });
    document.getElementById("clear-filters").addEventListener("click", function () {
      state.query = ""; state.sort = "relevance"; state.category = ""; state.need = [];
      state.officialOnly = false; state.guiOnly = false; state.includeUnknown = false;
      document.getElementById("search-input").value = "";
      document.getElementById("sort-select").value = "relevance";
      document.getElementById("official-only").checked = false;
      document.getElementById("gui-only").checked = false;
      document.getElementById("include-unknown").checked = false;
      syncUrl(); renderFilterControls(); renderCatalog();
    });
    document.getElementById("compare-open").addEventListener("click", showCompareTable);
    document.getElementById("compare-clear").addEventListener("click", function () { state.compare = []; renderCompare(); renderCatalog(); });
    document.getElementById("drawer-close").addEventListener("click", closeInspector);
    document.getElementById("drawer-backdrop").addEventListener("click", function (ev) { if (ev.target.id === "drawer-backdrop") closeInspector(); });
    window.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeInspector(); });
    window.addEventListener("resize", refreshAllIndicators);
  }

  function initScrollSpy() {
    if (!window.IntersectionObserver) return;
    var links = Array.prototype.slice.call(document.querySelectorAll('.bs-nav-links a[href^="#"]'));
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        if (map[e.target.id]) map[e.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    Object.keys(map).forEach(function (id) {
      var node = document.getElementById(id);
      if (node) io.observe(node);
    });
  }

  function boot() {
    initTheme();
    initInkCanvas();
    restoreUrl();
    bindTabs();
    bindControls();
    initScrollSpy();
    renderTokens(document.getElementById("qs-code"), QUICKSTART.cli.lines);
    renderEffectsDeck();
    loadDataPreview("./api/v1/index.json");
    refreshAllIndicators();

    Promise.all([
      fetch("./api/v1/apps.json").then(function (r) { return r.json(); }),
      fetch("./api/v1/incumbents.json").then(function (r) { return r.json(); }),
      fetch("./api/v1/features.json").then(function (r) { return r.json(); }),
      fetch("./api/v1/categories.json").then(function (r) { return r.json(); })
    ]).then(function (res) {
      state.snapshot = res[0].snapshot || "";
      state.apps = res[0].items || [];
      state.incumbents = res[1].items || [];
      state.features = res[2].items || [];
      state.categories = res[3].items || [];
      renderKpis();
      renderChart();
      renderTransfuseSim();
      renderRankingLab();
      renderFilterControls();
      renderCatalog();
      renderCompare();
      refreshAllIndicators();
    }).catch(function () {
      document.getElementById("result-count").textContent = "Unavailable";
    });
  }

  boot();
})();
