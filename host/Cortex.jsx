/*
 * Cortex 2.0.0 — After Effects Host Engine (Pure ES3 ExtendScript)
 * Exposes global `BB` namespace for all 5 sections (Time, Transform, Layers, Labels, Tools).
 */

var BB = (typeof BB !== "undefined" && BB) ? BB : {};

BB.VERSION = "2.0.0";

/* ---------- Pure ES3 Helpers ---------- */
BB._isArray = function (v) {
    return v !== null && typeof v === "object" && Object.prototype.toString.call(v) === "[object Array]";
};

BB._esc = function (s) {
    return String(s)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\r/g, "\\r")
        .replace(/\n/g, "\\n")
        .replace(/\t/g, "\\t");
};

BB._toJSON = function (val) {
    if (val === null || typeof val === "undefined") return "null";
    var t = typeof val;
    if (t === "number") return isFinite(val) ? String(val) : "null";
    if (t === "boolean") return val ? "true" : "false";
    if (t === "string") return '"' + BB._esc(val) + '"';
    if (BB._isArray(val)) {
        var a = [];
        for (var i = 0; i < val.length; i++) a.push(BB._toJSON(val[i]));
        return "[" + a.join(",") + "]";
    }
    if (t === "object") {
        var o = [];
        for (var k in val) {
            if (val.hasOwnProperty(k)) {
                o.push('"' + BB._esc(k) + '":' + BB._toJSON(val[k]));
            }
        }
        return "{" + o.join(",") + "}";
    }
    return '""';
};

BB._comp = function () {
    if (!app || !app.project) return null;
    var it = app.project.activeItem;
    return (it && (it instanceof CompItem)) ? it : null;
};

BB._isVisual = function (lyr) {
    if (!lyr) return false;
    if (typeof CameraLayer !== "undefined" && (lyr instanceof CameraLayer)) return false;
    if (typeof LightLayer !== "undefined" && (lyr instanceof LightLayer)) return false;
    return true;
};

BB._matchDim = function (prop, vec) {
    var cur;
    try { cur = prop.value; } catch (e) { return vec; }
    if (BB._isArray(cur)) {
        var out = [];
        for (var i = 0; i < cur.length; i++) {
            out.push(i < vec.length ? vec[i] : cur[i]);
        }
        return out;
    }
    return BB._isArray(vec) ? vec[0] : vec;
};

BB._setProp = function (prop, time, vec) {
    if (!prop) return;
    var val = BB._matchDim(prop, vec);
    if (prop.numKeys && prop.numKeys > 0) {
        prop.setValueAtTime(time, val);
    } else {
        prop.setValue(val);
    }
};

BB._rectAt = function (lyr, comp) {
    try {
        if (lyr.sourceRectAtTime) {
            var r = lyr.sourceRectAtTime(comp.time, false);
            if (r && r.width > 0 && r.height > 0) return r;
        }
    } catch (e) {}
    var w = lyr.width || comp.width;
    var h = lyr.height || comp.height;
    return { left: 0, top: 0, width: w, height: h };
};

BB._posFactors = function (pos) {
    var map = {
        tl: [0, 0], tc: [0.5, 0], tr: [1, 0],
        cl: [0, 0.5], cc: [0.5, 0.5], cr: [1, 0.5],
        bl: [0, 1], bc: [0.5, 1], br: [1, 1]
    };
    return map[pos] || null;
};

BB._unlocked = function (layers) {
    var out = [];
    for (var i = 0; i < layers.length; i++) {
        if (!layers[i].locked) out.push(layers[i]);
    }
    return out;
};

BB._runUndo = function (label, fn) {
    app.beginUndoGroup("Cortex: " + label);
    var res;
    try {
        res = fn();
    } catch (e) {
        res = "err:" + e.toString();
    } finally {
        app.endUndoGroup();
    }
    return res;
};

/* ---------- Diagnostics & Live Context ---------- */
BB.ping = function () {
    return "pong:" + BB.VERSION;
};

BB.getContext = function () {
    var comp = BB._comp();
    if (!comp) {
        return BB._toJSON({ comp: null, sel: 0 });
    }
    var sel = comp.selectedLayers || [];
    var selAv = 0, sel3d = 0, locked = 0;
    for (var i = 0; i < sel.length; i++) {
        if (BB._isVisual(sel[i])) selAv++;
        if (sel[i].threeDLayer) sel3d++;
        if (sel[i].locked) locked++;
    }
    var fps = comp.frameRate || (1 / (comp.frameDuration || (1 / 24)));
    return BB._toJSON({
        comp: comp.name,
        sel: sel.length,
        selAv: selAv,
        sel3d: sel3d,
        locked: locked,
        time: Number(comp.time.toFixed(3)),
        frame: Math.round(comp.time * fps),
        fps: Number(fps.toFixed(2)),
        w: comp.width,
        h: comp.height,
        dur: comp.duration,
        waStart: comp.workAreaStart,
        waDur: comp.workAreaDuration
    });
};

/* ---------- 1. TIME (8 Actions) ---------- */
BB.setLayerIn = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("In to Playhead", function () {
        for (var i = 0; i < ul.length; i++) {
            var delta = comp.time - ul[i].inPoint;
            ul[i].startTime += delta;
        }
        return ul.length < sel.length ? ("partial:" + ul.length + "/" + sel.length) : "ok";
    });
};

BB.setLayerOut = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Out to Playhead", function () {
        for (var i = 0; i < ul.length; i++) {
            var delta = comp.time - ul[i].outPoint;
            ul[i].startTime += delta;
        }
        return ul.length < sel.length ? ("partial:" + ul.length + "/" + sel.length) : "ok";
    });
};

BB.cutLayerIn = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Trim In", function () {
        var done = 0;
        for (var i = 0; i < ul.length; i++) {
            if (comp.time < ul[i].outPoint) {
                ul[i].inPoint = comp.time;
                done++;
            }
        }
        if (done === 0) return "no_overlap";
        return done < sel.length ? ("partial:" + done + "/" + sel.length) : "ok";
    });
};

BB.cutLayerOut = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Trim Out", function () {
        var done = 0;
        var fd = comp.frameDuration || (1 / 24);
        for (var i = 0; i < ul.length; i++) {
            if (comp.time >= ul[i].inPoint) {
                ul[i].outPoint = (comp.time === ul[i].inPoint) ? (ul[i].inPoint + fd) : comp.time;
                done++;
            }
        }
        if (done === 0) return "no_overlap";
        return done < sel.length ? ("partial:" + done + "/" + sel.length) : "ok";
    });
};

BB.splitLayer = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Split Layer", function () {
        var keepSelected = [];
        var splitCount = 0;
        for (var i = 0; i < ul.length; i++) {
            var lyr = ul[i];
            if (comp.time > lyr.inPoint && comp.time < lyr.outPoint) {
                var origOut = lyr.outPoint;
                var dup = lyr.duplicate();
                dup.moveBefore(lyr);
                lyr.outPoint = comp.time;
                dup.inPoint = comp.time;
                dup.outPoint = origOut;
                keepSelected.push(lyr);
                keepSelected.push(dup);
                splitCount++;
            }
        }
        if (splitCount === 0) return "no_overlap";
        for (var s = 0; s < keepSelected.length; s++) {
            keepSelected[s].selected = true;
        }
        return splitCount < sel.length ? ("partial:" + splitCount + "/" + sel.length) : "ok";
    });
};

BB.freezeFrame = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Freeze Frame", function () {
        var done = 0;
        for (var i = 0; i < ul.length; i++) {
            var lyr = ul[i];
            if (!lyr.canSetTimeRemapEnabled) continue;
            lyr.timeRemapEnabled = true;
            var tr = lyr.property("ADBE Time Remapping");
            if (!tr) continue;
            var val = tr.valueAtTime(comp.time, false);
            tr.setValueAtTime(comp.time, val);
            var kIdx = tr.nearestKeyIndex(comp.time);
            tr.setInterpolationTypeAtKey(kIdx, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD);
            for (var k = tr.numKeys; k > kIdx; k--) {
                tr.removeKey(k);
            }
            done++;
        }
        if (done === 0) return "no_remap";
        return done < sel.length ? ("partial:" + done + "/" + sel.length) : "ok";
    });
};

BB.trimToWorkArea = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    var wa0 = comp.workAreaStart;
    var wa1 = wa0 + comp.workAreaDuration;

    return BB._runUndo("Trim to Work Area", function () {
        var done = 0;
        for (var i = 0; i < ul.length; i++) {
            var lyr = ul[i];
            if (lyr.outPoint <= wa0 || lyr.inPoint >= wa1) continue;
            if (lyr.inPoint < wa0) lyr.inPoint = wa0;
            if (lyr.outPoint > wa1) lyr.outPoint = wa1;
            done++;
        }
        if (done === 0) return "no_wa_overlap";
        return done < sel.length ? ("partial:" + done + "/" + sel.length) : "ok";
    });
};

BB.workAreaToSelection = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";

    return BB._runUndo("Work Area to Selection", function () {
        var minIn = sel[0].inPoint;
        var maxOut = sel[0].outPoint;
        for (var i = 1; i < sel.length; i++) {
            if (sel[i].inPoint < minIn) minIn = sel[i].inPoint;
            if (sel[i].outPoint > maxOut) maxOut = sel[i].outPoint;
        }
        minIn = Math.max(0, minIn);
        var dur = Math.max(comp.frameDuration || 0.04, Math.min(comp.duration - minIn, maxOut - minIn));
        comp.workAreaStart = minIn;
        comp.workAreaDuration = dur;
        return "ok";
    });
};

/* ---------- 2. TRANSFORM (Anchor Bed, Align, Precomp, Center, Fit/Fill) ---------- */
BB.setAnchorPoint = function (pos) {
    var factors = BB._posFactors(pos);
    if (!factors) return "unknown_arg";
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Set Anchor " + pos, function () {
        var done = 0;
        for (var i = 0; i < ul.length; i++) {
            var lyr = ul[i];
            if (!BB._isVisual(lyr)) continue;
            var xf = lyr.property("ADBE Transform Group");
            if (!xf) continue;

            var apProp = xf.property("ADBE Anchor Point");
            var posProp = xf.property("ADBE Position");
            var scProp = xf.property("ADBE Scale");
            var rotProp = xf.property("ADBE Rotate Z");
            if (!apProp || !posProp) continue;

            var r = BB._rectAt(lyr, comp);
            var targetX = r.left + r.width * factors[0];
            var targetY = r.top + r.height * factors[1];

            var oldAp = apProp.value;
            var oldPos = posProp.value;
            var sc = scProp ? scProp.value : [100, 100];
            var rotDeg = (rotProp && !lyr.threeDLayer) ? rotProp.value : 0;
            var rad = (rotDeg * Math.PI) / 180;

            var dx = (targetX - oldAp[0]) * (sc[0] / 100);
            var dy = (targetY - oldAp[1]) * (sc[1] / 100);
            var rdx = dx * Math.cos(rad) - dy * Math.sin(rad);
            var rdy = dx * Math.sin(rad) + dy * Math.cos(rad);

            BB._setProp(apProp, comp.time, [targetX, targetY, oldAp.length > 2 ? oldAp[2] : 0]);
            BB._setProp(posProp, comp.time, [oldPos[0] + rdx, oldPos[1] + rdy, oldPos.length > 2 ? oldPos[2] : 0]);
            done++;
        }
        if (done === 0) return "no_av_layer";
        return done < sel.length ? ("partial:" + done + "/" + sel.length) : "ok";
    });
};

BB.alignToComp = function (pos) {
    var factors = BB._posFactors(pos);
    if (!factors) return "unknown_arg";
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Align " + pos, function () {
        var done = 0;
        var had3d = false;
        for (var i = 0; i < ul.length; i++) {
            var lyr = ul[i];
            if (!BB._isVisual(lyr)) continue;
            if (lyr.threeDLayer) {
                had3d = true;
                continue;
            }
            var xf = lyr.property("ADBE Transform Group");
            if (!xf) continue;
            var ap = xf.property("ADBE Anchor Point").value;
            var sc = xf.property("ADBE Scale").value;
            var posProp = xf.property("ADBE Position");

            var r = BB._rectAt(lyr, comp);
            var sx = sc[0] / 100;
            var sy = sc[1] / 100;
            var visW = r.width * sx;
            var visH = r.height * sy;

            // Desired visual top-left in comp coordinates
            var boxLeft = (comp.width - visW) * factors[0];
            var boxTop = (comp.height - visH) * factors[1];

            var newPx = boxLeft + (ap[0] - r.left) * sx;
            var newPy = boxTop + (ap[1] - r.top) * sy;
            BB._setProp(posProp, comp.time, [newPx, newPy, 0]);
            done++;
        }
        if (done === 0) return had3d ? "skipped_3d" : "no_av_layer";
        return done < sel.length ? ("partial:" + done + "/" + sel.length) : "ok";
    });
};

BB.centerInComp = function () {
    return BB.alignToComp("cc");
};

BB.fitToComp = function (mode) {
    if (mode !== "contain" && mode !== "cover" && mode !== "width" && mode !== "height" && mode !== "stretch") {
        return "unknown_arg";
    }
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    return BB._runUndo("Fit " + mode, function () {
        var done = 0;
        for (var i = 0; i < ul.length; i++) {
            var lyr = ul[i];
            if (!BB._isVisual(lyr)) continue;
            var xf = lyr.property("ADBE Transform Group");
            if (!xf) continue;
            var r = BB._rectAt(lyr, comp);
            if (!r.width || !r.height) continue;

            var rx = (comp.width / r.width) * 100;
            var ry = (comp.height / r.height) * 100;
            var nsx, nsy;

            if (mode === "contain") {
                nsx = nsy = Math.min(rx, ry);
            } else if (mode === "cover") {
                nsx = nsy = Math.max(rx, ry);
            } else if (mode === "width") {
                nsx = nsy = rx;
            } else if (mode === "height") {
                nsx = nsy = ry;
            } else {
                nsx = rx;
                nsy = ry;
            }

            var scProp = xf.property("ADBE Scale");
            var ap = xf.property("ADBE Anchor Point").value;
            var posProp = xf.property("ADBE Position");

            BB._setProp(scProp, comp.time, [nsx, nsy, 100]);

            var cx = comp.width / 2 + (ap[0] - (r.left + r.width / 2)) * (nsx / 100);
            var cy = comp.height / 2 + (ap[1] - (r.top + r.height / 2)) * (nsy / 100);
            BB._setProp(posProp, comp.time, [cx, cy, 0]);
            done++;
        }
        if (done === 0) return "no_av_layer";
        return done < sel.length ? ("partial:" + done + "/" + sel.length) : "ok";
    });
};

BB.preComp = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";

    return BB._runUndo("Pre-compose", function () {
        var indices = [];
        var minIn = sel[0].inPoint;
        var maxOut = sel[0].outPoint;
        var topLayer = sel[0];

        for (var i = 0; i < sel.length; i++) {
            indices.push(sel[i].index);
            if (sel[i].index < topLayer.index) topLayer = sel[i];
            if (sel[i].inPoint < minIn) minIn = sel[i].inPoint;
            if (sel[i].outPoint > maxOut) maxOut = sel[i].outPoint;
        }
        indices.sort(function (a, b) { return a - b; });

        var pcName = topLayer.name + " Pre-comp";
        var span = Math.max(comp.frameDuration || 0.04, maxOut - minIn);
        var newComp = comp.layers.precompose(indices, pcName, true);

        if (newComp && newComp.layers) {
            for (var k = 1; k <= newComp.numLayers; k++) {
                newComp.layer(k).startTime -= minIn;
            }
            newComp.duration = span;
            var pcLayer = comp.selectedLayers && comp.selectedLayers[0];
            if (pcLayer) {
                pcLayer.startTime = minIn;
                pcLayer.inPoint = minIn;
                pcLayer.outPoint = minIn + span;
            }
        }
        return "ok";
    });
};

/* ---------- 3. LAYERS (8 Types) ---------- */
BB.addLayer = function (kind) {
    var comp = BB._comp();
    if (!comp) return "no_comp";

    return BB._runUndo("Add " + kind, function () {
        var sel = comp.selectedLayers || [];
        var topSel = null;
        var minIn = comp.time;
        var maxOut = comp.duration;

        if (sel.length > 0) {
            topSel = sel[0];
            minIn = sel[0].inPoint;
            maxOut = sel[0].outPoint;
            for (var i = 1; i < sel.length; i++) {
                if (sel[i].index < topSel.index) topSel = sel[i];
                if (sel[i].inPoint < minIn) minIn = sel[i].inPoint;
                if (sel[i].outPoint > maxOut) maxOut = sel[i].outPoint;
            }
        }

        var created = null;
        if (kind === "null") {
            created = comp.layers.addNull();
            created.name = "Null Controller";
            if (topSel) {
                created.moveBefore(topSel);
                created.inPoint = minIn;
                created.outPoint = maxOut;
                for (var p = 0; p < sel.length; p++) {
                    if (!sel[p].locked && sel[p].parent === null) {
                        sel[p].parent = created;
                    }
                }
            } else {
                created.inPoint = comp.time;
            }
        } else if (kind === "adjust") {
            created = comp.layers.addSolid([1, 1, 1], "Adjustment Layer", comp.width, comp.height, comp.pixelAspect || 1);
            created.adjustmentLayer = true;
            created.label = 5;
            if (topSel) created.moveBefore(topSel);
        } else if (kind === "solid") {
            created = comp.layers.addSolid([0.14, 0.16, 0.13], "Solid", comp.width, comp.height, comp.pixelAspect || 1);
            if (topSel) created.moveBefore(topSel);
        } else if (kind === "black") {
            created = comp.layers.addSolid([0, 0, 0], "BG", comp.width, comp.height, comp.pixelAspect || 1);
            created.moveToEnd();
        } else if (kind === "text") {
            created = comp.layers.addText("Text");
            created.name = "Text";
            if (topSel) created.moveBefore(topSel);
        } else if (kind === "shape") {
            created = comp.layers.addShape();
            created.name = "Shape Layer";
            var rootVec = created.property("ADBE Root Vectors Group");
            if (rootVec) {
                var grp = rootVec.addProperty("ADBE Vector Group");
                var vecs = grp.property("ADBE Vectors Group");
                var rect = vecs.addProperty("ADBE Vector Shape - Rect");
                rect.property("ADBE Vector Rect Size").setValue([comp.width * 0.5, comp.height * 0.5]);
                var fill = vecs.addProperty("ADBE Vector Graphic - Fill");
                fill.property("ADBE Vector Fill Color").setValue([0.72, 0.95, 0.1]);
            }
            if (topSel) created.moveBefore(topSel);
        } else if (kind === "camera") {
            created = comp.layers.addCamera("Camera 1", [comp.width / 2, comp.height / 2]);
            if (topSel) created.moveBefore(topSel);
        } else if (kind === "light") {
            created = comp.layers.addLight("Light 1", [comp.width / 2, comp.height / 2]);
            if (topSel) created.moveBefore(topSel);
        } else {
            return "unknown_arg";
        }

        return created ? "ok" : "err:failed to add layer";
    });
};

/* ---------- 4. LABELS (0..16) ---------- */
BB.colorTag = function (idx) {
    var n = Number(idx);
    if (isNaN(n) || n < 0 || n > 16) return "unknown_arg";
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";

    return BB._runUndo("Label " + n, function () {
        for (var i = 0; i < sel.length; i++) {
            sel[i].label = n;
        }
        return "ok";
    });
};

/* ---------- 5. TOOLS (7 Utilities + Batch Rename) ---------- */
BB.smartRename = function (prefix, start, pad, suffix) {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length === 0) return "no_layer";
    var ul = BB._unlocked(sel);
    if (ul.length === 0) return "locked";

    var pre = String(prefix || "");
    var suf = String(suffix || "");
    var st = Number(start) || 1;
    var pd = Math.max(1, Number(pad) || 2);

    return BB._runUndo("Batch Rename", function () {
        for (var i = 0; i < ul.length; i++) {
            var numStr = String(st + i);
            while (numStr.length < pd) numStr = "0" + numStr;
            ul[i].name = pre + numStr + suf;
        }
        return ul.length < sel.length ? ("partial:" + ul.length + "/" + sel.length) : "ok";
    });
};

BB.matchSize = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length < 2) return "select_two";

    var ref = sel[sel.length - 1];
    if (!BB._isVisual(ref)) return "ref_invalid";
    var refXf = ref.property("ADBE Transform Group");
    var refRect = BB._rectAt(ref, comp);
    var refSc = refXf ? refXf.property("ADBE Scale").value : [100, 100];
    var refVisW = refRect.width * (refSc[0] / 100);
    if (!refVisW || refVisW <= 0) return "ref_invalid";

    return BB._runUndo("Match Size", function () {
        var done = 0;
        for (var i = 0; i < sel.length - 1; i++) {
            var lyr = sel[i];
            if (lyr.locked || !BB._isVisual(lyr)) continue;
            var r = BB._rectAt(lyr, comp);
            if (!r.width) continue;
            var newS = (refVisW / r.width) * 100;
            var xf = lyr.property("ADBE Transform Group");
            if (xf) {
                BB._setProp(xf.property("ADBE Scale"), comp.time, [newS, newS, 100]);
                done++;
            }
        }
        return done === 0 ? "no_av_layer" : "ok";
    });
};

BB.replaceAndKeep = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length !== 1) return "select_one";
    var lyr = sel[0];
    if (lyr.locked) return "locked";
    if (!lyr.replaceSource) return "no_av_layer";

    var chosen = (typeof File !== "undefined" && File.openDialog)
        ? File.openDialog("Select replacement footage")
        : null;
    if (!chosen) return "cancelled";

    return BB._runUndo("Replace & Keep", function () {
        var io = new ImportOptions(chosen);
        var imported = app.project.importFile(io);
        lyr.replaceSource(imported, false);
        return "ok";
    });
};

BB.saveFrame = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";

    var folderPath = (app.project && app.project.file)
        ? app.project.file.parent.fsName
        : Folder.desktop.fsName;
    var fps = comp.frameRate || 24;
    var frameNum = Math.round(comp.time * fps);
    var safeName = String(comp.name).replace(/[^a-zA-Z0-9_\- ]/g, "_");
    var outFile = new File(folderPath + "/" + safeName + "_f" + frameNum + ".png");

    try {
        if (comp.saveFrameToPng) {
            comp.saveFrameToPng(comp.time, outFile);
            return "saved:" + outFile.fsName;
        }
        return "err:saveFrameToPng requires AE 2022+";
    } catch (e) {
        return "err:" + e.toString();
    }
};

BB.projectCleaner = function (mode) {
    if (!app || !app.project) return "err:no project";
    var proj = app.project;

    function collectUnused() {
        var unusedFootage = [];
        var emptyFolders = [];
        var n = proj.numItems || 0;
        for (var i = 1; i <= n; i++) {
            var it = proj.item(i);
            if (!it) continue;
            if (it instanceof FolderItem) {
                if (it.numItems === 0) emptyFolders.push(it);
            } else if (!(it instanceof CompItem)) {
                if (!it.usedIn || it.usedIn.length === 0) {
                    unusedFootage.push(it);
                }
            }
        }
        return { footage: unusedFootage, folders: emptyFolders };
    }

    if (mode === "count") {
        var found = collectUnused();
        return "count:" + (found.footage.length + found.folders.length);
    }

    if (mode === "run") {
        return BB._runUndo("Clean Project", function () {
            var removed = 0;
            var pass1 = collectUnused();
            for (var f = 0; f < pass1.footage.length; f++) {
                try { pass1.footage[f].remove(); removed++; } catch (e) {}
            }
            // Sweep empty folders iteratively (removing child folders may empty parents)
            var guard = 0;
            while (guard < 12) {
                guard++;
                var passF = collectUnused();
                if (passF.folders.length === 0) break;
                for (var d = 0; d < passF.folders.length; d++) {
                    try { passF.folders[d].remove(); removed++; } catch (e2) {}
                }
            }
            return "removed:" + removed;
        });
    }

    return "unknown_arg";
};

BB.sequenceLayers = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length < 2) return "select_two";
    var ul = BB._unlocked(sel);
    if (ul.length < 2) return "locked";

    return BB._runUndo("Sequence Layers", function () {
        var cursor = ul[0].outPoint;
        for (var i = 1; i < ul.length; i++) {
            var dur = ul[i].outPoint - ul[i].inPoint;
            var offset = cursor - ul[i].inPoint;
            ul[i].startTime += offset;
            cursor += dur;
        }
        return "ok";
    });
};

BB.reverseOrder = function () {
    var comp = BB._comp();
    if (!comp) return "no_comp";
    var sel = comp.selectedLayers || [];
    if (sel.length < 2) return "select_two";
    var ul = BB._unlocked(sel);
    if (ul.length < 2) return "locked";

    return BB._runUndo("Reverse Layer Order", function () {
        // Sort selected layers top-to-bottom by timeline index
        ul.sort(function (a, b) { return a.index - b.index; });
        var topAnchor = ul[0];
        for (var i = 1; i < ul.length; i++) {
            ul[i].moveBefore(topAnchor);
            topAnchor = ul[i];
        }
        return "ok";
    });
};
