import React, { useEffect, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { useReader } from '../../stores/readerStore';
import * as pdfEngine from '../../engines/pdfEngine';
import { playPageFlipSound } from '../../engines/ambientSoundEngine';
import { ChevronLeft, ChevronRight, AlertCircle, Volume2, VolumeX } from 'lucide-react';

// Wrapper for individual pages (ForwardRef is required by react-pageflip)
const RealisticBookPage = React.forwardRef(({ pageNumber, pdfDoc, isActive }, ref) => {
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState(null);
  const [hasRenderedOnce, setHasRenderedOnce] = useState(false);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    // Lazy load: Only render page canvas if page is active (current spread +/- 2 pages)
    if (!isActive) {
      // Clean up active rendering if it goes out of view
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
      setIsRendering(false);
      return;
    }

    // Skip if already successfully rendered
    if (hasRenderedOnce) return;

    let isCancelled = false;
    setIsRendering(true);
    setRenderError(null);

    const canvas = canvasRef.current;
    
    // Render at a high quality fixed scale (1.3x) for clean text readability
    const task = pdfEngine.renderPage(pdfDoc, pageNumber, canvas, 1.3);
    renderTaskRef.current = task;

    task.promise.then((success) => {
      if (success && !isCancelled) {
        setIsRendering(false);
        setHasRenderedOnce(true);
      }
    }).catch((e) => {
      if (e.name !== 'RenderingCancelledException' && !isCancelled) {
        console.error(`RealisticBookPage render error (Page ${pageNumber}):`, e);
        setRenderError(e.message || 'Render failed');
        setIsRendering(false);
      }
    });

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, pageNumber, isActive, hasRenderedOnce]);

  return (
    <div 
      className="realistic-page-sheet w-full h-full bg-[#fcf9f2] flex flex-col items-center justify-center relative overflow-hidden select-none"
      ref={ref}
      style={{
        boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.03)'
      }}
    >
      {/* Canvas container for the PDF page */}
      <canvas 
        ref={canvasRef} 
        className={`max-w-full max-h-full object-contain ${
          hasRenderedOnce ? 'opacity-100' : 'opacity-0'
        } transition-opacity duration-200`} 
      />

      {/* Loading overlay for the individual page draw */}
      {isRendering && !hasRenderedOnce && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#fcf9f2] z-10">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Render error fallback */}
      {renderError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#fcf9f2] text-red-500 text-xs p-4 text-center z-10 gap-1">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <span>Failed to render page {pageNumber}</span>
        </div>
      )}

      {/* Empty page background placeholder if not loaded yet */}
      {!hasRenderedOnce && !isRendering && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#fcf9f2] text-zinc-350 text-[11px] font-medium font-serif opacity-40">
          Page {pageNumber}
        </div>
      )}
      
      {/* Subtle corner page shadow for depth */}
      <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none bg-gradient-to-bl from-black/5 to-transparent" />
      <div className="absolute bottom-0 right-0 w-8 h-8 pointer-events-none bg-gradient-to-tl from-black/5 to-transparent" />
    </div>
  );
});

export default function RealisticBookView() {
  const {
    currentPage,
    goToPage,
    totalPages,
    isFlipSoundMuted,
    setIsFlipSoundMuted,
    isScanned,
    pdfDoc,
    layoutMode,
    setLayoutMode
  } = useReader();

  const flipBookRef = useRef(null);
  const [activePageIndex, setActivePageIndex] = useState(currentPage - 1);

  // Dynamic responsive dimensions for widescreen, desktop, zoom (125%, 150%) and mobile
  const getOptimalDimensions = () => {
    if (typeof window === 'undefined') return { width: 500, height: 680, isPortrait: false };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isPortrait = vw < 900;

    // Available vertical space for the book, accounting for header, navigation buttons & margins
    const availableHeight = Math.max(vh - 170, 320);

    if (isPortrait) {
      // Single page portrait mode for mobile / narrow tablets
      const targetHeight = Math.min(availableHeight, 680);
      const targetWidth = Math.min(Math.round(targetHeight * 0.70), vw - 36);
      return { width: targetWidth, height: targetHeight, isPortrait: true };
    } else {
      // Full 2-page landscape open book spread for desktop, fullscreen & zoomed screens
      const targetHeight = Math.min(availableHeight, 740);
      const maxPageWidth = Math.floor((vw - 80) / 2);
      const targetWidth = Math.min(Math.round(targetHeight * 0.70), maxPageWidth, 540);
      return { width: targetWidth, height: targetHeight, isPortrait: false };
    }
  };

  const [dimensions, setDimensions] = useState(getOptimalDimensions);

  useEffect(() => {
    const handleResize = () => {
      setDimensions(getOptimalDimensions());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isFlipSoundMutedRef = useRef(isFlipSoundMuted);
  isFlipSoundMutedRef.current = isFlipSoundMuted;

  // Listen to keyboard arrow presses when in book view
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!flipBookRef.current) return;
      const pageFlipObj = flipBookRef.current.pageFlip();
      if (!pageFlipObj) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        playPageFlipSound(isFlipSoundMutedRef.current, 0.85, 'forward');
        pageFlipObj.flipNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        playPageFlipSound(isFlipSoundMutedRef.current, 0.85, 'backward');
        pageFlipObj.flipPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync index to readerStore state when page flips
  const onFlip = (e) => {
    const newIndex = e.data;
    const isForward = newIndex >= activePageIndex;
    setActivePageIndex(newIndex);
    
    // Page index corresponds to cover index (0-indexed)
    const resolvedPage = newIndex + 1;
    if (resolvedPage !== currentPage && resolvedPage <= totalPages) {
      goToPage(resolvedPage, true);
    }
    // Also triggers for manual drag-turns (debounced so button clicks won't duplicate)
    playPageFlipSound(isFlipSoundMuted, 0.85, isForward ? 'forward' : 'backward');
  };

  // Sync programmatic page switches (e.g. from table of contents) to flipbook
  useEffect(() => {
    if (flipBookRef.current) {
      const pageFlipObj = flipBookRef.current.pageFlip();
      if (pageFlipObj && pageFlipObj.getCurrentPageIndex() !== currentPage - 1) {
        pageFlipObj.turnToPage(currentPage - 1);
      }
    }
  }, [currentPage]);

  // Next and Prev handlers with instant 0ms click feedback
  const flipNext = () => {
    if (flipBookRef.current) {
      playPageFlipSound(isFlipSoundMuted, 0.85, 'forward');
      flipBookRef.current.pageFlip().flipNext();
    }
  };

  const flipPrev = () => {
    if (flipBookRef.current) {
      playPageFlipSound(isFlipSoundMuted, 0.85, 'backward');
      flipBookRef.current.pageFlip().flipPrev();
    }
  };

  // Generate array of page indices [1, 2, ..., totalPages]
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="realistic-book-container w-full flex-1 flex flex-col items-center justify-center px-4 py-2 pb-10 md:px-8 relative select-none">
      
      {/* Atmospheric Desk Surface Background Overlay */}
      <div 
        className="absolute inset-0 -z-10" 
        style={{
          background: 'radial-gradient(circle, #ebe6db 0%, #c4bfae 100%)',
          boxShadow: 'inset 0 0 100px rgba(0, 0, 0, 0.08)'
        }}
      />

      {/* Helpful banner for Scanned PDF file support constraints */}
      {isScanned && (
        <div className="mb-2 px-3.5 py-1 bg-amber-500/10 text-amber-800 text-[11px] font-semibold rounded-full border border-amber-500/20 flex items-center gap-1.5 shadow-sm">
          <AlertCircle className="w-3 h-3" />
          <span>Realistic Book Mode: PDF Page Selection Only</span>
        </div>
      )}

      {/* Realistic Book Outer Hardcover Binding Backdrop */}
      <div className="relative p-2 md:p-2.5 rounded-[6px] shadow-2xl bg-[#2b1f14] border border-black/35 flex items-center justify-center">
        {/* Soft Leather Cover Corner Accents */}
        <div className="absolute inset-0 rounded-[6px] pointer-events-none border-[3px] border-[#3e2e1f] opacity-80" />
        
        {/* The Open Flipbook */}
        {pdfDoc && (
          <div className="relative bg-[#fcf9f2]">
            <HTMLFlipBook
              key={`${dimensions.width}-${dimensions.height}`}
              width={dimensions.width}
              height={dimensions.height}
              size="fixed"
              minWidth={240}
              maxWidth={750}
              minHeight={320}
              maxHeight={950}
              maxShadowOpacity={0.4}
              showCover={true}
              flippingTime={800}
              usePortrait={dimensions.isPortrait}
              mobileScrollSupport={true}
              onFlip={onFlip}
              ref={flipBookRef}
              className="realistic-flipbook-element shadow-2xl"
            >
              {pageNumbers.map((pageNum) => {
                // Determine if page is in range to render canvas (current spread +/- 3 pages + first 2 pages)
                const isPageActive = Math.abs(pageNum - currentPage) <= 3 || pageNum <= 2;
                return (
                  <RealisticBookPage
                    key={pageNum}
                    pageNumber={pageNum}
                    pdfDoc={pdfDoc}
                    isActive={isPageActive}
                  />
                );
              })}
            </HTMLFlipBook>

            {/* open book center gutter shadow (vertical spine crease simulation - only in 2-page landscape mode) */}
            {!dimensions.isPortrait && activePageIndex > 0 && activePageIndex < totalPages - 1 && (
              <div 
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[34px] pointer-events-none z-30"
                style={{
                  background: 'linear-gradient(to right, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.03) 35%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.03) 65%, rgba(0,0,0,0.16) 100%)'
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Navigation control row */}
      <div className="flex items-center justify-center gap-3 sm:gap-5 mt-3 sm:mt-4 relative z-10">
        
        {/* Left Page Turn Trigger Button */}
        <button
          onClick={flipPrev}
          disabled={activePageIndex === 0}
          className="p-2.5 sm:p-3 rounded-full border bg-white dark:bg-zinc-850 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 shadow-md transition cursor-pointer hover:border-amber-500 hover:text-amber-600 disabled:opacity-30 disabled:hover:border-zinc-200 disabled:hover:text-zinc-700 disabled:cursor-not-allowed"
          title="Previous Page"
        >
          <ChevronLeft className="w-4.5 h-4.5" />
        </button>

        {/* Dynamic page count details */}
        <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 tracking-wider">
          PAGE {currentPage} / {totalPages}
        </span>

        {/* Right Page Turn Trigger Button */}
        <button
          onClick={flipNext}
          disabled={activePageIndex >= totalPages - 1}
          className="p-2.5 sm:p-3 rounded-full border bg-white dark:bg-zinc-850 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 shadow-md transition cursor-pointer hover:border-amber-500 hover:text-amber-600 disabled:opacity-30 disabled:hover:border-zinc-200 disabled:hover:text-zinc-700 disabled:cursor-not-allowed"
          title="Next Page"
        >
          <ChevronRight className="w-4.5 h-4.5" />
        </button>

        {/* Page Turn Sound Mute / Unmute Toggle Button */}
        <button
          onClick={() => {
            const nextMuted = !isFlipSoundMuted;
            setIsFlipSoundMuted(nextMuted);
            if (!nextMuted) {
              playPageFlipSound(false, 0.9); // play a quick preview sound when unmuting
            }
          }}
          className={`p-2.5 sm:p-3 rounded-full border transition shadow-md cursor-pointer ${
            isFlipSoundMuted
              ? 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-400 dark:text-zinc-500 hover:border-zinc-400'
              : 'bg-white dark:bg-zinc-850 border-zinc-200 dark:border-zinc-700 text-[#f5891f] hover:border-amber-500 hover:text-amber-600'
          }`}
          title={isFlipSoundMuted ? "Unmute page turn sound" : "Mute page turn sound"}
          aria-label={isFlipSoundMuted ? "Unmute page turn sound" : "Mute page turn sound"}
        >
          {isFlipSoundMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5" />}
        </button>

      </div>
    </div>
  );
}
