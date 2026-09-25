# 📖 Cozy Book Reader

> A private, local-first PDF book reader with realistic 3D page flip effects, ambient soundscapes, atmospheric lighting, and text-to-speech audiobook narration. Built with **React 19**, **Vite**, **Tailwind CSS v4**, and **PDF.js**. Works as both a **standalone website** and a **Chrome Extension (Manifest V3)**.

---

## ✨ Features

- 📚 **Realistic 3D Page Flip**: Interactive flipbook experience powered by `react-pageflip` with directional paper audio effects.
- 📜 **Continuous Scroll & Two-Page Spread**: Flexible reading layouts optimized for both desktop and mobile screens.
- 🔒 **100% Private & Local-First**: Books, bookmarks, and reading progress are stored entirely on your device using IndexedDB. No servers, no tracking, no external uploads.
- ☕ **Ambient Soundscapes**: Procedural background audio (Rain, Coffee Shop, Forest, Fireplace, Ocean Waves, White Noise) using the Web Audio API.
- 💡 **Atmospheric Lighting**: Dynamic screen lighting presets (Warm Lamp, Candlelight, Daylight, Moonlight, Fireplace Glow) to reduce eye strain.
- 🎧 **Audiobook / Text-to-Speech (TTS)**: Built-in voice narration with sentence-level highlighting and configurable reading speeds.
- 🎨 **Reading Themes & Typography**: Multiple handcrafted color themes (Paper, Ivory, Sepia, Reading Lamp, Night, AMOLED) with customizable fonts, line heights, and margins.
- 📑 **Table of Contents, Bookmarks & Search**: In-document full-text search, outline jump navigation, and quick bookmarks.
- 🔌 **Dual Target (Website + Chrome Extension MV3)**: Single unified codebase that builds both a production web app and a fully compliant Chrome Extension with offline WebAssembly decoders (JBIG2/JPEG2000).

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18+ recommended)
- `npm` or `pnpm` / `yarn`

### Installation

```bash
# Clone repository
git clone https://github.com/<your-username>/bookreader.git
cd bookreader

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📦 Build Targets

### 1. Build Website
```bash
npm run build
```
Outputs standard web production build to `dist/`.

### 2. Build Chrome Extension (Manifest V3)
```bash
npm run build:extension
```
Outputs Chrome Extension build to `extension-dist/`.

---

## 🧩 Installing as a Chrome Extension

1. Run the extension build:
   ```bash
   npm run build:extension
   ```
2. Open Google Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked**.
5. Select the `extension-dist` (or `dist`) folder.
6. Click the **Cozy Book Reader** extension icon to launch your reading environment in a full-screen dedicated tab!

---

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS v4
- **PDF Engine**: Mozilla PDF.js (`pdfjs-dist`) with bundled offline WASM/JBIG2 decoders
- **Flipbook Engine**: `react-pageflip`
- **Audio Engine**: Web Audio API (Procedural soundscapes & acoustic paper effects)
- **Speech Engine**: Web Speech API (Text-to-Speech)
- **Storage**: IndexedDB (Local-first persistence)
- **Icons**: `lucide-react`

---

## 📁 Project Structure

```text
bookreader/
├── extension/             # Chrome Extension Manifest V3 configuration & background worker
├── public/
│   ├── pdfjs/             # Bundled offline decoders (WASM, fonts, cmaps, ICCs)
│   └── sounds/            # Page-flip audio samples
├── src/
│   ├── components/
│   │   ├── AmbientSound/  # Soundscape mixer & controls
│   │   ├── BookFrame/     # Flipbook & reader layout wrappers
│   │   ├── BookPage/      # PDF canvas renderer & text highlighter
│   │   ├── BookToolbar/   # Header & bottom navigation controls
│   │   ├── Library/       # Book library, uploads, & context menus
│   │   ├── LightingEffects/# Atmospheric screen lighting overlays
│   │   ├── ReadingSettings/# Themes, typography & sound drawers
│   │   └── TableOfContents/# TOC and bookmarks sidebar
│   ├── engines/           # PDF, Audio, Ambient, Lighting & DB engines
│   ├── stores/            # Global Reader state & persistent settings
│   ├── themes/            # Typography and color palettes
│   └── utils/             # Runtime environment detectors (Web vs Extension)
├── package.json
└── vite.config.js
```

---

## 📄 License

MIT License. Open source and free to use.
