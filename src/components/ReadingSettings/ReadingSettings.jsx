import React from 'react';
import { useReader } from '../../stores/readerStore';
import { readingThemes } from '../../themes/readingThemes';
import { Minus, Plus, Volume2, VolumeX } from 'lucide-react';
import { playPageFlipSound } from '../../engines/ambientSoundEngine';

export default function ReadingSettings() {
  const {
    fontFamily,
    setFontFamily,
    fontSize,
    setFontSize,
    lineHeight,
    setLineHeight,
    pageWidth,
    setPageWidth,
    letterSpacing,
    setLetterSpacing,
    readingTheme,
    changeTheme,
    customThemeColors,
    setCustomThemeColors,
    layoutMode,
    setLayoutMode,
    isFlipSoundMuted,
    setIsFlipSoundMuted
  } = useReader();

  const handleCustomColorChange = (key, val) => {
    const updatedColors = { ...customThemeColors, [key]: val };
    setCustomThemeColors(updatedColors);
  };

  return (
    <div className="space-y-6 text-sm">
      {/* 1. Theme Picker */}
      <div>
        <h4 className="font-semibold text-xs text-zinc-400 dark:text-zinc-550 uppercase tracking-wider mb-2.5">
          Reading Theme
        </h4>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(readingThemes).map(([key, value]) => {
            const isSelected = readingTheme === key;
            return (
              <button
                key={key}
                onClick={() => changeTheme(key)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border text-center transition flex flex-col items-center justify-center gap-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                  isSelected
                    ? 'border-amber-500 text-amber-700 dark:text-amber-400 bg-amber-500/10'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-350 dark:hover:border-zinc-700'
                }`}
                style={{
                  backgroundColor: key === 'custom' ? customThemeColors.pageBg : undefined,
                  color: key === 'custom' ? customThemeColors.text : undefined
                }}
              >
                <div 
                  className="w-4 h-4 rounded-full border border-black/10 dark:border-white/10"
                  style={{
                    backgroundColor: key === 'custom' 
                      ? customThemeColors.pageBg 
                      : (key === 'readingLamp' ? '#f4e8d0' : (key === 'amoled' ? '#000000' : (key === 'night' ? '#202024' : (key === 'sepia' ? '#fbf0d9' : (key === 'ivory' ? '#faf6ed' : '#ffffff')))))
                  }}
                />
                <span className="truncate">{value.name}</span>
              </button>
            );
          })}
        </div>
        
        {/* Custom Theme Color Customizers */}
        {readingTheme === 'custom' && (
          <div className="mt-3.5 p-3.5 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-150 dark:border-zinc-800 grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Page Background</label>
              <div className="flex gap-2 items-center">
                <input 
                  type="color" 
                  value={customThemeColors.pageBg} 
                  onChange={(e) => handleCustomColorChange('pageBg', e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border border-zinc-200"
                />
                <span className="text-[11px] uppercase font-mono">{customThemeColors.pageBg}</span>
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Outer Background</label>
              <div className="flex gap-2 items-center">
                <input 
                  type="color" 
                  value={customThemeColors.bg} 
                  onChange={(e) => handleCustomColorChange('bg', e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border border-zinc-200"
                />
                <span className="text-[11px] uppercase font-mono">{customThemeColors.bg}</span>
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Text Color</label>
              <div className="flex gap-2 items-center">
                <input 
                  type="color" 
                  value={customThemeColors.text} 
                  onChange={(e) => handleCustomColorChange('text', e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border border-zinc-200"
                />
                <span className="text-[11px] uppercase font-mono">{customThemeColors.text}</span>
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">Selection Color</label>
              <div className="flex gap-2 items-center">
                <input 
                  type="color" 
                  value={customThemeColors.selection || '#bae6fd'} 
                  onChange={(e) => handleCustomColorChange('selection', e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer border border-zinc-200"
                />
                <span className="text-[11px] uppercase font-mono">{customThemeColors.selection || '#bae6fd'}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reader Layout Mode controls (Desktop only - mobile is forced scroll) */}
      <div className="hidden md:block">
        <h4 className="font-semibold text-xs text-zinc-400 dark:text-zinc-550 uppercase tracking-wider mb-2.5">
          Reading Layout
        </h4>
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setLayoutMode('scroll')}
            className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg border text-center transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
              layoutMode === 'scroll'
                ? 'border-amber-500 text-amber-700 dark:text-amber-400 bg-amber-500/10'
                : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-350 dark:hover:border-zinc-700 bg-white/5'
            }`}
          >
            Continuous Scroll
          </button>
          <button
            onClick={() => setLayoutMode('realisticBook')}
            className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg border text-center transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
              layoutMode === 'realisticBook'
                ? 'border-amber-500 text-amber-700 dark:text-amber-400 bg-amber-500/10'
                : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-350 dark:hover:border-zinc-700 bg-white/5'
            }`}
          >
            Realistic Book
          </button>
        </div>

        {layoutMode === 'realisticBook' && (
          <div className="mt-3.5 flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-150 dark:border-zinc-800">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Page-Turn Sound Effects</span>
            <button
              onClick={() => setIsFlipSoundMuted(!isFlipSoundMuted)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                isFlipSoundMuted
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-550 border-zinc-200 dark:border-zinc-700'
                  : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-750 dark:text-zinc-250 hover:border-amber-500 hover:text-amber-600'
              }`}
            >
              {isFlipSoundMuted ? 'Muted' : 'Enabled'}
            </button>
          </div>
        )}
      </div>

      {/* Mobile notice if user is on small screen */}
      <div className="block md:hidden p-3 bg-zinc-50 dark:bg-zinc-900/50 rounded-xl border border-zinc-150 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs">
        Realistic Book Layout is optimized for larger tablet and desktop viewports.
      </div>

      {/* 2. Typography controls */}
      <div>
        <h4 className="font-semibold text-xs text-zinc-400 dark:text-zinc-550 uppercase tracking-wider mb-2.5">
          Font Settings
        </h4>
        
        {/* Font Family */}
        <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-0.5 overflow-hidden mb-3.5 bg-zinc-50/50 dark:bg-black/10">
          {[
            { id: 'font-serif', name: 'Serif' },
            { id: 'font-sans', name: 'Sans' },
            { id: 'font-mono', name: 'Mono' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFontFamily(f.id)}
              className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition ${
                fontFamily === f.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <span className={f.id}>{f.name}</span>
            </button>
          ))}
        </div>

        {/* Font Size */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-zinc-500">Size</span>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setFontSize(Math.max(12, fontSize - 1))}
              className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-750 rounded transition"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-xs font-bold w-6 text-center">{fontSize}px</span>
            <button 
              onClick={() => setFontSize(Math.min(32, fontSize + 1))}
              className="p-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-750 rounded transition"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Line Height */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-zinc-500">Line Height</span>
          <select
            value={lineHeight}
            onChange={(e) => setLineHeight(Number(e.target.value))}
            className="text-xs p-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-transparent"
          >
            <option value={1.3}>1.3 (Snug)</option>
            <option value={1.5}>1.5 (Standard)</option>
            <option value={1.65}>1.65 (Comfortable)</option>
            <option value={1.8}>1.8 (Relaxed)</option>
            <option value={2.0}>2.0 (Double)</option>
          </select>
        </div>

        {/* Letter Spacing */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-zinc-500">Spacing</span>
          <select
            value={letterSpacing}
            onChange={(e) => setLetterSpacing(e.target.value)}
            className="text-xs p-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-transparent"
          >
            <option value="tracking-tight">Tight</option>
            <option value="tracking-normal">Normal</option>
            <option value="tracking-wide">Wide</option>
            <option value="tracking-wider">Wider</option>
          </select>
        </div>

        {/* Page Width */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-zinc-500">Page Width</span>
          <select
            value={pageWidth}
            onChange={(e) => setPageWidth(Number(e.target.value))}
            className="text-xs p-1.5 rounded border border-zinc-200 dark:border-zinc-800 bg-transparent"
          >
            <option value={550}>550px (Narrow)</option>
            <option value={700}>700px (Medium)</option>
            <option value={850}>850px (Wide)</option>
            <option value={1000}>1000px (Extra Wide)</option>
          </select>
        </div>

        {/* Page Turn Acoustic Sound */}
        <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">Page Flip Sound</span>
            <span className="text-[10px] text-zinc-400">Authentic paper turning acoustics</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const nextMuted = !isFlipSoundMuted;
                setIsFlipSoundMuted(nextMuted);
                if (!nextMuted) {
                  playPageFlipSound(false, 0.85, 'forward');
                }
              }}
              className={`p-1.5 rounded-lg border transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold ${
                !isFlipSoundMuted
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border-zinc-200 dark:border-zinc-700'
              }`}
              title={isFlipSoundMuted ? "Unmute page turn sound" : "Mute page turn sound"}
            >
              {isFlipSoundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{!isFlipSoundMuted ? 'Enabled' : 'Muted'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
