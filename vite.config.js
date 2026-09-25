import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure PDF.js wasm, cmaps, fonts, and ICC assets are present in public/pdfjs
function syncPdfJsAssets() {
  const baseDir = path.resolve(__dirname, 'node_modules', 'pdfjs-dist');
  const targetDir = path.resolve(__dirname, 'public', 'pdfjs');
  ['cmaps', 'standard_fonts', 'wasm', 'iccs'].forEach((folder) => {
    const src = path.join(baseDir, folder);
    const dest = path.join(targetDir, folder);
    if (fs.existsSync(src) && !fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
      fs.cpSync(src, dest, { recursive: true });
    }
  });
}
syncPdfJsAssets();

// Custom build plugin to assemble Chrome Extension files into output directory
function chromeExtensionPlugin(targetOutDir) {
  return {
    name: 'vite-plugin-chrome-extension-builder',
    apply: 'build',
    closeBundle() {
      const outDir = path.resolve(__dirname, targetOutDir);
      if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
      }

      // 1. Copy manifest.json
      const manifestSrc = path.resolve(__dirname, 'extension', 'manifest.json');
      const manifestDest = path.join(outDir, 'manifest.json');
      if (fs.existsSync(manifestSrc)) {
        fs.copyFileSync(manifestSrc, manifestDest);
      }

      // 2. Copy background service worker
      const bgSrc = path.resolve(__dirname, 'extension', 'background.js');
      const bgDest = path.join(outDir, 'background.js');
      if (fs.existsSync(bgSrc)) {
        fs.copyFileSync(bgSrc, bgDest);
      }

      // 3. Copy extension icons
      const iconsSrc = path.resolve(__dirname, 'extension', 'icons');
      const iconsDest = path.join(outDir, 'icons');
      if (fs.existsSync(iconsSrc)) {
        if (!fs.existsSync(iconsDest)) {
          fs.mkdirSync(iconsDest, { recursive: true });
        }
        const files = fs.readdirSync(iconsSrc);
        for (const file of files) {
          fs.copyFileSync(path.join(iconsSrc, file), path.join(iconsDest, file));
        }
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  const isExtension = mode === 'extension';
  const outDir = isExtension ? 'extension-dist' : 'dist';

  return {
    // Relative base ensures assets load cleanly in both Web and Extension contexts
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      chromeExtensionPlugin(outDir)
    ],
    build: {
      outDir,
      emptyOutDir: true
    }
  };
});
