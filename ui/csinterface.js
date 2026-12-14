(function () {
  var hasCEP = typeof window !== "undefined" && typeof window.__adobe_cep__ !== "undefined";

  var simCleanCount = 3;

  function simulateEval(script, cb) {
    setTimeout(function () {
      if (script.indexOf("BB.ping") === 0) {
        cb("pong:2.0.0");
      } else if (script.indexOf("BB.getContext") === 0) {
        cb(JSON.stringify({
          comp: "Preview comp",
          sel: 2,
          selAv: 2,
          sel3d: 0,
          locked: 0,
          time: 1.5,
          frame: 36,
          fps: 24,
          w: 1920,
          h: 1080,
          dur: 10,
          waStart: 0,
          waDur: 10
        }));
      } else if (script.indexOf('BB.projectCleaner("count")') === 0 || script.indexOf("BB.projectCleaner('count')") === 0) {
        cb("count:" + simCleanCount);
      } else if (script.indexOf('BB.projectCleaner("run")') === 0 || script.indexOf("BB.projectCleaner('run')") === 0) {
        var removed = simCleanCount;
        simCleanCount = 3;
        cb("removed:" + removed);
      } else if (script.indexOf("BB.saveFrame") === 0) {
        cb("saved:/preview/Preview comp_0-00-01-12.png");
      } else {
        cb("preview");
      }
    }, 28);
  }

  window.CortexBridge = {
    isAE: hasCEP,
    eval: function (script, callback) {
      if (hasCEP) {
        window.__adobe_cep__.evalScript(script, function (res) {
          if (callback) callback(res);
        });
      } else {
        simulateEval(script, callback || function () {});
      }
    }
  };
})();
