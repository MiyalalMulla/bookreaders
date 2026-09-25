import React from 'react';
import { useReader } from '../../stores/readerStore';
import { 
  ArrowLeft, Menu, Settings, Maximize2, Minimize2, 
  Bookmark, ChevronLeft, ChevronRight, Eye, EyeOff,
  Headphones, Columns, BookOpen 
} from 'lucide-react';

export default function BookToolbar({ 
  onToggleSidebar, 
  onToggleSettings, 
  isSidebarOpen, 
  isSettingsOpen 
}) {
  const {
    currentBook,
    currentPage,
    totalPages,
    readingPercentage,
    isTwoPageSpread,
    setIsTwoPageSpread,
    bookmarks,
    toggleBookmark,
    closeBook,
    goToPage,
    nextPage,
    prevPage,
    isFullscreen,
    toggleFullscreen,
    isFocusMode,
    setIsFocusMode,
    showControlsInFocus,
    isAudioMode,
    setIsAudioMode,
    isScanned,
    layoutMode,
    setLayoutMode
  } = useReader();

  const hideControls = isFocusMode && !showControlsInFocus;

  const isBookmarked = bookmarks.includes(currentPage);

  const handleProgressSliderChange = (e) => {
    goToPage(Number(e.target.value));
  };

  return (
    <>
      {/* 1. TOP HEADER (Hide in focus mode, unless hovered/interacted) */}
      <header className={`w-full flex items-center justify-between px-4 border-b border-zinc-200 dark:border-zinc-850 bg-white/95 dark:bg-[#1a1a1e]/95 backdrop-blur-md transition-all duration-300 ${
        hideControls 
          ? '-translate-y-full opacity-0 pointer-events-none max-h-0 py-0 border-b-0 overflow-hidden' 
          : 'translate-y-0 opacity-100 max-h-16 py-2'
      }`}>
        {/* Left Side: Back & Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={closeBook}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-zinc-650 dark:text-zinc-400 transition cursor-pointer"
            title="Return to Library"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          
          <h2 className="font-serif font-bold text-sm md:text-base text-zinc-900 dark:text-zinc-100 truncate max-w-[150px] sm:max-w-[300px] md:max-w-[450px]">
            {currentBook?.name || 'Reading'}
          </h2>
        </div>

        {/* Right Side: Action Controls */}
        <div className="flex items-center gap-1.5">
          {/* Table of Contents / Search Sidebar Toggle */}
          <button
            onClick={onToggleSidebar}
            className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition cursor-pointer ${
              isSidebarOpen
                ? 'bg-amber-500/10 text-amber-500'
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350'
            }`}
            title="Table of Contents & Bookmarks"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Audiobook Mode Toggle */}
          {!isScanned && (
            <button
              onClick={() => setIsAudioMode(!isAudioMode)}
              className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition cursor-pointer ${
                isAudioMode
                  ? 'bg-amber-500/10 text-amber-500 animate-pulse'
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350'
              }`}
              title="Toggle Audiobook Mode"
            >
              <Headphones className="h-5 w-5" />
            </button>
          )}

          {/* Realistic Book Mode Toggle (Desktop only) */}
          <button
            onClick={() => setLayoutMode(layoutMode === 'scroll' ? 'realisticBook' : 'scroll')}
            className={`hidden md:inline-flex p-2.5 min-w-[44px] min-h-[44px] items-center justify-center rounded-xl transition cursor-pointer ${
              layoutMode === 'realisticBook'
                ? 'bg-amber-500/10 text-amber-500'
                : 'hover:bg-zinc-150 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350'
            }`}
            title={layoutMode === 'scroll' ? "Switch to Realistic Book View" : "Switch to Continuous Scroll View"}
          >
            {layoutMode === 'scroll' ? <BookOpen className="h-5 w-5" /> : <Columns className="h-5 w-5" />}
          </button>

          {/* Bookmark Current Page (Hidden on Mobile) */}
          <button
            onClick={toggleBookmark}
            className={`hidden sm:inline-flex p-2.5 min-w-[44px] min-h-[44px] items-center justify-center rounded-xl transition cursor-pointer ${
              isBookmarked
                ? 'text-amber-500 hover:text-amber-600'
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350'
            }`}
            title={isBookmarked ? "Remove Bookmark" : "Bookmark Page"}
          >
            <Bookmark className={`h-5 w-5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          {/* Focus Mode Toggle (Hidden on Mobile) */}
          <button
            onClick={() => setIsFocusMode(!isFocusMode)}
            className={`hidden sm:inline-flex p-2.5 min-w-[44px] min-h-[44px] items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition cursor-pointer ${
              isFocusMode ? 'bg-amber-500/10 text-amber-500' : 'text-zinc-650 dark:text-zinc-350'
            }`}
            title={isFocusMode ? "Exit Focus Mode" : "Focus Mode (Distraction-Free)"}
            aria-label={isFocusMode ? "Exit Focus Mode" : "Focus Mode"}
          >
            {isFocusMode ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl text-zinc-650 dark:text-zinc-350 transition hidden md:flex cursor-pointer"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </button>

          {/* Unified Settings Drawer Toggle */}
          <button
            onClick={onToggleSettings}
            className={`p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition cursor-pointer ${
              isSettingsOpen
                ? 'bg-amber-500/10 text-amber-500'
                : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-350'
            }`}
            title="Themes, Typography & Atmosphere"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* 2. BOTTOM FOOTER (Hide in focus mode, unless hovered/interacted) */}
      <footer className={`w-full border-t border-zinc-200 dark:border-zinc-850 bg-white/95 dark:bg-[#1a1a1e]/95 backdrop-blur-md px-4 flex items-center justify-between gap-4 transition-all duration-300 ${
        hideControls 
          ? 'translate-y-full opacity-0 pointer-events-none max-h-0 py-0 border-t-0 overflow-hidden' 
          : 'translate-y-0 opacity-100 max-h-24 py-3'
      }`}>
        
        {/* Left: Previous Button */}
        <button
          onClick={prevPage}
          disabled={currentPage === 1}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold rounded-lg text-zinc-600 dark:text-zinc-400 disabled:opacity-40 disabled:hover:bg-transparent transition cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Center: Progress Slider & Stats */}
        <div className="flex-1 flex flex-col items-center gap-1 max-w-lg md:max-w-xl">
          <div className="w-full flex items-center gap-3">
            <input
              type="range"
              min="1"
              max={totalPages || 1}
              value={currentPage}
              onChange={handleProgressSliderChange}
              className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>
          <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-zinc-450 dark:text-zinc-500">
            <span>Page {currentPage} of {totalPages}</span>
            <span>•</span>
            <span>{readingPercentage}% Read</span>
          </div>
        </div>

        {/* Right: Next Button & Layout Toggle */}
        <div className="flex items-center gap-2">
          {/* Continuous Scroll vs Realistic Book Toggle (Desktop only) */}
          <button
            onClick={() => setLayoutMode(layoutMode === 'scroll' ? 'realisticBook' : 'scroll')}
            className={`p-1.5 rounded-lg border hidden md:block transition cursor-pointer ${
              layoutMode === 'realisticBook'
                ? 'bg-amber-500/10 text-[#f5891f] border-amber-500/30'
                : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400'
            }`}
            title={layoutMode === 'scroll' ? "Switch to Realistic Book View" : "Switch to Continuous Scroll View"}
          >
            {layoutMode === 'scroll' ? <BookOpen className="h-4 w-4" /> : <Columns className="h-4 w-4" />}
          </button>

          {/* Two-Page Spread Toggle (Desktop only) */}
          {layoutMode === 'scroll' && (
            <button
              onClick={() => setIsTwoPageSpread(!isTwoPageSpread)}
              className={`p-1.5 rounded-lg border hidden md:block transition cursor-pointer ${
                isTwoPageSpread
                  ? 'bg-amber-500/10 text-[#f5891f] border-amber-500/30'
                  : 'border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400'
              }`}
              title="Two-Page Spread (Desktop Layout)"
            >
              <Columns className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={nextPage}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold rounded-lg text-zinc-600 dark:text-zinc-400 disabled:opacity-40 disabled:hover:bg-transparent transition cursor-pointer"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

      </footer>
    </>
  );
}
