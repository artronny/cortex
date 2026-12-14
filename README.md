# Cortex 2.0.0 — After Effects Timeline & Layer Utility Deck (`.zxp`)

*"Every timeline chore. One click."* — Complete Adobe After Effects CEP extension (`Window > Extensions > Cortex`) with **5 hardware-style collapsible sections** (`TIME`, `TRANSFORM`, `LAYERS`, `LABELS`, `TOOLS`), **60+ one-click actions**, **Edit Mode** (drag-and-drop tile reordering, hide/show, custom tile creator), and **Settings**, packaged as a digitally signed `.zxp` for **Windows & macOS**.

---

## Install via ZXPInstaller (Windows & Mac)

1. Download **`Cortex.zxp`**: 👉 **[Download Cortex.zxp](https://github.com/artronny/cortex/releases/download/v2.0.0/Cortex.zxp)** *(or [from repo](https://github.com/artronny/cortex/raw/main/Cortex.zxp))*.
2. Open **[ZXPInstaller](https://zxpinstaller.com/)** or **[aescripts + aeplugins ZXP/UXP Installer](https://aescripts.com/learn/zxp-installer/)**.
3. Drag & drop **`Cortex.zxp`** onto the installer window.
4. Restart **Adobe After Effects** and open:
   > **`Window > Extensions > Cortex`**

*(Alternative 1-Click Windows Install without ZXPInstaller: double-click **`install-windows.bat`**.)*

---

## Five Sections

- **TIME (8 tiles):** `in`, `out`, `trim in`, `trim out`, `split`, `freeze`, `trim wa`, `set wa`
- **TRANSFORM (3×3 Anchor/Alt-Align Bed + 2×2 grid):** 9-point non-shifting Anchor Point bed (`Alt/Option + Click` aligns 2D layers to Comp!), `precomp`, `center`, `fit`, `fill`
- **LAYERS (8 tiles):** `null` (smart parented null), `adjust`, `solid`, `bg`, `text`, `shape`, `camera`, `light`
- **LABELS (17 swatches):** All 16 After Effects label colors + `No label`
- **TOOLS (Batch Rename + 7 utilities):** Pattern batch rename (`name_##`), `stretch`, `match`, `replace`, `save`, `clean` (2-step `"sure?"` unused footage/empty folder cleaner), `sequence`, `reverse`

---

## Commands

```bash
npm install          # Install dev dependencies (zxp-sign-cmd)
npm run ui           # Preview UI at http://localhost:4174
npm run zxp          # Build & cryptographically verify Cortex.zxp
npm run deploy       # Deploy unpacked extension to local CEP folder
npm test             # Run 0–100% automated ES3, CEP, CEF & ZXP test suite
```
