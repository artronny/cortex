(function () {
  var BRIDGE = window.CortexBridge;
  var IC = window.CORTEX_ICONS;

  var LABEL_COLORS = [
    { id: 1, name: "Red", hex: "#a93421" },
    { id: 2, name: "Yellow", hex: "#ddc34c" },
    { id: 3, name: "Aqua", hex: "#a8e1f1" },
    { id: 4, name: "Pink", hex: "#f4b6c8" },
    { id: 5, name: "Lavender", hex: "#7681c4" },
    { id: 6, name: "Peach", hex: "#f5d6a4" },
    { id: 7, name: "Sea Foam", hex: "#a4d3a8" },
    { id: 8, name: "Blue", hex: "#3a7caa" },
    { id: 9, name: "Green", hex: "#5a9469" },
    { id: 10, name: "Purple", hex: "#9a4f9c" },
    { id: 11, name: "Orange", hex: "#cf7d3c" },
    { id: 12, name: "Brown", hex: "#785f3c" },
    { id: 13, name: "Fuchsia", hex: "#f4b8c7" },
    { id: 14, name: "Cyan", hex: "#7da9b4" },
    { id: 15, name: "Sandstone", hex: "#7b6650" },
    { id: 16, name: "Dark Green", hex: "#2f6b2f" }
  ];

  var ANCHOR_POS = ["tl", "tc", "tr", "cl", "cc", "cr", "bl", "bc", "br"];

  var DEFAULT_TILES = {
    time: [
      { id: "t-in", label: "in", icon: "in", cmd: "BB.setLayerIn()", tip: "In: move selected layers to start at playhead" },
      { id: "t-out", label: "out", icon: "out", cmd: "BB.setLayerOut()", tip: "Out: move selected layers to end at playhead" },
      { id: "t-trimin", label: "trim in", icon: "trimIn", cmd: "BB.cutLayerIn()", tip: "Trim in: trim/extend start of selected layers to playhead" },
      { id: "t-trimout", label: "trim out", icon: "trimOut", cmd: "BB.cutLayerOut()", tip: "Trim out: trim/extend end of selected layers to playhead" },
      { id: "t-split", label: "split", icon: "split", cmd: "BB.splitLayer()", tip: "Split: split selected layers at playhead" },
      { id: "t-freeze", label: "freeze", icon: "freeze", cmd: "BB.freezeFrame()", tip: "Freeze frame: hold frame under playhead" },
      { id: "t-trimwa", label: "trim wa", icon: "trimWa", cmd: "BB.trimToWorkArea()", tip: "Trim to work area: trim selected layers to work area" },
      { id: "t-setwa", label: "set wa", icon: "setWa", cmd: "BB.workAreaToSelection()", tip: "Work area to selection: span work area to selected layers" }
    ],
    transform: [
      { id: "x-precomp", label: "precomp", icon: "precomp", cmd: "BB.preComp()", tip: "Pre-compose selected layers trimmed to span" },
      { id: "x-center", label: "center", icon: "center", cmd: "BB.centerInComp()", tip: "Center selected layers in comp" },
      { id: "x-fit", label: "fit", icon: "fit", cmd: 'BB.fitToComp("contain")', tip: "Fit selected layers inside comp and center" },
      { id: "x-fill", label: "fill", icon: "fill", cmd: 'BB.fitToComp("cover")', tip: "Fill comp with selected layers and center" }
    ],
    layers: [
      { id: "l-null", label: "null", icon: "nullLyr", cmd: 'BB.addLayer("null")', tip: "Smart null above selection (parents selected layers)" },
      { id: "l-adjust", label: "adjust", icon: "adjust", cmd: 'BB.addLayer("adjust")', tip: "Adjustment layer above selection" },
      { id: "l-solid", label: "solid", icon: "solid", cmd: 'BB.addLayer("solid")', tip: "Comp-sized solid above selection" },
      { id: "l-bg", label: "bg", icon: "bg", cmd: 'BB.addLayer("black")', tip: "Black comp-sized background solid at bottom" },
      { id: "l-text", label: "text", icon: "text", cmd: 'BB.addLayer("text")', tip: "Text layer above selection" },
      { id: "l-shape", label: "shape", icon: "shape", cmd: 'BB.addLayer("shape")', tip: "Comp-sized rectangle shape layer above selection" },
      { id: "l-camera", label: "camera", icon: "camera", cmd: 'BB.addLayer("camera")', tip: "Camera at comp center" },
      { id: "l-light", label: "light", icon: "light", cmd: 'BB.addLayer("light")', tip: "Light at comp center" }
    ],
    tools: [
      { id: "u-stretch", label: "stretch", icon: "stretch", cmd: 'BB.fitToComp("stretch")', tip: "Stretch selected layers to comp width & height" },
      { id: "u-match", label: "match", icon: "match", cmd: "BB.matchSize()", tip: "Match size of selected layers to last selected layer" },
      { id: "u-replace", label: "replace", icon: "replace", cmd: "BB.replaceAndKeep()", preStatus: "choose a file", tip: "Replace layer source keeping keyframes & effects" },
      { id: "u-save", label: "save", icon: "save", cmd: "BB.saveFrame()", preStatus: "saving frame", tip: "Save frame under playhead as PNG" },
      { id: "u-clean", label: "clean", icon: "clean", special: "clean", tip: "Remove unused footage & empty folders (2-click confirm)" },
      { id: "u-sequence", label: "sequence", icon: "sequence", cmd: "BB.sequenceLayers()", tip: "Sequence selected layers end-to-start" },
      { id: "u-reverse", label: "reverse", icon: "reverse", cmd: "BB.reverseOrder()", tip: "Reverse stacking order of selected layers" }
    ]
  };

  var PICKER_ACTIONS = [
    { key: "in", label: "in", icon: "in", cmd: "BB.setLayerIn()" },
    { key: "out", label: "out", icon: "out", cmd: "BB.setLayerOut()" },
    { key: "trim in", label: "trim in", icon: "trimIn", cmd: "BB.cutLayerIn()" },
    { key: "trim out", label: "trim out", icon: "trimOut", cmd: "BB.cutLayerOut()" },
    { key: "split", label: "split", icon: "split", cmd: "BB.splitLayer()" },
    { key: "freeze", label: "freeze", icon: "freeze", cmd: "BB.freezeFrame()" },
    { key: "trim wa", label: "trim wa", icon: "trimWa", cmd: "BB.trimToWorkArea()" },
    { key: "set wa", label: "set wa", icon: "setWa", cmd: "BB.workAreaToSelection()" },
    { key: "anchor", label: "anchor", icon: "anchor", hasSub: "pos" },
    { key: "align", label: "align", icon: "align", hasSub: "pos" },
    { key: "precomp", label: "precomp", icon: "precomp", cmd: "BB.preComp()" },
    { key: "center", label: "center", icon: "center", cmd: "BB.centerInComp()" },
    { key: "fit", label: "fit", icon: "fit", hasSub: "fit" },
    { key: "layer", label: "layer", icon: "nullLyr", hasSub: "layer" },
    { key: "label", label: "label", icon: "label", hasSub: "label" },
    { key: "rename", label: "rename", icon: "rename", special: "rename" },
    { key: "match", label: "match", icon: "match", cmd: "BB.matchSize()" },
    { key: "replace", label: "replace", icon: "replace", cmd: "BB.replaceAndKeep()" },
    { key: "save", label: "save", icon: "save", cmd: "BB.saveFrame()" },
    { key: "sequence", label: "sequence", icon: "sequence", cmd: "BB.sequenceLayers()" },
    { key: "reverse", label: "reverse", icon: "reverse", cmd: "BB.reverseOrder()" }
  ];

  var FAIL_TEXT = {
    no_comp: "open a comp and click its timeline",
    no_layer: "select a layer",
    no_av_layer: "needs a visual layer",
    select_one: "select one layer",
    select_two: "select two or more layers",
    ref_invalid: "last selected layer has no size",
    no_overlap: "playhead is outside the layer",
    no_wa_overlap: "no layer inside the work area",
    locked: "layer is locked",
    no_remap: "cannot freeze this layer type",
    skipped_3d: "align works on 2D layers",
    unknown_arg: "unknown option"
  };

  function loadStore() {
    try {
      var raw = localStorage.getItem("cortex_state_v2");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveStore() {
    try {
      localStorage.setItem("cortex_state_v2", JSON.stringify({
        density: state.density,
        secVisible: state.secVisible,
        secCollapsed: state.secCollapsed,
        hiddenTiles: Array.from(state.hiddenTiles),
        tiles: state.tiles
      }));
    } catch (e) {}
  }

  function cloneDefaultTiles() {
    return JSON.parse(JSON.stringify(DEFAULT_TILES));
  }

  var saved = loadStore();
  var state = {
    editMode: false,
    density: (saved && saved.density) || "md",
    secVisible: (saved && saved.secVisible) || { time: true, transform: true, layers: true, labels: true, tools: true },
    secCollapsed: (saved && saved.secCollapsed) || { time: false, transform: false, layers: false, labels: false, tools: true },
    hiddenTiles: new Set((saved && saved.hiddenTiles) || []),
    tiles: (saved && saved.tiles) || cloneDefaultTiles(),
    cleanArmed: false,
    cleanCount: 0,
    cleanTimer: null,
    resetArmed: false,
    resetTimer: null,
    dragSrc: null,
    pickerSec: "time",
    pickerAction: PICKER_ACTIONS[0],
    pickerSub: { pos: "cc", fit: "contain", layer: "null", label: 1 }
  };

  /* ---------- DOM References ---------- */
  var ledEl = document.getElementById("led");
  var ledTopEl = document.getElementById("led-top");
  var statusMsgEl = document.getElementById("status-msg");
  var statusCtxEl = document.getElementById("status-ctx");
  var tinyToastEl = document.getElementById("tiny-toast");
  var wordmarkEl = document.getElementById("wordmark");
  var keyEditBtn = document.getElementById("key-edit");
  var keySettingsBtn = document.getElementById("key-settings");
  var scrimEl = document.getElementById("scrim");
  var sheetSettings = document.getElementById("sheet-settings");
  var sheetCustom = document.getElementById("sheet-custom");
  var renameInput = document.getElementById("rename-pattern");
  var altModeHint = document.getElementById("altModeHint");

  /* ---------- Static Icons Hydrate ---------- */
  document.getElementById("brandMark").innerHTML = IC.mark;
  document.getElementById("aboutMark").innerHTML = IC.mark;
  keyEditBtn.innerHTML = IC.edit;
  keySettingsBtn.innerHTML = IC.settings;
  document.getElementById("ic-rename").innerHTML = IC.rename;
  document.getElementById("swatch-none").innerHTML = IC.none;
  document.getElementById("ic-custom-check").innerHTML = IC.check;
  document.querySelectorAll(".sec-chev").forEach(function (el) { el.innerHTML = IC.chev; });
  document.querySelectorAll(".sheet-close").forEach(function (el) { el.innerHTML = IC.close; });

  /* ---------- Status & Feedback ---------- */
  function setStatus(msg, kind, holdMs) {
    statusMsgEl.textContent = msg;
    statusMsgEl.className = "status-msg" + (kind ? " " + kind : "");

    if (kind === "warn") {
      ledEl.className = "led warn";
      ledTopEl.className = "led led-top warn";
    }

    if (document.body.classList.contains("sz-tiny")) {
      tinyToastEl.textContent = msg;
      tinyToastEl.classList.add("show");
      clearTimeout(tinyToastEl._t);
      tinyToastEl._t = setTimeout(function () {
        tinyToastEl.classList.remove("show");
      }, holdMs || 1800);
    }

    clearTimeout(setStatus._t);
    setStatus._t = setTimeout(function () {
      statusMsgEl.textContent = "ready";
      statusMsgEl.className = "status-msg";
      if (ledEl.classList.contains("warn")) {
        ledEl.className = "led lit";
        ledTopEl.className = "led led-top lit";
      }
    }, holdMs || 2100);
  }

  function flashTile(el, ok) {
    if (!el) return;
    var cls = ok ? "flash-ok" : "flash-warn";
    el.classList.remove("flash-ok", "flash-warn");
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () {
      el.classList.remove(cls);
    }, ok ? 380 : 1200);
  }

  function handleResult(raw, label, tileEl) {
    if (!raw || raw === "EvalScript error.") {
      flashTile(tileEl, false);
      setStatus("host script failed, restart After Effects", "warn", 3000);
      return;
    }
    var str = String(raw);
    if (FAIL_TEXT[str]) {
      flashTile(tileEl, false);
      setStatus(FAIL_TEXT[str], "warn", 2400);
      return;
    }
    if (str.indexOf("err:") === 0) {
      flashTile(tileEl, false);
      setStatus("error: " + str.slice(4), "warn", 3000);
      return;
    }
    if (str === "cancelled") {
      setStatus("cancelled", "", 1600);
      return;
    }
    if (str.indexOf("partial:") === 0) {
      flashTile(tileEl, true);
      var parts = str.slice(8).split("/");
      setStatus(parts[0] + " of " + parts[1] + " layers", "ok", 2200);
      return;
    }
    if (str.indexOf("saved:") === 0) {
      flashTile(tileEl, true);
      var p = str.slice(6).replace(/\\/g, "/");
      var fname = p.split("/").pop();
      setStatus("saved " + fname, "ok", 2600);
      return;
    }
    if (str.indexOf("removed:") === 0) {
      flashTile(tileEl, true);
      var n = str.slice(8);
      setStatus("removed " + n + " item" + (n === "1" ? "" : "s"), "ok", 2400);
      return;
    }
    // "ok" or "preview"
    flashTile(tileEl, true);
    setStatus(label, "ok", 1900);
    pollContext();
  }

  /* ---------- Pattern Parser for Batch Rename ---------- */
  function parsePattern(raw) {
    var trimmed = String(raw || "").trim();
    if (!trimmed) {
      return { prefix: "layer_", start: 1, pad: 2, suffix: "" };
    }
    var hashMatch = trimmed.match(/^(.*?)(#+)(.*)$/);
    if (hashMatch) {
      return {
        prefix: hashMatch[1],
        start: 1,
        pad: hashMatch[2].length,
        suffix: hashMatch[3]
      };
    }
    var numMatch = trimmed.match(/^(.*?)(\d+)$/);
    if (numMatch) {
      return {
        prefix: numMatch[1],
        start: parseInt(numMatch[2], 10),
        pad: numMatch[2].length,
        suffix: ""
      };
    }
    return { prefix: trimmed + "_", start: 1, pad: 2, suffix: "" };
  }

  function runBatchRename(btnEl) {
    var p = parsePattern(renameInput.value);
    var cmd =
      "BB.smartRename(" +
      JSON.stringify(p.prefix) + "," +
      p.start + "," +
      p.pad + "," +
      JSON.stringify(p.suffix) +
      ")";
    BRIDGE.eval(cmd, function (res) {
      handleResult(res, "rename", btnEl);
    });
  }

  /* ---------- 2-Step Project Cleaner ---------- */
  function disarmClean() {
    state.cleanArmed = false;
    clearTimeout(state.cleanTimer);
    var cleanBtn = document.querySelector('[data-special="clean"]');
    if (cleanBtn) {
      cleanBtn.classList.remove("is-armed");
      var lbl = cleanBtn.querySelector(".tile-lbl");
      if (lbl) lbl.textContent = "clean";
    }
  }

  function runCleanTile(tileEl) {
    if (!state.cleanArmed) {
      BRIDGE.eval('BB.projectCleaner("count")', function (raw) {
        var s = String(raw || "");
        if (s.indexOf("count:") === 0) {
          var cnt = parseInt(s.slice(6), 10) || 0;
          if (cnt === 0) {
            flashTile(tileEl, true);
            setStatus("project is already clean", "ok", 2200);
            return;
          }
          state.cleanArmed = true;
          state.cleanCount = cnt;
          tileEl.classList.add("is-armed");
          var lbl = tileEl.querySelector(".tile-lbl");
          if (lbl) lbl.textContent = "sure?";
          setStatus("remove " + cnt + " unused item" + (cnt === 1 ? "" : "s") + "?", "amber", 4000);
          clearTimeout(state.cleanTimer);
          state.cleanTimer = setTimeout(disarmClean, 4000);
        } else {
          handleResult(raw, "clean", tileEl);
        }
      });
    } else {
      disarmClean();
      BRIDGE.eval('BB.projectCleaner("run")', function (raw) {
        handleResult(raw, "clean", tileEl);
      });
    }
  }

  /* ---------- Render Deck Sections ---------- */
  function renderAnchorBed() {
    var bed = document.getElementById("anchor-bed");
    bed.innerHTML = "";
    ANCHOR_POS.forEach(function (pos) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "anchor-cell";
      btn.dataset.pos = pos;
      btn.title = "Click: anchor " + pos + " · Alt+Click: align " + pos + " to comp";
      btn.setAttribute("aria-label", "Anchor " + pos);
      btn.innerHTML = '<span class="anchor-dot"></span>';

      btn.addEventListener("click", function (ev) {
        if (state.editMode) return;
        var isAlign = ev.altKey;
        var cmd = isAlign
          ? "BB.alignToComp(" + JSON.stringify(pos) + ")"
          : "BB.setAnchorPoint(" + JSON.stringify(pos) + ")";
        var label = (isAlign ? "align " : "anchor ") + pos;

        bed.querySelectorAll(".anchor-cell").forEach(function (c) { c.classList.remove("active"); });
        btn.classList.add("active");

        BRIDGE.eval(cmd, function (res) {
          handleResult(res, label, btn);
        });
      });

      bed.appendChild(btn);
    });
  }

  function renderLabels() {
    var grid = document.getElementById("swatches-grid");
    grid.innerHTML = "";
    LABEL_COLORS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "swatch";
      b.style.background = c.hex;
      b.title = c.id + " · " + c.name;
      b.setAttribute("aria-label", "Label " + c.name);
      b.addEventListener("click", function () {
        if (state.editMode) return;
        BRIDGE.eval("BB.colorTag(" + c.id + ")", function (res) {
          handleResult(res, c.name.toLowerCase(), b);
        });
      });
      grid.appendChild(b);
    });

    var noneBtn = document.getElementById("swatch-none");
    noneBtn.onclick = function () {
      if (state.editMode) return;
      BRIDGE.eval("BB.colorTag(0)", function (res) {
        handleResult(res, "no label", noneBtn);
      });
    };
  }

  function renderTileGrid(secKey) {
    var gridEl = document.getElementById("grid-" + secKey);
    if (!gridEl) return;
    gridEl.innerHTML = "";

    var list = state.tiles[secKey] || [];
    list.forEach(function (t, idx) {
      var isHidden = state.hiddenTiles.has(t.id);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tile" + (isHidden ? " is-ghosted" : "");
      btn.title = t.tip || t.label;
      btn.dataset.tileId = t.id;
      if (t.special) btn.dataset.special = t.special;

      var hideIcon = t.custom ? IC.close : (isHidden ? IC.eyeOn : IC.eyeOff);
      var icSvg = IC[t.icon] || IC.nullLyr;
      var swatchDot = t.swatchHex
        ? '<span style="width:11px;height:11px;border-radius:3px;background:' + t.swatchHex + ';display:inline-block;border:1px solid rgba(255,255,255,0.3)"></span>'
        : icSvg;

      btn.innerHTML =
        '<span class="tile-grip" title="Drag to reorder">' + IC.grip + "</span>" +
        '<span class="tile-hide ' + (t.custom ? "is-delete" : "") + '" title="' + (t.custom ? "Delete custom tile" : (isHidden ? "Show tile" : "Hide tile")) + '">' + hideIcon + "</span>" +
        '<span class="tile-ic">' + swatchDot + "</span>" +
        '<span class="tile-lbl">' + t.label + "</span>";

      // Hide or Delete in Edit Mode
      btn.querySelector(".tile-hide").addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (t.custom) {
          state.tiles[secKey].splice(idx, 1);
        } else if (state.hiddenTiles.has(t.id)) {
          state.hiddenTiles.delete(t.id);
        } else {
          state.hiddenTiles.add(t.id);
        }
        saveStore();
        renderTileGrid(secKey);
      });

      // HTML5 / Pointer Drag Reordering in Edit Mode
      btn.draggable = state.editMode;
      btn.addEventListener("dragstart", function () {
        if (!state.editMode) return;
        state.dragSrc = { sec: secKey, idx: idx };
      });
      btn.addEventListener("dragover", function (ev) {
        if (!state.editMode || !state.dragSrc || state.dragSrc.sec !== secKey) return;
        ev.preventDefault();
        btn.classList.add("drag-over");
      });
      btn.addEventListener("dragleave", function () {
        btn.classList.remove("drag-over");
      });
      btn.addEventListener("drop", function (ev) {
        ev.preventDefault();
        btn.classList.remove("drag-over");
        if (!state.dragSrc || state.dragSrc.sec !== secKey) return;
        var fromIdx = state.dragSrc.idx;
        if (fromIdx === idx) return;
        var arr = state.tiles[secKey];
        var moved = arr.splice(fromIdx, 1)[0];
        arr.splice(idx, 0, moved);
        state.dragSrc = null;
        saveStore();
        renderTileGrid(secKey);
      });

      // Normal Action Click
      btn.addEventListener("click", function () {
        if (state.editMode) return;
        if (t.special === "clean") {
          runCleanTile(btn);
          return;
        }
        if (t.special === "rename") {
          runBatchRename(btn);
          return;
        }
        if (t.preStatus) {
          setStatus(t.preStatus, "", 1500);
        }
        BRIDGE.eval(t.cmd, function (res) {
          handleResult(res, t.label, btn);
        });
      });

      gridEl.appendChild(btn);
    });

    // In Edit Mode, append "+ add" tile
    if (state.editMode) {
      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "tile tile-add";
      addBtn.innerHTML =
        '<span class="tile-ic">' + IC.plus + "</span>" +
        '<span class="tile-lbl">add</span>';
      addBtn.addEventListener("click", function () {
        openCustomSheet(secKey);
      });
      gridEl.appendChild(addBtn);
    }
  }

  function renderAllSections() {
    document.body.setAttribute("data-size", state.density);
    document.body.setAttribute("data-edit", state.editMode ? "1" : "0");
    wordmarkEl.textContent = state.editMode ? "editing" : "Cortex";
    keyEditBtn.classList.toggle("active", state.editMode);

    ["time", "transform", "layers", "labels", "tools"].forEach(function (secKey) {
      var secEl = document.getElementById("sec-" + secKey);
      if (!secEl) return;
      secEl.classList.toggle("is-hidden-sec", !state.secVisible[secKey]);
      var isWideTools = secKey === "tools" && document.body.classList.contains("sz-wide") && !state.toolsManualClosed;
      var collapsed = isWideTools ? false : !!state.secCollapsed[secKey];
      secEl.classList.toggle("collapsed", collapsed);
      var headBtn = secEl.querySelector(".sec-head");
      if (headBtn) headBtn.setAttribute("aria-expanded", String(!collapsed));
    });

    renderAnchorBed();
    renderLabels();
    ["time", "transform", "layers", "tools"].forEach(renderTileGrid);
  }

  /* ---------- Collapsible Headers & Rename Listeners ---------- */
  document.querySelectorAll(".sec-head").forEach(function (head) {
    head.addEventListener("click", function () {
      var secKey = head.dataset.toggle;
      var secEl = document.getElementById("sec-" + secKey);
      var nowCollapsed = !secEl.classList.contains("collapsed");
      state.secCollapsed[secKey] = nowCollapsed;
      if (secKey === "tools" && document.body.classList.contains("sz-wide")) {
        state.toolsManualClosed = nowCollapsed;
      }
      saveStore();
      renderAllSections();
    });
  });

  document.getElementById("btn-rename").addEventListener("click", function (e) {
    if (state.editMode) return;
    runBatchRename(e.currentTarget);
  });

  renameInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      runBatchRename(document.getElementById("btn-rename"));
    }
  });

  // Visual Alt-key indicator for Transform 3x3 bed
  window.addEventListener("keydown", function (e) {
    if (e.altKey && altModeHint) {
      altModeHint.textContent = "ALIGN TO COMP";
      altModeHint.classList.add("alt-active");
    }
  });
  window.addEventListener("keyup", function (e) {
    if (!e.altKey && altModeHint) {
      altModeHint.textContent = "click anchor · alt align";
      altModeHint.classList.remove("alt-active");
    }
  });

  /* ---------- Edit Mode & Sheets ---------- */
  keyEditBtn.addEventListener("click", function () {
    state.editMode = !state.editMode;
    disarmClean();
    renderAllSections();
  });

  function closeAllSheets() {
    scrimEl.hidden = true;
    sheetSettings.hidden = true;
    sheetCustom.hidden = true;
    keySettingsBtn.classList.remove("active");
  }

  scrimEl.addEventListener("click", closeAllSheets);
  document.querySelectorAll("[data-close-sheet]").forEach(function (b) {
    b.addEventListener("click", closeAllSheets);
  });

  keySettingsBtn.addEventListener("click", function () {
    if (!sheetSettings.hidden) {
      closeAllSheets();
      return;
    }
    sheetCustom.hidden = true;
    scrimEl.hidden = false;
    sheetSettings.hidden = false;
    keySettingsBtn.classList.add("active");
    renderSettingsSheet();
  });

  function renderSettingsSheet() {
    document.querySelectorAll("#density-seg .seg-opt").forEach(function (b) {
      b.classList.toggle("active", b.dataset.density === state.density);
      b.onclick = function () {
        state.density = b.dataset.density;
        saveStore();
        renderSettingsSheet();
        renderAllSections();
      };
    });

    var swList = document.getElementById("sec-switches");
    swList.innerHTML = "";
    ["time", "transform", "layers", "labels", "tools"].forEach(function (secKey) {
      var row = document.createElement("div");
      row.className = "sw-row";
      var on = !!state.secVisible[secKey];
      row.innerHTML =
        "<span>" + secKey + "</span>" +
        '<button type="button" class="sw ' + (on ? "on" : "") + '" aria-pressed="' + on + '" aria-label="Toggle ' + secKey + '"></button>';
      row.querySelector(".sw").addEventListener("click", function () {
        state.secVisible[secKey] = !state.secVisible[secKey];
        saveStore();
        renderSettingsSheet();
        renderAllSections();
      });
      swList.appendChild(row);
    });
  }

  var resetBtn = document.getElementById("btn-reset-layout");
  resetBtn.addEventListener("click", function () {
    if (!state.resetArmed) {
      state.resetArmed = true;
      resetBtn.textContent = "sure?";
      resetBtn.classList.add("is-armed");
      setStatus("reset the layout?", "amber", 3500);
      clearTimeout(state.resetTimer);
      state.resetTimer = setTimeout(function () {
        state.resetArmed = false;
        resetBtn.textContent = "reset layout";
        resetBtn.classList.remove("is-armed");
      }, 3500);
      return;
    }
    clearTimeout(state.resetTimer);
    state.resetArmed = false;
    resetBtn.textContent = "reset layout";
    resetBtn.classList.remove("is-armed");
    state.tiles = cloneDefaultTiles();
    state.hiddenTiles.clear();
    state.secVisible = { time: true, transform: true, layers: true, labels: true, tools: true };
    state.secCollapsed = { time: false, transform: false, layers: false, labels: false, tools: true };
    state.toolsManualClosed = false;
    saveStore();
    renderSettingsSheet();
    renderAllSections();
    setStatus("layout reset", "ok", 2000);
  });

  /* ---------- Custom Tile Picker Sheet ---------- */
  var customNameInput = document.getElementById("custom-name");
  var customPickerEl = document.getElementById("custom-picker");
  var customOptsEl = document.getElementById("custom-opts");

  function getDefaultCustomLabel() {
    var act = state.pickerAction;
    if (act.hasSub === "pos") return act.key + " " + state.pickerSub.pos;
    if (act.hasSub === "fit") {
      var map = { contain: "fit", cover: "fill", width: "fit w", height: "fit h", stretch: "stretch" };
      return map[state.pickerSub.fit] || "fit";
    }
    if (act.hasSub === "layer") return state.pickerSub.layer === "black" ? "bg" : state.pickerSub.layer;
    if (act.hasSub === "label") return state.pickerSub.label === 0 ? "no lbl" : "label " + state.pickerSub.label;
    return act.label;
  }

  function openCustomSheet(secKey) {
    state.pickerSec = secKey;
    state.pickerAction = PICKER_ACTIONS[0];
    customNameInput.value = "";
    document.getElementById("custom-sheet-title").textContent = "add to " + secKey;
    sheetSettings.hidden = true;
    scrimEl.hidden = false;
    sheetCustom.hidden = false;
    renderCustomPicker();
  }

  function renderCustomPicker() {
    customNameInput.placeholder = getDefaultCustomLabel();
    customPickerEl.innerHTML = "";

    PICKER_ACTIONS.forEach(function (act) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pick-item" + (state.pickerAction.key === act.key ? " active" : "");
      b.innerHTML = (IC[act.icon] || "") + "<span>" + act.label + "</span>";
      b.addEventListener("click", function () {
        state.pickerAction = act;
        renderCustomPicker();
      });
      customPickerEl.appendChild(b);
    });

    customOptsEl.innerHTML = "";
    var sub = state.pickerAction.hasSub;
    if (sub === "pos") {
      var mb = document.createElement("div");
      mb.className = "mini-bed";
      ANCHOR_POS.forEach(function (p) {
        var c = document.createElement("button");
        c.type = "button";
        c.className = "mini-cell" + (state.pickerSub.pos === p ? " active" : "");
        c.title = p;
        c.addEventListener("click", function () {
          state.pickerSub.pos = p;
          renderCustomPicker();
        });
        mb.appendChild(c);
      });
      customOptsEl.appendChild(mb);
    } else if (sub === "fit") {
      [
        { id: "contain", lbl: "fit" },
        { id: "cover", lbl: "fill" },
        { id: "width", lbl: "fit width" },
        { id: "height", lbl: "fit height" },
        { id: "stretch", lbl: "stretch" }
      ].forEach(function (m) {
        var p = document.createElement("button");
        p.type = "button";
        p.className = "opt-pill" + (state.pickerSub.fit === m.id ? " active" : "");
        p.textContent = m.lbl;
        p.addEventListener("click", function () {
          state.pickerSub.fit = m.id;
          renderCustomPicker();
        });
        customOptsEl.appendChild(p);
      });
    } else if (sub === "layer") {
      [
        { id: "null", lbl: "null", ic: "nullLyr" },
        { id: "adjust", lbl: "adjust", ic: "adjust" },
        { id: "solid", lbl: "solid", ic: "solid" },
        { id: "black", lbl: "bg", ic: "bg" },
        { id: "text", lbl: "text", ic: "text" },
        { id: "shape", lbl: "shape", ic: "shape" },
        { id: "camera", lbl: "camera", ic: "camera" },
        { id: "light", lbl: "light", ic: "light" }
      ].forEach(function (l) {
        var p = document.createElement("button");
        p.type = "button";
        p.className = "opt-pill" + (state.pickerSub.layer === l.id ? " active" : "");
        p.innerHTML = IC[l.ic] + "<span>" + l.lbl + "</span>";
        p.addEventListener("click", function () {
          state.pickerSub.layer = l.id;
          renderCustomPicker();
        });
        customOptsEl.appendChild(p);
      });
    } else if (sub === "label") {
      LABEL_COLORS.concat([{ id: 0, name: "None", hex: "#2a2e25" }]).forEach(function (lc) {
        var sw = document.createElement("button");
        sw.type = "button";
        sw.className = "mini-swatch" + (state.pickerSub.label === lc.id ? " active" : "");
        sw.style.background = lc.hex;
        sw.title = lc.name;
        sw.addEventListener("click", function () {
          state.pickerSub.label = lc.id;
          renderCustomPicker();
        });
        customOptsEl.appendChild(sw);
      });
    }
  }

  document.getElementById("btn-custom-cancel").addEventListener("click", closeAllSheets);
  document.getElementById("btn-custom-add").addEventListener("click", function () {
    var act = state.pickerAction;
    var lbl = customNameInput.value.trim() || getDefaultCustomLabel();
    var newTile = {
      id: "cust-" + Date.now(),
      label: lbl,
      icon: act.icon,
      custom: true
    };

    if (act.special === "rename") {
      newTile.special = "rename";
    } else if (act.hasSub === "pos") {
      newTile.cmd = (act.key === "align" ? "BB.alignToComp(" : "BB.setAnchorPoint(") + JSON.stringify(state.pickerSub.pos) + ")";
    } else if (act.hasSub === "fit") {
      newTile.cmd = "BB.fitToComp(" + JSON.stringify(state.pickerSub.fit) + ")";
    } else if (act.hasSub === "layer") {
      var icMap = { null: "nullLyr", adjust: "adjust", solid: "solid", black: "bg", text: "text", shape: "shape", camera: "camera", light: "light" };
      newTile.icon = icMap[state.pickerSub.layer] || "nullLyr";
      newTile.cmd = "BB.addLayer(" + JSON.stringify(state.pickerSub.layer) + ")";
    } else if (act.hasSub === "label") {
      newTile.cmd = "BB.colorTag(" + state.pickerSub.label + ")";
      var foundCol = LABEL_COLORS.find(function (x) { return x.id === state.pickerSub.label; });
      if (foundCol) newTile.swatchHex = foundCol.hex;
    } else {
      newTile.cmd = act.cmd;
    }

    state.tiles[state.pickerSec].push(newTile);
    saveStore();
    closeAllSheets();
    renderTileGrid(state.pickerSec);
    setStatus('added "' + lbl + '"', "ok", 1800);
  });

  /* ---------- Responsive Breakpoints ---------- */
  function updateViewportSizeClass() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var b = document.body;
    var wasWide = b.classList.contains("sz-wide");

    b.classList.toggle("sz-tiny", w < 240 || h < 300);
    b.classList.toggle("sz-narrow", w < 200);
    b.classList.toggle("sz-wide", w > 470 && !(w < 240 || h < 300));
    b.classList.toggle("sz-normal", !(w < 240 || h < 300) && w <= 470);

    if (wasWide !== b.classList.contains("sz-wide")) {
      renderAllSections();
    }
  }
  window.addEventListener("resize", updateViewportSizeClass);

  /* ---------- Host Ping & Context Polling ---------- */
  function pollContext() {
    BRIDGE.eval("BB.getContext()", function (raw) {
      if (!raw || raw === "EvalScript error.") {
        statusCtxEl.textContent = "no host";
        ledEl.className = "led";
        ledTopEl.className = "led led-top";
        return;
      }
      try {
        var ctx = JSON.parse(raw);
        if (!ctx || !ctx.comp) {
          statusCtxEl.textContent = "no comp";
          ledEl.className = "led";
          ledTopEl.className = "led led-top";
        } else {
          statusCtxEl.textContent = ctx.comp + ", " + (ctx.sel || 0) + " sel";
          if (!ledEl.classList.contains("warn")) {
            ledEl.className = "led lit";
            ledTopEl.className = "led led-top lit";
          }
        }
      } catch (e) {}
    });
  }

  BRIDGE.eval("BB.ping()", function (raw) {
    var hostEl = document.getElementById("aboutHost");
    if (raw && String(raw).indexOf("pong:") === 0) {
      var ver = String(raw).slice(5);
      hostEl.textContent = "host " + ver + (BRIDGE.isAE ? " · After Effects" : " · Preview Mode");
    } else {
      hostEl.textContent = "host not loaded · by artronny (artronny.vercel.app)";
    }
  });

  document.querySelectorAll(".credit-link").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (typeof window.__adobe_cep__ !== "undefined" && typeof window.__adobe_cep__.openURLInDefaultBrowser === "function") {
        e.preventDefault();
        window.__adobe_cep__.openURLInDefaultBrowser("https://artronny.vercel.app");
      }
    });
  });

  // Boot
  updateViewportSizeClass();
  renderAllSections();
  pollContext();
  if (BRIDGE.isAE) {
    setInterval(pollContext, 1500);
  }
})();
