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
      text: "blood build bloodbank.main -o build/bloodbank\n./build/bloodbank search grep\n./build/bloodbank compare bgrep leech\n./build/bloodbank transfuse",
      lines: [
        [["tk-f", "blood"], ["", " build bloodbank.main -o build/bloodbank"]],
        [["tk-f", "./build/bloodbank"], ["", " search "], ["tk-s", "grep"]],
        [["tk-f", "./build/bloodbank"], ["", " compare "], ["tk-s", "bgrep leech"]],
        [["tk-f", "./build/bloodbank"], ["", " transfuse"]]
      ]
    },
    devenv: {
      text: "cd ~/projects/bloodbank\ndirenv allow\ndevenv shell -- check",
      lines: [
        [["tk-f", "cd"], ["", " ~/projects/bloodbank"]],
        [["tk-f", "direnv"], ["", " allow"]],
        [["tk-f", "devenv"], ["", " shell -- "], ["tk-s", "check"], ["tk-c", "  # registry + web + blood check/lint/test"]]
      ]
    },
    registry: {
      text: "python3 tools/build_registry.py --write\npython3 tools/build_registry.py --check\nnode --check site/theme.js && node --check site/app.js",
      lines: [
        [["tk-f", "python3"], ["", " tools/build_registry.py "], ["tk-k", "--write"]],
        [["tk-f", "python3"], ["", " tools/build_registry.py "], ["tk-k", "--check"]],
        [["tk-f", "node"], ["", " --check site/theme.js && "], ["tk-f", "node"], ["", " --check site/app.js"]]
      ]
    }
  };

  var EFFECTS_DECK = {
    pure: {
      file: "pkg/core/search.blood",
      fnLabel: "bloodbank_core.search_apps",
      wires: [],
      caption: "caps: [] — zero filesystem, zero env, zero network. Pure function usable from CLI, tests, and future WASM.",
      raw: "pub fn search_apps(apps: Vec<AppEntry>, query: SearchQuery) -> Vec<SearchResult>",
      lines: [
        [["tk-k", "pub fn"], ["", " "], ["tk-f", "search_apps"], ["tk-p", "("], ["", "apps: "], ["tk-t", "Vec<AppEntry>"], ["tk-p", ", "], ["", "query: "], ["tk-t", "SearchQuery"], ["tk-p", ") -> "], ["tk-t", "Vec<SearchResult>"], ["tk-p", " {"]],
        [["tk-c", "    // No `needs { ... }` clause => compiler proves zero host authority"]],
        [["", "    "], ["tk-k", "let"], ["", " hits: "], ["tk-t", "Vec<SearchResult>"], ["", " = "], ["tk-p", "[]"]],
        [["", "    hits.sort_by "], ["tk-p", "{"], ["", " a, b => "], ["tk-k", "if"], ["", " a.score > b.score "], ["tk-p", "{"], ["", " .Less "], ["tk-p", "}"], ["", " "], ["tk-k", "else"], ["", " "], ["tk-p", "{"], ["", " .Greater "], ["tk-p", "} }"]],
        [["tk-p", "}"]]
      ]
    },
    json: {
      file: "pkg/core/catalog_json.blood",
      fnLabel: "decode_apps_json",
      wires: [],
      caption: "Consumes raw [u8] bytes via std.json.Cursor. Typed failure channel: fails { std.json.Bad }.",
      raw: "pub fn decode_apps_json(bytes: [u8]) -> Vec<AppEntry> fails { std.json.Bad }",
      lines: [
        [["tk-k", "pub fn"], ["", " "], ["tk-f", "decode_apps_json"], ["tk-p", "("], ["", "bytes: "], ["tk-t", "[u8]"], ["tk-p", ") -> "], ["tk-t", "Vec<AppEntry>"], ["", " "], ["tk-k", "fails"], ["", " "], ["tk-p", "{"], ["", " std.json."], ["tk-t", "Bad"], ["", " "], ["tk-p", "} {"]],
        [["", "    "], ["tk-k", "let"], ["", " root: std.json."], ["tk-t", "Cursor"], ["", " = std.json."], ["tk-t", "Cursor"], ["", "."], ["tk-f", "new"], ["tk-p", "("], ["", "bytes"], ["tk-p", ")"]],
        [["", "    "], ["tk-k", "let"], ["", " items: std.json."], ["tk-t", "Cursor"], ["", " = root."], ["tk-f", "field"], ["tk-p", "("], ["tk-s", "\"items\""], ["tk-p", ")?"]],
        [["", "    "], ["tk-k", "loop"], ["", " "], ["tk-p", "{"], ["", " "], ["tk-k", "let"], ["", " .Some(elem) = items."], ["tk-f", "next_elem"], ["tk-p", "()? "], ["tk-k", "else"], ["", " "], ["tk-p", "{"], ["", " "], ["tk-k", "break"], ["", " "], ["tk-p", "} }"]],
        [["tk-p", "}"]]
      ]
    },
    cli: {
      file: "apps/bloodbank/main.blood",
      fnLabel: "bloodbank.cmd_transfuse",
      wires: ["env", "fs", "stdio"],
      caption: "Explicit Host effects: reads PATH via Env, probes binaries via Fs, prints locally via Stdio (zero telemetry).",
      raw: "priv fn cmd_transfuse() -> u8 needs { std.sys.Env, std.sys.Fs, std.sys.Stdio } fails { std.sys.IoError, std.json.Bad }",
      lines: [
        [["tk-k", "priv fn"], ["", " "], ["tk-f", "cmd_transfuse"], ["tk-p", "() -> "], ["tk-t", "u8"]],
        [["", "    "], ["tk-k", "needs"], ["", " "], ["tk-p", "{"], ["", " std.sys."], ["tk-t", "Env"], ["tk-p", ", "], ["", "std.sys."], ["tk-t", "Fs"], ["tk-p", ", "], ["", "std.sys."], ["tk-t", "Stdio"], ["", " "], ["tk-p", "}"]],
        [["", "    "], ["tk-k", "fails"], ["", " "], ["tk-p", "{"], ["", " std.sys."], ["tk-t", "IoError"], ["tk-p", ", "], ["", "std.json."], ["tk-t", "Bad"], ["", " "], ["tk-p", "} {"]],
        [["", "    "], ["tk-k", "let"], ["", " raw = std.sys."], ["tk-t", "Fs"], ["", "."], ["tk-f", "read_regular_bounded"], ["tk-p", "("], ["", "path, "], ["tk-n", "8388608"], ["tk-p", ")?"]],
        [["", "    "], ["tk-k", "let"], ["", " matches = bloodbank_core."], ["tk-f", "match_installed_commands"], ["tk-p", "("], ["", "found_cmds, incumbents, apps"], ["tk-p", ")"]],
        [["tk-p", "}"]]
      ]
    },
    guard: {
      file: "apps/bloodbank/main.blood",
      fnLabel: "bloodbank install (fail-closed)",
      wires: ["stdio"],
      caption: "Blood crypto/TLS is pre-alpha and unaudited: remote install refuses execution (exit 1) until system curl + sha256sum are wired.",
      raw: "\"install\" => { write_line(\"Refusing unverified remote install...\")?; 1 }",
      lines: [
        [["tk-s", "\"install\""], ["", " => "], ["tk-p", "{"]],
        [["", "    "], ["tk-f", "write_line"], ["tk-p", "("], ["tk-s", "\"Refusing unverified remote install until SHA-256 pinning and system curl verifier are wired.\""], ["tk-p", ")?"]],
        [["", "    "], ["tk-n", "1"]],
        [["tk-p", "}"]]
      ]
    }
  };

  var RANK_SOURCE_LINES = [
    [["tk-k", "if"], ["", " app.id == token || app.name == token "], ["tk-p", "{"], ["", " score += "], ["tk-n", "100"], ["", " "], ["tk-p", "}"]],
    [["tk-k", "else if"], ["", " app.id.contains(token) || app.name.contains(token) "], ["tk-p", "{"], ["", " score += "], ["tk-n", "45"], ["", " "], ["tk-p", "}"]],
    [["tk-k", "for"], ["", " rep "], ["tk-k", "in"], ["", " app.replaces.view_of() "], ["tk-p", "{"], ["", " exact: "], ["tk-n", "+80"], ["", " · partial: "], ["tk-n", "+30"], ["", " "], ["tk-p", "}"]],
    [["tk-k", "if"], ["", " app.category == token "], ["tk-p", "{"], ["", " score += "], ["tk-n", "20"], ["", " "], ["tk-p", "}"]],
    [["tk-k", "if"], ["", " app.description.contains(token) "], ["tk-p", "{"], ["", " score += "], ["tk-n", "15"], ["", " "], ["tk-p", "}"]],
    [["tk-k", "for"], ["", " feat "], ["tk-k", "in"], ["", " app.features.view_of() "], ["tk-p", "{"], ["", " exact: "], ["tk-n", "+25"], ["", " "], ["tk-p", "}"]],
    [["tk-c", "// Tie-break bonuses applied when all tokens match:"]],
    [["tk-k", "if"], ["", " app.official "], ["tk-p", "{"], ["", " total += "], ["tk-n", "10"], ["", " "], ["tk-p", "}"], ["", "  "], ["tk-k", "if"], ["", " app.stars > "], ["tk-n", "0"], ["", " "], ["tk-p", "{"], ["", " total += "], ["tk-n", "5"], ["", " "], ["tk-p", "}"]]
  ];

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
        if (attrs[k] !== null && attrs[k] !== undefined) {
          node.setAttribute(k, String(attrs[k]));
        }
      });
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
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
      }, 1200);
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
    var left = active.offsetLeft;
    var width = active.offsetWidth;
    bar.style.transform = "translateX(" + left + "px) scaleX(" + (width / 100) + ")";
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
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "rgba(239,35,60,0.28)";
    }

    function addRipple(x, y, strength) {
      if (ripples.length > 14) ripples.shift();
      ripples.push({ x: x, y: y, r: 8, max: 150 + strength * 120, alpha: 0.45 * strength });
      if (!raf) raf = requestAnimationFrame(step);
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      var ink = readColor("--bs-canvas-ink");
      var ring = readColor("--bs-canvas-ring");
      for (var i = ripples.length - 1; i >= 0; i--) {
        var p = ripples[i];
        p.r += 3.2;
        p.alpha *= 0.962;
        if (p.alpha < 0.015 || p.r > p.max) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = i % 2 === 0 ? ink : ring;
        ctx.lineWidth = 1.4;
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
      if (now - lastMove < 95) return;
      lastMove = now;
      var rect = hero.getBoundingClientRect();
      addRipple(ev.clientX - rect.left, ev.clientY - rect.top, 0.7);
    });
    state.inkStir = function (strength) {
      addRipple(width * 0.22 + Math.random() * width * 0.56, height * 0.28 + Math.random() * height * 0.42, strength || 1.0);
    };
    state.inkStir(0.95);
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
    if (state.inkStir) state.inkStir(1.0);
  }

  function initTheme() {
    var saved = "suspense-dark";
    try {
      var raw = localStorage.getItem(THEME_KEY);
      if (raw && THEME_COLORS[raw]) saved = raw;
    } catch (_) {}
    applyTheme(saved);
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-theme]"), function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-set-theme"));
      });
    });
  }

  function animateNumber(node, target) {
    if (REDUCED_MOTION || target === 0) {
      node.textContent = target.toLocaleString();
      return;
    }
    var start = performance.now();
    var dur = 540;
    function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      node.textContent = Math.round(target * eased).toLocaleString();
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderKpis() {
    var wrap = document.getElementById("kpi-grid");
    wrap.textContent = "";
    var official = state.apps.filter(function (a) { return a.official; }).length;
    var starsSum = state.apps.reduce(function (acc, a) { return acc + (a.official ? 0 : (a.stars || 0)); }, 0);
    var activeInc = state.incumbents.filter(function (i) { return i.alternatives && i.alternatives.length > 0; }).length;
    var items = [
      [state.apps.length, "verified apps"],
      [official, "official monorepo"],
      [activeInc, "replaced tools"],
      [state.features.length, "feature taxonomy"],
      [starsSum, "community stars"]
    ];
    items.forEach(function (pair) {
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
      var desc = app.description.toLowerCase();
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
      if (desc.indexOf(tok) !== -1) sMeta += 15;
      if (app.features.indexOf(tok) !== -1) sFeat += 25;
      if (sId + sRep + sFeat + sMeta === 0) {
        b.matched = false;
        return b;
      }
      b.id += sId;
      b.rep += sRep;
      b.feat += sFeat;
      b.meta += sMeta;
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
        return { label: c.id, val: c.apps, text: c.apps + " apps" };
      });
      cap.textContent = "App distribution by category (snapshot " + state.snapshot + ").";
      tot.textContent = state.apps.length + " total";
    } else if (state.activeChart === "features") {
      rows = state.features.slice().sort(function (a, b) { return b.apps - a.apps; }).slice(0, 10).map(function (f) {
        return { label: f.name, val: f.apps, text: f.apps + " apps" };
      });
      cap.textContent = "Verified feature claims only. Omitted claims stay unknown, never counted as no.";
      tot.textContent = state.features.length + " features";
    } else if (state.activeChart === "stars") {
      rows = state.apps.filter(function (a) { return !a.official && a.stars > 0; })
        .sort(function (a, b) { return b.stars - a.stars; }).slice(0, 10)
        .map(function (a) { return { label: a.name, val: a.stars, text: a.stars.toLocaleString() + " ★" }; });
      cap.textContent = "Top standalone community repos by GitHub stars (anomalyco/blood monorepo excluded to avoid double-counting).";
      tot.textContent = "snapshot " + state.snapshot;
    } else {
      rows = state.incumbents.filter(function (i) { return i.alternatives && i.alternatives.length > 0; })
        .sort(function (a, b) { return b.alternatives.length - a.alternatives.length || a.id.localeCompare(b.id); })
        .slice(0, 10).map(function (i) {
          return { label: i.id, val: i.alternatives.length, text: i.alternatives.length + " alt" + (i.alternatives.length === 1 ? "" : "s") };
        });
      cap.textContent = "Incumbent tools with the most verified Blood alternatives in the catalog.";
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
      fills.push([fill, Math.max(4, Math.round((r.val / max) * 100))]);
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
      var cls = best.relation === "direct" ? "bs-badge bs-badge-direct" : "bs-badge bs-badge-partial";
      results.appendChild(el("span", { class: cls, title: best.note || "" }, inc.id + " -> " + best.id + " (" + best.relation + ")"));
      cmdLines.push("./build/bloodbank info " + best.id);
    });

    var total = direct + partial;
    document.getElementById("sim-summary").textContent = total
      ? total + " replacement(s): " + direct + " direct, " + partial + " partial/similar."
      : "Select tools above to compute Blood replacements.";
    document.getElementById("sim-ratio-label").textContent = total
      ? Math.round((direct / total) * 100) + "% direct parity"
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
      renderTokens(cmdPre, [[["tk-c", "# select at least one incumbent tool above"]]]);
    }
    cmdPre.dataset.raw = cmdLines.join("\n") || "# no tools selected";
  }

  function renderRankingLab() {
    var presetWrap = document.getElementById("rank-presets");
    if (!presetWrap.childNodes.length) {
      ["grep", "jq", "du", "simd", "gui", "tui", "diff"].forEach(function (q) {
        var b = el("button", { type: "button", class: "bs-chip", "aria-pressed": state.rankQuery === q ? "true" : "false" }, q);
        b.addEventListener("click", function () {
          state.rankQuery = q;
          document.getElementById("rank-input").value = q;
          Array.prototype.forEach.call(presetWrap.children, function (c) {
            c.setAttribute("aria-pressed", c.textContent === q ? "true" : "false");
          });
          renderRankingLab();
        });
        presetWrap.appendChild(b);
      });
    }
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
      bars.appendChild(el("p", { class: "bs-rail-note" }, "No app matched all tokens."));
      return;
    }
    top.forEach(function (entry) {
      var row = el("div", { class: "bs-stack-row" });
      row.appendChild(el("span", { class: "bs-chart-label" }, entry.app.id));
      var track = el("div", { class: "bs-stack-track" });
      [["bs-seg-id", entry.b.id, "id/name"], ["bs-seg-rep", entry.b.rep, "replaces"], ["bs-seg-feat", entry.b.feat, "feature"], ["bs-seg-meta", entry.b.meta, "meta"]].forEach(function (s) {
        if (s[1] <= 0) return;
        var seg = el("div", { class: "bs-seg " + s[0], title: s[2] + ": +" + s[1] });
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
    document.getElementById("fx-file").textContent = fx.file;
    document.getElementById("wire-fn-label").textContent = fx.fnLabel;
    document.getElementById("wire-caption").textContent = fx.caption;
    renderTokens(document.getElementById("fx-code"), fx.lines);
    ["env", "fs", "stdio"].forEach(function (w) {
      var on = fx.wires.indexOf(w) !== -1;
      document.getElementById("wire-" + w).classList.toggle("is-active", on);
      document.getElementById("node-" + w).classList.toggle("is-active", on);
    });
    document.getElementById("wire-pure").classList.toggle("is-active", fx.wires.length === 0);
    document.getElementById("node-pure").classList.toggle("is-active", fx.wires.length === 0);
  }

  function openInspector(app) {
    var back = document.getElementById("drawer-backdrop");
    var body = document.getElementById("drawer-body");
    document.getElementById("drawer-title").textContent = app.name;
    document.getElementById("drawer-sub").textContent = app.category + " · " + (app.official ? "official anomalyco/blood" : app.stars + " GitHub stars") + " · " + (app.license || "no license declared");
    body.textContent = "";
    body.appendChild(el("p", null, app.description));

    var badges = el("div", { class: "bs-badges" });
    if (app.official) badges.appendChild(el("span", { class: "bs-badge bs-badge-official" }, "official"));
    badges.appendChild(el("span", { class: "bs-badge" }, app.checksum_verified ? "sha256 pinned" : "checksum unverified"));
    app.replaces.forEach(function (r) {
      badges.appendChild(el("span", { class: r.relation === "direct" ? "bs-badge bs-badge-direct" : "bs-badge bs-badge-partial" }, "replaces " + r.id + " (" + r.relation + ")"));
    });
    app.features.forEach(function (f) {
      badges.appendChild(el("span", { class: "bs-badge bs-badge-info" }, f));
    });
    body.appendChild(badges);

    var linkRow = el("div", { class: "bs-badges" });
    linkRow.appendChild(el("a", { class: "bs-btn", href: app.url, target: "_blank", rel: "noopener noreferrer" }, "Open repository"));
    var infoCmd = "./build/bloodbank info " + app.id;
    var copyInfo = el("button", { type: "button", class: "bs-copy-btn" }, "copy cli");
    copyInfo.addEventListener("click", function () { copyText(copyInfo, infoCmd); });
    linkRow.appendChild(copyInfo);
    body.appendChild(linkRow);

    var tomlLines = [
      [["tk-k", "id"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.id)]],
      [["tk-k", "name"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.name)]],
      [["tk-k", "repository"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.repository)]],
      [["tk-k", "category"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.category)]],
      [["tk-k", "license"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.license || "")]],
      [["tk-k", "official"], ["tk-p", " = "], ["tk-n", String(app.official)]],
      [["tk-k", "verified_at"], ["tk-p", " = "], ["tk-s", JSON.stringify(app.verified_at || "")]]
    ];
    var pre = el("pre", { class: "bs-source" });
    renderTokens(pre, tomlLines);
    var det = el("details", { class: "bs-details", open: "open" });
    det.appendChild(el("summary", null, "Manifest snippet (registry/apps/" + app.id + ".toml)"));
    var db = el("div", { class: "bs-details-body" });
    db.appendChild(pre);
    det.appendChild(db);
    body.appendChild(det);

    var featDet = el("details", { class: "bs-details" });
    featDet.appendChild(el("summary", null, "Feature claims (unknown != no)"));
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
    try {
      window.history.replaceState(null, "", qs ? ("?" + qs) : window.location.pathname);
    } catch (_) {}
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
      if (!hasAll) {
        if (!state.includeUnknown) { unknownLeftOut += 1; return; }
      }
      rows.push({ app: app, score: br.total, missingClaim: !hasAll });
    });

    rows.sort(function (a, b) {
      if (state.sort === "name") return a.app.name.localeCompare(b.app.name);
      if (state.sort === "stars") return (b.app.stars - a.app.stars) || a.app.id.localeCompare(b.app.id);
      if (a.missingClaim !== b.missingClaim) return a.missingClaim ? 1 : -1;
      return (b.score - a.score) || (b.app.stars - a.app.stars) || a.app.id.localeCompare(b.app.id);
    });

    document.getElementById("result-count").textContent = rows.length + " app" + (rows.length === 1 ? "" : "s") + " shown";
    document.getElementById("unknown-note").textContent = unknownLeftOut > 0
      ? unknownLeftOut + " app(s) have no claim yet for selected features (unknown, not missing)."
      : "";

    var grid = document.getElementById("apps-grid");
    grid.textContent = "";
    if (!rows.length) {
      grid.appendChild(el("p", null, "No matching apps in the current snapshot."));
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
      app.replaces.forEach(function (r) {
        badges.appendChild(el("span", {
          class: r.relation === "direct" ? "bs-badge bs-badge-direct" : "bs-badge bs-badge-partial",
          title: r.note || ""
        }, "replaces " + r.id + " (" + r.relation + ")"));
      });
      app.features.forEach(function (f) { badges.appendChild(el("span", { class: "bs-badge bs-badge-info" }, f)); });
      if (row.missingClaim) badges.appendChild(el("span", { class: "bs-badge" }, "claim unknown"));
      card.appendChild(badges);

      var foot = el("div", { class: "bs-card-foot" });
      foot.appendChild(el("span", null, (app.license || "no license") + " · " + (app.official ? "monorepo" : app.stars + " ★")));
      var actions = el("div", { class: "bs-card-actions" });
      var insBtn = el("button", { type: "button", class: "bs-btn" }, "Inspect");
      insBtn.addEventListener("click", function () { openInspector(app); });
      actions.appendChild(insBtn);

      var cmpActive = state.compare.indexOf(app.id) !== -1;
      var cmpBtn = el("button", { type: "button", class: "bs-btn", "aria-pressed": cmpActive ? "true" : "false" }, cmpActive ? "Picked" : "Compare");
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
    state.categories.forEach(function (c) {
      sel.appendChild(el("option", { value: c.id }, c.id + " (" + c.apps + ")"));
    });
    sel.value = state.category;

    var catWrap = document.getElementById("category-chips");
    catWrap.textContent = "";
    var allBtn = el("button", { type: "button", class: "bs-chip", "aria-pressed": state.category === "" ? "true" : "false" }, "all");
    allBtn.addEventListener("click", function () { state.category = ""; syncUrl(); renderFilterControls(); renderCatalog(); });
    catWrap.appendChild(allBtn);
    state.categories.forEach(function (c) {
      var btn = el("button", { type: "button", class: "bs-chip", "aria-pressed": state.category === c.id ? "true" : "false" }, c.id);
      btn.addEventListener("click", function () {
        state.category = state.category === c.id ? "" : c.id;
        syncUrl();
        renderFilterControls();
        renderCatalog();
      });
      catWrap.appendChild(btn);
    });

    var featWrap = document.getElementById("feature-chips");
    featWrap.textContent = "";
    state.features.forEach(function (f) {
      if (!f.apps) return;
      var active = state.need.indexOf(f.id) !== -1;
      var btn = el("button", { type: "button", class: "bs-chip", "aria-pressed": active ? "true" : "false", title: f.description }, f.name + " (" + f.apps + ")");
      btn.addEventListener("click", function () {
        var idx = state.need.indexOf(f.id);
        if (idx === -1) state.need.push(f.id);
        else state.need.splice(idx, 1);
        syncUrl();
        renderFilterControls();
        renderCatalog();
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
      panel.appendChild(el("p", { class: "bs-rail-note" }, "Select at least 2 apps to compare side by side."));
      return;
    }
    var selected = state.compare.map(function (id) { return state.apps.find(function (a) { return a.id === id; }); }).filter(Boolean);
    var featIds = [];
    selected.forEach(function (a) { a.features.forEach(function (f) { if (featIds.indexOf(f) === -1) featIds.push(f); }); });
    featIds.sort();
    var table = el("table", { class: "bs-table" });
    var thead = el("thead");
    var hr = el("tr");
    hr.appendChild(el("th", null, "Feature"));
    selected.forEach(function (a) { hr.appendChild(el("th", null, a.name)); });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el("tbody");
    [
      ["Category", function (a) { return a.category; }],
      ["License", function (a) { return a.license || "none declared"; }],
      ["Stars", function (a) { return a.official ? "monorepo" : String(a.stars); }],
      ["Replaces", function (a) { return a.replaces.map(function (r) { return r.id + " (" + r.relation + ")"; }).join(", ") || "-"; }]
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
    pre.textContent = "Loading " + url + "...";
    fetch(url).then(function (r) { return r.text(); }).then(function (txt) {
      var clipped = txt.length > 2600 ? txt.slice(0, 2600) + "\n... (truncated; click Open raw for full JSON)" : txt;
      pre.textContent = clipped;
      pre.dataset.raw = txt;
    }).catch(function () {
      pre.textContent = "Failed to load " + url;
    });
  }

  function bindTabs() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-qs]"), function (btn) {
      btn.addEventListener("click", function () {
        state.activeQs = btn.getAttribute("data-qs");
        Array.prototype.forEach.call(btn.parentElement.querySelectorAll("[data-qs]"), function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        renderTokens(document.getElementById("qs-code"), QUICKSTART[state.activeQs].lines);
        moveIndicator(btn.parentElement);
        if (state.inkStir) state.inkStir(0.75);
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-chart]"), function (btn) {
      btn.addEventListener("click", function () {
        state.activeChart = btn.getAttribute("data-chart");
        Array.prototype.forEach.call(btn.parentElement.querySelectorAll("[data-chart]"), function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        renderChart();
        moveIndicator(btn.parentElement);
        if (state.inkStir) state.inkStir(0.8);
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-fx]"), function (btn) {
      btn.addEventListener("click", function () {
        state.activeFx = btn.getAttribute("data-fx");
        Array.prototype.forEach.call(btn.parentElement.querySelectorAll("[data-fx]"), function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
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

    document.getElementById("rank-input").addEventListener("input", function (ev) {
      state.rankQuery = ev.target.value;
      renderRankingLab();
    });

    document.getElementById("search-input").addEventListener("input", function (ev) {
      state.query = ev.target.value;
      syncUrl();
      renderCatalog();
    });
    document.getElementById("sort-select").addEventListener("change", function (ev) { state.sort = ev.target.value; renderCatalog(); });
    document.getElementById("category-select").addEventListener("change", function (ev) { state.category = ev.target.value; syncUrl(); renderFilterControls(); renderCatalog(); });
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
    document.getElementById("drawer-backdrop").addEventListener("click", function (ev) {
      if (ev.target.id === "drawer-backdrop") closeInspector();
    });
    window.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeInspector();
    });
    window.addEventListener("resize", refreshAllIndicators);
  }

  function initScrollSpy() {
    if (!window.IntersectionObserver) return;
    var links = Array.prototype.slice.call(document.querySelectorAll('.bs-topbar a[href^="#"]'));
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
    renderTokens(document.getElementById("rank-source"), RANK_SOURCE_LINES);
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
      document.getElementById("chart-caption").textContent = "Failed to load ./api/v1/*.json (serve via HTTP).";
      document.getElementById("result-count").textContent = "Unavailable";
    });
  }

  boot();
})();
