# 📖 Cozy Book Reader

> A private, local-first PDF book reader with realistic 3D page flip effects, ambient soundscapes, atmospheric lighting, and text-to-speech audiobook narration. Built with **React 19**, **Vite**, **Tailwind CSS v4**, and **PDF.js**.

---

## ✨ Features

- 📚 **Realistic 3D Page Flip**: Interactive flipbook experience powered by `react-pageflip` with directional acoustic paper audio effects.
- 📜 **Continuous Scroll & Two-Page Spread**: Flexible reading layouts optimized for both desktop and mobile screens.
- 🔒 **100% Private & Local-First**: Books, bookmarks, and reading progress are stored entirely on your device using IndexedDB. No servers, no tracking, no external uploads.
- ☕ **Ambient Soundscapes**: Procedural background audio (Rain, Coffee Shop, Forest, Fireplace, Ocean Waves, White Noise) using the Web Audio API.
- 💡 **Atmospheric Lighting**: Dynamic screen lighting presets (Warm Lamp, Candlelight, Daylight, Moonlight, Fireplace Glow) to reduce eye strain.
- 🎧 **Audiobook / Text-to-Speech (TTS)**: Built-in voice narration with sentence-level highlighting and configurable reading speeds.
- 🎨 **Reading Themes & Typography**: Multiple handcrafted color themes (Paper, Ivory, Sepia, Reading Lamp, Night, AMOLED) with customizable fonts, line heights, and margins.
- 📑 **Table of Contents, Bookmarks & Search**: In-document full-text search, outline jump navigation, and quick bookmarks.
- 🚀 **Offline-Ready Decoders**: Mozilla PDF.js bundled with offline JBIG2/OpenJPEG decoders, standard fonts, and CMaps.

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18+ recommended)
- `npm` or `pnpm` / `yarn`

### Installation

```bash
# Clone repository
git clone https://github.com/MiyalalMulla/bookreaders.git
cd bookreaders

# Install dependencies
npm install
```

### Development

```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📦 Production Build

```bash
npm run build
```
Outputs standard web production build to `dist/`.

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
bookreaders/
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
│   │   ├── Shop/          # Book explore & sample library
│   │   └── TableOfContents/# TOC and bookmarks sidebar
│   ├── engines/           # PDF, Audio, Ambient, Lighting & DB engines
│   ├── stores/            # Global Reader state & persistent settings
│   ├── themes/            # Typography and color palettes
│   └── utils/             # Runtime environment detectors
├── package.json
└── vite.config.js
```

---

## 📄 License

MIT License. Open source and free to use.
