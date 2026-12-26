(function () {
  "use strict";

  var THEME_KEY = "bloodbank:theme";
  var THEME_COLORS = {
    "suspense-dark": "#0B0E14",
    "didatico-m3": "#FFFFFF",
    espresso: "#14100E",
    blood: "#0A0A0A"
  };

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
    compare: []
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

  function applyTheme(name) {
    if (!THEME_COLORS[name]) name = "suspense-dark";
    document.documentElement.setAttribute("data-theme", name);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[name]);
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-theme]"), function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-theme") === name ? "true" : "false");
    });
    try { localStorage.setItem(THEME_KEY, name); } catch (_) {}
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

  function scoreApp(app, tokens, incumbentMap) {
    if (!tokens.length) {
      return (app.official ? 10 : 0) + (app.stars > 0 ? 5 : 0);
    }
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var s = 0;
      var id = app.id.toLowerCase();
      var name = app.name.toLowerCase();
      var desc = app.description.toLowerCase();
      if (id === tok || name === tok) s += 100;
      else if (id.indexOf(tok) !== -1 || name.indexOf(tok) !== -1) s += 45;

      for (var r = 0; r < app.replaces.length; r++) {
        var repId = app.replaces[r].id.toLowerCase();
        var inc = incumbentMap[repId];
        if (repId === tok) s += 80;
        else if (repId.indexOf(tok) !== -1) s += 30;
        else if (inc && inc.aliases.some(function (a) { return a.toLowerCase() === tok; })) s += 70;
      }
      if (app.category.toLowerCase() === tok) s += 20;
      if (desc.indexOf(tok) !== -1) s += 15;
      if (app.features.indexOf(tok) !== -1) s += 25;
      if (s === 0) return -1;
      total += s;
    }
    if (app.official) total += 10;
    if (app.stars > 0) total += 5;
    return total;
  }

  function filterAndSort() {
    var incMap = {};
    state.incumbents.forEach(function (i) { incMap[i.id.toLowerCase()] = i; });
    var rawQ = state.query.trim().toLowerCase();
    var tokens = rawQ ? rawQ.split(/\s+/) : [];
    var unknownLeftOut = 0;
    var rows = [];

    state.apps.forEach(function (app) {
      if (state.category && app.category !== state.category) return;
      if (state.officialOnly && !app.official) return;
      if (state.guiOnly && !app.gui) return;
      var score = scoreApp(app, tokens, incMap);
      if (score < 0) return;

      var hasAll = state.need.every(function (fid) {
        return app.features.indexOf(fid) !== -1;
      });
      if (!hasAll) {
        if (!state.includeUnknown) {
          unknownLeftOut += 1;
          return;
        }
        score = Math.max(0, score - 1);
      }
      rows.push({ app: app, score: score, missingClaim: !hasAll });
    });

    rows.sort(function (a, b) {
      if (state.sort === "name") return a.app.name.localeCompare(b.app.name);
      if (state.sort === "stars") return (b.app.stars - a.app.stars) || a.app.id.localeCompare(b.app.id);
      if (a.missingClaim !== b.missingClaim) return a.missingClaim ? 1 : -1;
      return (b.score - a.score) || (b.app.stars - a.app.stars) || a.app.id.localeCompare(b.app.id);
    });

    return { rows: rows, unknownLeftOut: unknownLeftOut };
  }

  function renderFilters() {
    var catWrap = document.getElementById("category-chips");
    catWrap.textContent = "";
    var allBtn = el("button", { type: "button", class: "bs-chip", "aria-pressed": state.category === "" ? "true" : "false" }, "all");
    allBtn.addEventListener("click", function () { state.category = ""; renderAll(); });
    catWrap.appendChild(allBtn);

    state.categories.forEach(function (c) {
      var btn = el("button", {
        type: "button",
        class: "bs-chip",
        "aria-pressed": state.category === c.id ? "true" : "false"
      }, c.id + " (" + c.apps + ")");
      btn.addEventListener("click", function () {
        state.category = state.category === c.id ? "" : c.id;
        renderAll();
      });
      catWrap.appendChild(btn);
    });

    var featWrap = document.getElementById("feature-chips");
    featWrap.textContent = "";
    state.features.forEach(function (f) {
      if (f.apps === 0) return;
      var active = state.need.indexOf(f.id) !== -1;
      var btn = el("button", {
        type: "button",
        class: "bs-chip",
        "aria-pressed": active ? "true" : "false",
        title: f.description
      }, f.name + " (" + f.apps + ")");
      btn.addEventListener("click", function () {
        var idx = state.need.indexOf(f.id);
        if (idx === -1) state.need.push(f.id);
        else state.need.splice(idx, 1);
        renderAll();
      });
      featWrap.appendChild(btn);
    });
  }

  function renderCompare() {
    var bar = document.getElementById("compare-bar");
    var summary = document.getElementById("compare-summary");
    var panel = document.getElementById("compare-panel");
    if (!state.compare.length) {
      bar.hidden = true;
      panel.hidden = true;
      panel.textContent = "";
      return;
    }
    bar.hidden = false;
    summary.textContent = "Compare (" + state.compare.length + "/4): " + state.compare.join(", ");
  }

  function showCompareTable() {
    var panel = document.getElementById("compare-panel");
    panel.textContent = "";
    if (state.compare.length < 2) {
      panel.hidden = false;
      panel.appendChild(el("p", null, "Select at least 2 apps to compare side by side."));
      return;
    }
    var selected = state.compare.map(function (id) {
      return state.apps.find(function (a) { return a.id === id; });
    }).filter(Boolean);

    var featIds = [];
    selected.forEach(function (a) {
      a.features.forEach(function (f) {
        if (featIds.indexOf(f) === -1) featIds.push(f);
      });
    });
    featIds.sort();

    var table = el("table", { class: "bs-table" });
    var thead = el("thead");
    var hr = el("tr");
    hr.appendChild(el("th", null, "Feature"));
    selected.forEach(function (a) { hr.appendChild(el("th", null, a.name)); });
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = el("tbody");
    var metaRows = [
      ["Category", function (a) { return a.category; }],
      ["License", function (a) { return a.license || "none declared"; }],
      ["Stars", function (a) { return a.official ? "monorepo" : String(a.stars); }],
      ["Replaces", function (a) { return a.replaces.map(function (r) { return r.id + " (" + r.relation + ")"; }).join(", ") || "—"; }]
    ];
    metaRows.forEach(function (pair) {
      var tr = el("tr");
      tr.appendChild(el("th", null, pair[0]));
      selected.forEach(function (a) { tr.appendChild(el("td", null, pair[1](a))); });
      tbody.appendChild(tr);
    });
    featIds.forEach(function (fid) {
      var tr = el("tr");
      tr.appendChild(el("th", null, fid));
      selected.forEach(function (a) {
        tr.appendChild(el("td", null, a.features.indexOf(fid) !== -1 ? "yes" : "unknown"));
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    panel.appendChild(table);
    panel.hidden = false;
  }

  function renderCards(rows, unknownLeftOut) {
    var grid = document.getElementById("apps-grid");
    grid.textContent = "";
    document.getElementById("result-count").textContent = rows.length + " app" + (rows.length === 1 ? "" : "s") + " shown";
    var unkEl = document.getElementById("unknown-note");
    if (unknownLeftOut > 0) {
      unkEl.textContent = unknownLeftOut + " app(s) have no claim yet for selected features (unknown, not missing).";
    } else {
      unkEl.textContent = "";
    }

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
        var cls = r.relation === "direct" ? "bs-badge bs-badge-direct" : "bs-badge bs-badge-partial";
        badges.appendChild(el("span", { class: cls, title: r.note || "" }, "replaces " + r.id + " (" + r.relation + ")"));
      });
      app.features.forEach(function (f) {
        badges.appendChild(el("span", { class: "bs-badge bs-badge-info" }, f));
      });
      if (row.missingClaim) {
        badges.appendChild(el("span", { class: "bs-badge" }, "feature claim unknown"));
      }
      card.appendChild(badges);

      var foot = el("div", { class: "bs-card-foot" });
      var meta = (app.license || "no license") + " · " + (app.official ? "anomalyco/blood" : app.stars + " stars");
      foot.appendChild(el("span", null, meta));

      var cmpActive = state.compare.indexOf(app.id) !== -1;
      var cmpBtn = el("button", {
        type: "button",
        class: "bs-btn",
        "aria-pressed": cmpActive ? "true" : "false"
      }, cmpActive ? "Selected" : "Compare");
      cmpBtn.addEventListener("click", function () {
        var idx = state.compare.indexOf(app.id);
        if (idx !== -1) state.compare.splice(idx, 1);
        else if (state.compare.length < 4) state.compare.push(app.id);
        renderAll();
      });
      foot.appendChild(cmpBtn);
      card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  function renderStats() {
    var row = document.getElementById("stats-row");
    row.textContent = "";
    var parts = [
      [state.apps.length, "verified Blood apps"],
      [state.incumbents.length, "incumbent tools"],
      [state.features.length, "features"],
      [state.snapshot || "—", "snapshot date"]
    ];
    parts.forEach(function (p) {
      var span = el("span");
      span.appendChild(el("strong", null, String(p[0])));
      span.appendChild(document.createTextNode(" " + p[1]));
      row.appendChild(span);
    });
  }

  function renderAll() {
    renderStats();
    renderFilters();
    var filtered = filterAndSort();
    renderCards(filtered.rows, filtered.unknownLeftOut);
    renderCompare();
  }

  function bindControls() {
    document.getElementById("search-input").addEventListener("input", function (ev) {
      state.query = ev.target.value;
      renderAll();
    });
    document.getElementById("sort-select").addEventListener("change", function (ev) {
      state.sort = ev.target.value;
      renderAll();
    });
    document.getElementById("official-only").addEventListener("change", function (ev) {
      state.officialOnly = ev.target.checked;
      renderAll();
    });
    document.getElementById("gui-only").addEventListener("change", function (ev) {
      state.guiOnly = ev.target.checked;
      renderAll();
    });
    document.getElementById("include-unknown").addEventListener("change", function (ev) {
      state.includeUnknown = ev.target.checked;
      renderAll();
    });
    document.getElementById("clear-filters").addEventListener("click", function () {
      state.query = "";
      state.sort = "relevance";
      state.category = "";
      state.need = [];
      state.officialOnly = false;
      state.guiOnly = false;
      state.includeUnknown = false;
      document.getElementById("search-input").value = "";
      document.getElementById("sort-select").value = "relevance";
      document.getElementById("official-only").checked = false;
      document.getElementById("gui-only").checked = false;
      document.getElementById("include-unknown").checked = false;
      renderAll();
    });
    document.getElementById("compare-open").addEventListener("click", showCompareTable);
    document.getElementById("compare-clear").addEventListener("click", function () {
      state.compare = [];
      renderCompare();
      renderAll();
    });
  }

  function loadData() {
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
      renderAll();
    }).catch(function () {
      document.getElementById("stats-row").textContent = "Failed to load ./api/v1/*.json (serve via HTTP, not file://).";
      document.getElementById("result-count").textContent = "Unavailable";
    });
  }

  initTheme();
  bindControls();
  loadData();
})();
