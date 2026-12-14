const fs = require("fs");
const os = require("os");
const path = require("path");
const { execSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const EXT_ID = "com.cortex.panel";

function parseArgs(argv) {
  let cepDest = process.env.CEP_EXTENSIONS_DIR || "";
  let aeDest = process.env.AE_SCRIPTS_DIR || "";
  let skipDebugFlag = false;

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--cep-dest" && argv[i + 1]) {
      cepDest = argv[++i];
    } else if ((argv[i] === "--ae-dest" || argv[i] === "--dest") && argv[i + 1]) {
      aeDest = argv[++i];
    } else if (argv[i] === "--no-debug-mode") {
      skipDebugFlag = true;
    }
  }
  return { cepDest, aeDest, skipDebugFlag };
}

function getDefaultCEPDir() {
  if (process.platform === "win32") {
    const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
    return path.join(appData, "Adobe", "CEP", "extensions", EXT_ID);
  }
  return path.join(os.homedir(), "Library", "Application Support", "Adobe", "CEP", "extensions", EXT_ID);
}

function findAfterEffectsPanelsDirs() {
  const dirs = [];
  const isMac = process.platform === "darwin";
  const isWin = process.platform === "win32";
  const root = isMac ? "/Applications" : isWin ? "C:\\Program Files\\Adobe" : "";
  if (!root || !fs.existsSync(root)) return dirs;

  const entries = fs.readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith("Adobe After Effects"))
    .map((e) => e.name)
    .sort()
    .reverse();

  for (const folder of entries) {
    const scriptsRoot = isMac
      ? path.join(root, folder, "Scripts")
      : path.join(root, folder, "Support Files", "Scripts");
    if (fs.existsSync(scriptsRoot)) {
      dirs.push(path.join(scriptsRoot, "ScriptUI Panels"));
    }
  }
  return dirs;
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function enableCEPPlayerDebugMode() {
  for (const v of ["7", "8", "9", "10", "11", "12"]) {
    try {
      if (process.platform === "darwin") {
        execSync(`defaults write com.adobe.CSXS.${v} PlayerDebugMode 1`, { stdio: "ignore" });
      } else if (process.platform === "win32") {
        execSync(`reg add HKCU\\Software\\Adobe\\CSXS.${v} /v PlayerDebugMode /t REG_SZ /d 1 /f`, { stdio: "ignore" });
      }
    } catch (e) {}
  }
}

function main() {
  const { cepDest, aeDest, skipDebugFlag } = parseArgs(process.argv.slice(2));

  const targetCepDir = cepDest || getDefaultCEPDir();
  fs.mkdirSync(targetCepDir, { recursive: true });

  for (const rel of ["CSXS", "ui", "host", ".debug"]) {
    const srcPath = path.join(ROOT_DIR, rel);
    if (fs.existsSync(srcPath)) {
      copyRecursive(srcPath, path.join(targetCepDir, rel));
    }
  }
  console.log(`✅ Cortex CEP Extension deployed: ${targetCepDir}`);
  console.log(`   (Open in After Effects via: Window > Extensions > Cortex)`);

  if (!skipDebugFlag && !cepDest) {
    enableCEPPlayerDebugMode();
    console.log(`✅ Enabled Adobe CEP PlayerDebugMode (CSXS 7–12).`);
  }

  const panelDirs = aeDest ? [aeDest] : findAfterEffectsPanelsDirs();
  for (const pDir of panelDirs) {
    try {
      fs.mkdirSync(pDir, { recursive: true });
      fs.copyFileSync(path.join(ROOT_DIR, "src", "CortexScript.jsx"), path.join(pDir, "CortexScript.jsx"));
      fs.copyFileSync(path.join(ROOT_DIR, "host", "Cortex.jsx"), path.join(pDir, "Cortex.jsx"));
      console.log(`✅ ScriptUI Panel deployed: ${path.join(pDir, "CortexScript.jsx")}`);
    } catch (err) {
      console.warn(`⚠️ Could not copy to ${pDir}: ${err.message}`);
    }
  }
}

main();
