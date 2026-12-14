/*
 * Cortex 2.0.0 — Standalone ScriptUI Dockable Panel (Pure ES3 ExtendScript)
 * For the full tactile deck UI, open Window > Extensions > Cortex.
 */
(function (thisObj) {
    if (typeof BB === "undefined" || !BB.ping) {
        var thisFile = new File($.fileName);
        var candidates = [
            new File(thisFile.parent.parent.fsName + "/host/Cortex.jsx"),
            new File(thisFile.parent.fsName + "/Cortex.jsx")
        ];
        for (var i = 0; i < candidates.length; i++) {
            if (candidates[i].exists) {
                $.evalFile(candidates[i]);
                break;
            }
        }
    }

    function buildUI(container) {
        var win = (container instanceof Panel)
            ? container
            : new Window("palette", "Cortex 2.0.0", undefined, { resizeable: true });

        win.orientation = "column";
        win.alignChildren = ["fill", "top"];
        win.spacing = 6;
        win.margins = 12;

        win.add("statictext", undefined, "Cortex 2.0.0 · by artronny (artronny.vercel.app)");
        var status = win.add("statictext", undefined, "Ready");

        function run(label, fn) {
            if (typeof BB === "undefined") {
                alert("Cortex.jsx host not loaded.");
                return;
            }
            var r = fn();
            status.text = label + ": " + r;
        }

        var gTime = win.add("panel", undefined, "Time");
        gTime.orientation = "row";
        var bIn = gTime.add("button", undefined, "in");
        var bOut = gTime.add("button", undefined, "out");
        var bSplit = gTime.add("button", undefined, "split");
        bIn.onClick = function () { run("in", BB.setLayerIn); };
        bOut.onClick = function () { run("out", BB.setLayerOut); };
        bSplit.onClick = function () { run("split", BB.splitLayer); };

        var gXf = win.add("panel", undefined, "Transform");
        gXf.orientation = "row";
        var bCenter = gXf.add("button", undefined, "center");
        var bFit = gXf.add("button", undefined, "fit");
        var bPre = gXf.add("button", undefined, "precomp");
        bCenter.onClick = function () { run("center", BB.centerInComp); };
        bFit.onClick = function () { run("fit", function () { return BB.fitToComp("contain"); }); };
        bPre.onClick = function () { run("precomp", BB.preComp); };

        var gLyr = win.add("panel", undefined, "Layers");
        gLyr.orientation = "row";
        var bNull = gLyr.add("button", undefined, "null");
        var bAdj = gLyr.add("button", undefined, "adjust");
        var bTxt = gLyr.add("button", undefined, "text");
        bNull.onClick = function () { run("null", function () { return BB.addLayer("null"); }); };
        bAdj.onClick = function () { run("adjust", function () { return BB.addLayer("adjust"); }); };
        bTxt.onClick = function () { run("text", function () { return BB.addLayer("text"); }); };

        win.layout.layout(true);
        win.onResizing = win.onResize = function () { this.layout.resize(); };

        if (win instanceof Window) {
            win.center();
            win.show();
        }
        return win;
    }

    buildUI(thisObj);
})(this);
