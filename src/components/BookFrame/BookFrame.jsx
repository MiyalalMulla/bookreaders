import React, { useState, useRef, useEffect } from 'react';
import { useReader } from '../../stores/readerStore';
import BookToolbar from '../BookToolbar/BookToolbar';
import BookPage from '../BookPage/BookPage';
import TableOfContents from '../TableOfContents/TableOfContents';
import ReadingSettings from '../ReadingSettings/ReadingSettings';
import LightingEffects from '../LightingEffects/LightingEffects';
import AmbientSound from '../AmbientSound/AmbientSound';
import AudioPlayer from '../AudioPlayer/AudioPlayer';
import { readingThemes } from '../../themes/readingThemes';
import { lightingPresets } from '../../themes/lightingPresets';
import { X, Sliders, Volume2, Sparkles, EyeOff } from 'lucide-react';
import RealisticBookView from './RealisticBookView';
import { isExtension } from '../../utils/runtime';

export default function BookFrame() {
  const {
    currentPage,
    totalPages,
    isTwoPageSpread,
    readingTheme,
    customThemeColors,
    lightingEffect,
    lightingIntensity,
    isAudioMode,
    nextPage,
    prevPage,
    isFocusMode,
    setIsFocusMode,
    showControlsInFocus,
    setShowControlsInFocus,
    isScanned,
    isFullscreen,
    layoutMode
  } = useReader();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const viewportRef = useRef(null);

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 768;

  // Sync scroll resets on page turns, fullscreen toggles, and focus mode
  useEffect(() => {
    const doReset = () => {
      if (viewportRef.current) {
        viewportRef.current.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        viewportRef.current.scrollTop = 0;
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };

    doReset();

    // Trigger a delayed scroll reset to ensure transition animation finishes and layout dimensions settle
    const timeoutId = setTimeout(doReset, 350);

    return () => clearTimeout(timeoutId);
  }, [currentPage, isFocusMode, showControlsInFocus, isFullscreen, isTwoPageSpread]);

  // On desktop, moving the mouse near the top of the viewport reveals the toolbar temporarily
  useEffect(() => {
    if (!isFocusMode) {
      setShowControlsInFocus(false);
      return;
    }

    let hideTimeout = null;

    const handleMouseMove = (e) => {
      // Reveal when mouse is within 60px of the top edge
      if (e.clientY < 60) {
        setShowControlsInFocus(true);
        if (hideTimeout) clearTimeout(hideTimeout);
        hideTimeout = setTimeout(() => {
          setShowControlsInFocus(false);
        }, 3000); // auto-hide after 3 seconds of inactivity
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (hideTimeout) clearTimeout(hideTimeout);
    };
  }, [isFocusMode, setShowControlsInFocus]);

  // Auto-hide bottom audio player bar and reveal on hover near bottom
  const [isBottomAudioHovered, setIsBottomAudioHovered] = useState(false);

  useEffect(() => {
    if (!isAudioMode) {
      setIsBottomAudioHovered(false);
      return;
    }

    let hideTimer = null;

    const handleMouseMove = (e) => {
      // Reveal when cursor is within bottom 90px of viewport
      if (e.clientY >= window.innerHeight - 90) {
        setIsBottomAudioHovered(true);
        if (hideTimer) clearTimeout(hideTimer);
      } else {
        const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
        const isInteracting = activeTag === 'select' || activeTag === 'input';
        if (!isInteracting) {
          if (hideTimer) clearTimeout(hideTimer);
          hideTimer = setTimeout(() => {
            setIsBottomAudioHovered(false);
          }, 350);
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [isAudioMode]);
  
  // Mobile UI Tab view in Atmosphere Sheet
  const [mobileSettingsTab, setMobileSettingsTab] = useState('text'); // 'text', 'light', 'sound'

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Swipe Gestures for Mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.changedTouches[0].screenX;
  };

  const handleTouchEnd = (e) => {
    touchEndX.current = e.changedTouches[0].screenX;
    handleSwipe();
  };

  const handleSwipe = () => {
    const diff = touchStartX.current - touchEndX.current;
    const threshold = 60;
    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        nextPage();
      } else {
        prevPage();
      }
    }
  };

  // Click page margins to turn pages, or tap center to toggle controls on mobile
  const handleMainContentClick = (e) => {
    const screenWidth = window.innerWidth;
    const clickX = e.clientX;
    
    // If click is in outer 15% edges, navigate page. Otherwise toggle focus/controls
    if (clickX < screenWidth * 0.15) {
      prevPage();
    } else if (clickX > screenWidth * 0.85) {
      nextPage();
    } else {
      if (isFocusMode) {
        setShowControlsInFocus(!showControlsInFocus);
      } else {
        // Toggle Focus mode on center tap
        setIsFocusMode(!isFocusMode);
      }
    }
  };

  const themeClass = readingThemes[readingTheme] || readingThemes['paper'];
  const lightingPreset = lightingPresets[lightingEffect] || lightingPresets['none'];

  // Apply custom theme colors if active, and lighting surrounding background if present
  const outerBgStyle = {
    ...(readingTheme === 'custom' 
      ? { background: customThemeColors.bg, color: customThemeColors.text } 
      : {}),
    ...(lightingPreset.surroundingBackground 
      ? { background: lightingPreset.surroundingBackground } 
      : {})
  };

  const pageBgStyle = {
    ...(readingTheme === 'custom' 
      ? { background: customThemeColors.pageBg, color: customThemeColors.text } 
      : {}),
    ...(readingTheme === 'readingLamp'
      ? { boxShadow: 'inset 0 0 120px 40px rgba(0, 0, 0, 0.04), 0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }
      : {})
  };

  const selectionColor = readingTheme === 'custom' 
    ? customThemeColors.selection 
    : themeClass.selection;

  return (
    <div 
      className={`relative w-full h-full min-h-screen flex flex-col overflow-hidden z-0 select-none transition-colors duration-200 ease-out ${
        readingTheme !== 'custom' ? themeClass.bg : ''
      }`}
      style={outerBgStyle}
    >
      {/* Selection color stylesheet injector */}
      <style>{`
        ::selection {
          background-color: ${selectionColor || 'rgba(251,191,36,0.35)'} !important;
          color: inherit !important;
        }
      `}</style>

      {/* ATMOSPHERIC LIGHTING GLOW LAYER (Rendered behind the book page) */}
      {lightingEffect !== 'none' && (
        <div 
          className={`absolute inset-0 pointer-events-none z-0 ${lightingPreset.overlayClass}`}
          style={{
            background: lightingPreset.gradient,
            opacity: lightingIntensity / 100
          }}
        />
      )}

      {/* TOP HEADER CONTROLS */}
      <BookToolbar 
        onToggleSidebar={() => {
          setIsSidebarOpen(!isSidebarOpen);
          setIsSettingsOpen(false);
        }}
        onToggleSettings={() => {
          setIsSettingsOpen(!isSettingsOpen);
          setIsSidebarOpen(false);
        }}
        isSidebarOpen={isSidebarOpen}
        isSettingsOpen={isSettingsOpen}
      />

      {/* MAIN VIEWPORT LAYOUT */}
      <main 
        className="flex-1 flex relative overflow-hidden z-10 w-full"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        
        {/* Mobile Backdrop for Sidebar Drawer */}
        {isSidebarOpen && isMobile && (
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* LEFT SIDEBAR DRAWER (Table of Contents / Bookmarks / Search) */}
        {isSidebarOpen && (
          <div className="absolute md:relative left-0 top-0 h-full z-40 transition-transform duration-300">
            <TableOfContents />
          </div>
        )}

        {/* CENTERED BOOK CONTENT OR REALISTIC BOOK VIEW */}
        {layoutMode === 'realisticBook' && !isMobile ? (
          <RealisticBookView />
        ) : (
          <div 
            ref={viewportRef}
            onClick={handleMainContentClick}
            className="flex-1 flex items-start justify-center p-4 md:p-8 cursor-pointer select-text overflow-y-auto"
          >
            {isScanned && !isAudioMode && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-amber-500/90 text-white rounded-lg text-xs font-semibold shadow-md pointer-events-none z-30 transition">
                Scanned Book: AudioBook Mode & text searches are disabled
              </div>
            )}

            <div className="w-full flex flex-col items-center gap-8 max-w-7xl relative">
              <div className="w-full flex justify-center gap-8 relative">
                {/* Single page or two-page spread renders */}
                {isTwoPageSpread && !isAudioMode ? (
                  <>
                    {/* Left Page */}
                    <div 
                      className={`w-1/2 max-w-[550px] p-6 rounded-2xl shadow-lg border border-black/5 dark:border-white/5 transition-colors duration-200 ease-out ${
                        readingTheme !== 'custom' ? `${themeClass.pageBg} ${themeClass.text}` : ''
                      }`}
                      style={pageBgStyle}
                      onClick={(e) => e.stopPropagation()} // stop focus toggles on sheet clicks
                    >
                      <BookPage pageNumber={currentPage} />
                    </div>
                    {/* Right Page */}
                    {currentPage + 1 <= totalPages && (
                      <div 
                        className={`w-1/2 max-w-[550px] p-6 rounded-2xl shadow-lg border border-black/5 dark:border-white/5 transition-colors duration-200 ease-out ${
                          readingTheme !== 'custom' ? `${themeClass.pageBg} ${themeClass.text}` : ''
                        }`}
                        style={pageBgStyle}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <BookPage pageNumber={currentPage + 1} />
                      </div>
                    )}
                  </>
                ) : (
                  /* Centered Standard Page Layout */
                  <div 
                    className={`w-full p-4 md:p-8 rounded-2xl shadow-lg border border-black/5 dark:border-white/5 transition-colors duration-200 ease-out ${
                      readingTheme !== 'custom' ? `${themeClass.pageBg} ${themeClass.text}` : ''
                    }`}
                    style={{
                      ...pageBgStyle,
                      maxWidth: isAudioMode ? '100%' : `${readingThemes[readingTheme]?.pageWidth || 750}px`
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <BookPage pageNumber={currentPage} />
                  </div>
                )}

                {/* Page-top lighting glow overlay */}
                {lightingEffect !== 'none' && (
                  <div 
                    className={`absolute inset-0 pointer-events-none z-20 rounded-2xl ${lightingPreset.overlayClass}`}
                    style={{
                      background: lightingPreset.gradient,
                      opacity: lightingIntensity / 100
                    }}
                  />
                )}
              </div>

              {/* Natural Reading Boundary Ad Slot (Cleanly placed at the bottom, outside canvas, hidden in Focus Mode & Extension) */}
              {!isFocusMode && !isExtension && (
                <div 
                  className="w-full max-w-2xl mt-8 mb-4 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/20 dark:bg-zinc-900/10 p-4 flex flex-col items-center justify-center text-center select-none"
                  style={{ minHeight: '80px' }}
                  aria-label="Natural Reading Boundary Ad Space"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-[9.5px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                    ADVERTISEMENT
                  </span>
                  <span className="text-[9px] text-zinc-400/80 dark:text-zinc-500/80">
                    Natural Reading Boundary Placement
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* RIGHT SIDEBAR DRAWER - DESKTOP UNIFIED SETTINGS */}
        {isSettingsOpen && (
          <div className="hidden md:block h-full w-80 bg-white dark:bg-[#1c1c1e] border-l border-zinc-200 dark:border-zinc-850 p-5 overflow-y-auto no-scrollbar z-40">
            <div className="flex justify-between items-center pb-3 border-b border-zinc-150 dark:border-zinc-800 mb-5">
              <h3 className="font-serif font-bold text-base text-zinc-950 dark:text-white">Atmosphere Settings</h3>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 text-zinc-400 hover:text-zinc-650 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-850"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6">
              <ReadingSettings />
              <div className="border-t border-zinc-150 dark:border-zinc-850 pt-5">
                <LightingEffects />
              </div>
              <div className="border-t border-zinc-150 dark:border-zinc-850 pt-5">
                <AmbientSound />
              </div>
            </div>
          </div>
        )}

        {/* Mobile Backdrop for Settings Drawer Sheet */}
        {isSettingsOpen && isMobile && (
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 md:hidden"
            onClick={() => setIsSettingsOpen(false)}
          />
        )}

        {/* MOBILE ATMOSPHERE DRAWER PANEL (Collapsed Sheet) */}
        {isSettingsOpen && (
          <div className="md:hidden absolute bottom-0 left-0 right-0 max-h-[70vh] bg-white dark:bg-[#1a1a1e] rounded-t-2xl shadow-2xl z-50 flex flex-col border-t border-zinc-200 dark:border-zinc-850">
            
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-zinc-150 dark:border-zinc-850">
              <span className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-50">Atmosphere Sheet</span>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-550"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Sub Tabs */}
            <div className="flex border-b border-zinc-100 dark:border-zinc-850 bg-zinc-50 dark:bg-black/5 text-xs font-semibold">
              <button 
                onClick={() => setMobileSettingsTab('text')}
                className={`flex-1 py-3 text-center flex items-center justify-center gap-1.5 ${
                  mobileSettingsTab === 'text' ? 'text-amber-500 border-b-2 border-amber-500 bg-white dark:bg-[#1a1a1e]' : 'text-zinc-500'
                }`}
              >
                <Sliders className="h-3.5 w-3.5" />
                Text & Style
              </button>
              <button 
                onClick={() => setMobileSettingsTab('light')}
                className={`flex-1 py-3 text-center flex items-center justify-center gap-1.5 ${
                  mobileSettingsTab === 'light' ? 'text-amber-500 border-b-2 border-amber-500 bg-white dark:bg-[#1a1a1e]' : 'text-zinc-500'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Lighting
              </button>
              <button 
                onClick={() => setMobileSettingsTab('sound')}
                className={`flex-1 py-3 text-center flex items-center justify-center gap-1.5 ${
                  mobileSettingsTab === 'sound' ? 'text-amber-500 border-b-2 border-amber-500 bg-white dark:bg-[#1a1a1e]' : 'text-zinc-500'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                Sounds
              </button>
            </div>

            {/* Scrollable Contents */}
            <div className="flex-1 overflow-y-auto p-5 no-scrollbar max-h-[50vh]">
              {mobileSettingsTab === 'text' && <ReadingSettings />}
              {mobileSettingsTab === 'light' && <LightingEffects />}
              {mobileSettingsTab === 'sound' && <AmbientSound />}
            </div>

          </div>
        )}

      </main>

      {/* AUTO-HIDING COLLAPSIBLE NARRATOR & ATMOSPHERE BOTTOM PLAYER BAR */}
      {isAudioMode && (
        <div 
          className="fixed bottom-0 left-0 right-0 z-50 pointer-events-auto"
          onMouseEnter={() => setIsBottomAudioHovered(true)}
          onMouseLeave={() => setIsBottomAudioHovered(false)}
        >
          {/* Flush Bottom Tab Indicator (Docked at the very bottom edge of screen, zero book overlap) */}
          <div className={`flex justify-center transition-all duration-300 ${
            isBottomAudioHovered ? 'opacity-0 translate-y-full pointer-events-none' : 'opacity-90 translate-y-0'
          }`}>
            <button
              onClick={() => setIsBottomAudioHovered(true)}
              className="flex items-center gap-2 px-4 py-1 bg-white/95 dark:bg-zinc-850/95 backdrop-blur-md border border-b-0 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-t-xl rounded-b-none shadow-md text-[11px] font-bold cursor-pointer hover:border-amber-500 hover:text-[#f5891f] transition"
              title="Hover to show narration controls"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#f5891f] animate-pulse" />
              <span>Narration Controls</span>
            </button>
          </div>

          {/* Full Audio Player Bar (Slides up smoothly on hover / focus) */}
          <div className={`transition-all duration-300 ease-out transform shadow-2xl ${
            isBottomAudioHovered 
              ? 'translate-y-0 opacity-100 pointer-events-auto' 
              : 'translate-y-full opacity-0 pointer-events-none'
          }`}>
            <AudioPlayer />
          </div>
        </div>
      )}

      {/* Focus Mode Exit Floating Button */}
      {isFocusMode && (
        <button
          onClick={() => setIsFocusMode(false)}
          className="fixed top-4 right-4 z-50 p-2.5 bg-black/30 hover:bg-black/80 dark:bg-white/10 dark:hover:bg-white/20 text-zinc-150 hover:text-white rounded-xl shadow-lg border border-white/5 dark:border-white/10 backdrop-blur transition-opacity duration-200 opacity-40 hover:opacity-100 focus-visible:opacity-100 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
          aria-label="Exit focus mode"
          title="Exit focus mode (Esc)"
        >
          <EyeOff className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
