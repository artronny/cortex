const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const STAGE_DIR = path.join(ROOT_DIR, ".zxp-stage");
const CERTS_DIR = path.join(ROOT_DIR, "certs");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const PKG = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "package.json"), "utf8"));
const VERSION = PKG.version || "2.0.0";

const CERT_FILE = process.env.ZXP_CERT_PATH || path.join(CERTS_DIR, "cortex-cert.p12");
const CERT_PASS = process.env.ZXP_CERT_PASSWORD || "cortex-zxp-2026";

/* ---------- Pure Node 32x32 PNG Icon Generator (Cortex Lime Core Mark) ---------- */
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function generateCortexPng(isDarkTheme) {
  const W = 32, H = 32;
  const raw = Buffer.alloc(H * (1 + W * 4));

  for (let y = 0; y < H; y++) {
    const rowOff = y * (1 + W * 4);
    raw[rowOff] = 0;
    for (let x = 0; x < W; x++) {
      const px = rowOff + 1 + x * 4;
      const dx = Math.max(0, Math.abs(x - 15.5) - 7.5);
      const dy = Math.max(0, Math.abs(y - 15.5) - 7.5);
      const dist = Math.sqrt(dx * dx + dy * dy) - 5.5;

      if (dist > 0.8) {
        raw[px] = 0; raw[px + 1] = 0; raw[px + 2] = 0; raw[px + 3] = 0;
      } else {
        const edgeAlpha = dist < -0.5 ? 1 : Math.max(0, Math.min(1, 0.5 - dist / 1.3));
        const inCore = Math.abs(x - 15.5) < 4.2 && Math.abs(y - 15.5) < 4.2;
        const inGap = Math.abs(x - 15.5) < 1.3 || Math.abs(y - 15.5) < 1.3;

        if (inCore) {
          // Electric lime core (#b7f21a)
          raw[px] = 183; raw[px + 1] = 242; raw[px + 2] = 26;
          raw[px + 3] = Math.round(edgeAlpha * 255);
        } else if (inGap) {
          raw[px] = 14; raw[px + 1] = 16; raw[px + 2] = 12;
          raw[px + 3] = Math.round(edgeAlpha * 255);
        } else {
          raw[px] = isDarkTheme ? 38 : 52;
          raw[px + 1] = isDarkTheme ? 42 : 58;
          raw[px + 2] = isDarkTheme ? 34 : 46;
          raw[px + 3] = Math.round(edgeAlpha * 255);
        }
      }
    }
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}

function ensureIcons() {
  const iconsDir = path.join(ROOT_DIR, "ui", "icons");
  fs.mkdirSync(iconsDir, { recursive: true });
  const darkIcon = path.join(iconsDir, "icon-dark.png");
  const lightIcon = path.join(iconsDir, "icon-light.png");
  if (!fs.existsSync(darkIcon)) fs.writeFileSync(darkIcon, generateCortexPng(true));
  if (!fs.existsSync(lightIcon)) fs.writeFileSync(lightIcon, generateCortexPng(false));
}

function getZXPSignBinary() {
  const zxpProvider = require("zxp-provider");
  const binPath = String(zxpProvider()).replace(/^"|"$/g, "");
  if (!fs.existsSync(binPath)) throw new Error(`ZXPSignCmd binary missing: ${binPath}`);
  if (process.platform !== "win32") {
    try { fs.chmodSync(binPath, 0o755); } catch (e) {}
  }
  return binPath;
}

function copyCleanRecursive(src, dest) {
  const base = path.basename(src);
  if (base === ".DS_Store" || base === "Thumbs.db" || base === "__MACOSX" || base.startsWith("._")) return;
  const stat = fs.lstatSync(src);
  if (stat.isSymbolicLink()) return;
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyCleanRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function ensureCertificate(zxpBin) {
  if (fs.existsSync(CERT_FILE)) return;
  fs.mkdirSync(path.dirname(CERT_FILE), { recursive: true });
  console.log("🔐 Generating RSA-2048 X.509 certificate (valid 2023–2036 for Windows/Mac clock safety)...");

  const tmpCaDir = fs.mkdtempSync(path.join(os.tmpdir(), "cx-ca-"));
  try {
    const keyPath = path.join(tmpCaDir, "key.pem");
    const csrPath = path.join(tmpCaDir, "req.csr");
    const crtPath = path.join(tmpCaDir, "cert.pem");
    const cnfPath = path.join(tmpCaDir, "ca.cnf");
    fs.mkdirSync(path.join(tmpCaDir, "newcerts"), { recursive: true });
    fs.writeFileSync(path.join(tmpCaDir, "index.txt"), "");
    fs.writeFileSync(path.join(tmpCaDir, "serial"), "01\n");
    fs.writeFileSync(
      cnfPath,
      [
        "[ ca ]",
        "default_ca = CA_default",
        "[ CA_default ]",
        `dir = ${tmpCaDir.replace(/\\/g, "/")}`,
        "database = $dir/index.txt",
        "new_certs_dir = $dir/newcerts",
        "serial = $dir/serial",
        "default_md = sha256",
        "policy = policy_any",
        "x509_extensions = v3_ext",
        "[ policy_any ]",
        "countryName = optional",
        "stateOrProvinceName = optional",
        "organizationName = optional",
        "commonName = supplied",
        "[ req ]",
        "distinguished_name = req_dn",
        "prompt = no",
        "[ req_dn ]",
        "C = US",
        "ST = CA",
        "O = Cortex Studio",
        "CN = Cortex",
        "[ v3_ext ]",
        "basicConstraints = CA:FALSE",
        "keyUsage = digitalSignature",
        "extendedKeyUsage = codeSigning"
      ].join("\n")
    );

    execFileSync("openssl", ["genrsa", "-out", keyPath, "2048"], { stdio: "pipe" });
    execFileSync("openssl", ["req", "-new", "-key", keyPath, "-out", csrPath, "-config", cnfPath], { stdio: "pipe" });
    execFileSync(
      "openssl",
      [
        "ca", "-batch", "-selfsign", "-config", cnfPath,
        "-keyfile", keyPath, "-in", csrPath, "-out", crtPath,
        "-startdate", "230101000000Z", "-enddate", "360101000000Z"
      ],
      { stdio: "pipe" }
    );
    execFileSync(
      "openssl",
      ["pkcs12", "-export", "-inkey", keyPath, "-in", crtPath, "-out", CERT_FILE, "-passout", `pass:${CERT_PASS}`, "-name", "Cortex"],
      { stdio: "pipe" }
    );
    console.log(`✅ RSA-2048 Certificate created (valid 2023–2036): ${CERT_FILE}`);
    return;
  } catch (e) {
  } finally {
    fs.rmSync(tmpCaDir, { recursive: true, force: true });
  }

  execFileSync(
    zxpBin,
    ["-selfSignedCert", "US", "CA", "Cortex Studio", "Cortex", CERT_PASS, CERT_FILE, "-validityDays", "3650"],
    { stdio: "pipe" }
  );
}

function main() {
  ensureIcons();
  const zxpBin = getZXPSignBinary();
  ensureCertificate(zxpBin);

  fs.rmSync(STAGE_DIR, { recursive: true, force: true });
  fs.mkdirSync(STAGE_DIR, { recursive: true });

  try {
    for (const dirName of ["CSXS", "ui", "host"]) {
      copyCleanRecursive(path.join(ROOT_DIR, dirName), path.join(STAGE_DIR, dirName));
    }

    fs.mkdirSync(DIST_DIR, { recursive: true });
    const distZxp = path.join(DIST_DIR, "Cortex.zxp");
    const verZxp = path.join(DIST_DIR, `Cortex-${VERSION}.zxp`);
    const rootZxp = path.join(ROOT_DIR, "Cortex.zxp");

    if (fs.existsSync(distZxp)) fs.unlinkSync(distZxp);

    console.log("📦 Packaging & signing Cortex ZXP bundle...");
    execFileSync(zxpBin, ["-sign", STAGE_DIR, distZxp, CERT_FILE, CERT_PASS], { stdio: "pipe" });

    const verifyOut = execFileSync(
      zxpBin,
      ["-verify", distZxp, "-skipOnlineRevocationChecks"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    ).trim();

    if (!verifyOut.toLowerCase().includes("verified successfully")) {
      throw new Error(`ZXP signature check failed: ${verifyOut}`);
    }

    fs.copyFileSync(distZxp, verZxp);
    fs.copyFileSync(distZxp, rootZxp);

    const sizeKB = (fs.statSync(distZxp).size / 1024).toFixed(1);
    console.log(`✅ ${verifyOut}`);
    console.log(`🎉 Cortex ZXP Ready for ZXPInstaller (${sizeKB} KB):`);
    console.log(`   1) ${rootZxp}`);
    console.log(`   2) ${distZxp}`);
    console.log(`   3) ${verZxp}`);
  } finally {
    fs.rmSync(STAGE_DIR, { recursive: true, force: true });
  }
}

main();
