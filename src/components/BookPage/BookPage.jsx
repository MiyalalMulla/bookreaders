import React, { useEffect, useRef, useState } from 'react';
import { useReader } from '../../stores/readerStore';
import * as pdfEngine from '../../engines/pdfEngine';

const scrollAncestorsToTop = (element) => {
  if (!element) return;
  element.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  element.scrollTop = 0;
  
  let parent = element.parentElement;
  while (parent) {
    const style = window.getComputedStyle(parent);
    const overflowY = style.overflowY || style.overflow || '';
    if (overflowY.includes('auto') || overflowY.includes('scroll') || parent.scrollTop > 0) {
      parent.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      parent.scrollTop = 0;
    }
    parent = parent.parentElement;
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
};

export default function BookPage({ pageNumber }) {
  const {
    pdfDoc,
    isAudioMode,
    sentences,
    currentSentenceIndex,
    selectNarratorSentence,
    
    fontFamily,
    fontSize,
    lineHeight,
    letterSpacing,
    pageWidth
  } = useReader();

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const activeSentenceRef = useRef(null);
  const [scale, setScale] = useState(1.4);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState(null);

  // Reset scroll on page or mode transitions
  useEffect(() => {
    if (containerRef.current) {
      scrollAncestorsToTop(containerRef.current);
    }
  }, [pageNumber, isAudioMode]);

  // Responsive canvas scale calculations
  useEffect(() => {
    if (isAudioMode || !pdfDoc) return;

    const calculateScale = () => {
      if (!containerRef.current || !canvasRef.current) return;
      
      const containerWidth = containerRef.current.clientWidth;
      const padding = 32;
      
      // Standard standard PDF width is ~600px. Adjust scale to fit container width.
      const targetScale = Math.max(0.8, (containerWidth - padding) / 600);
      setScale(targetScale);
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, [isAudioMode, pdfDoc, pageNumber]);

  // Canvas Render Action
  useEffect(() => {
    if (isAudioMode || !pdfDoc || !canvasRef.current) return;

    let renderTask = null;
    setIsRendering(true);
    setRenderError(null);

    const canvas = canvasRef.current;
    
    // Invoke pdfEngine page renderer
    const task = pdfEngine.renderPage(pdfDoc, pageNumber, canvas, scale);
    renderTask = task;

    task.promise.then((success) => {
      if (success) {
        setIsRendering(false);
        // Reset scroll position after the page has finished rendering to the canvas
        setTimeout(() => {
          if (containerRef.current) {
            scrollAncestorsToTop(containerRef.current);
          }
        }, 50);
      }
    }).catch((err) => {
      if (err.name !== 'RenderingCancelledException') {
        console.error('PDF Page render failure:', err);
        setRenderError(err.message || String(err));
        setIsRendering(false);
      }
    });

    return () => {
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, scale, isAudioMode]);

  // Center active sentence in viewport when narrator advances
  useEffect(() => {
    if (isAudioMode && activeSentenceRef.current) {
      activeSentenceRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  }, [currentSentenceIndex, isAudioMode]);

  // Reconstruct reflowed text block by paragraphs and sentences
  const renderTextReflow = () => {
    if (sentences.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center text-zinc-400">
          <p className="font-serif italic">This page does not contain selectable text.</p>
        </div>
      );
    }

    // Group sentences by paragraph index
    const paragraphsMap = {};
    sentences.forEach((s) => {
      if (!paragraphsMap[s.paragraphIndex]) {
        paragraphsMap[s.paragraphIndex] = [];
      }
      paragraphsMap[s.paragraphIndex].push(s);
    });

    return (
      <div 
        className={`mx-auto px-6 py-12 md:px-10 transition-all select-text duration-350 select-text ${fontFamily} ${letterSpacing}`}
        style={{ 
          maxWidth: `${pageWidth}px`,
          fontSize: `${fontSize}px`,
          lineHeight: lineHeight 
        }}
      >
        {Object.entries(paragraphsMap).map(([pIdx, paraSentences]) => {
          const isActiveParagraph = paraSentences.some(s => s.globalIndex === currentSentenceIndex);
          return (
            <p 
              key={pIdx} 
              className={`mb-6 transition duration-300 ${
                isActiveParagraph 
                  ? 'opacity-100 font-medium' 
                  : 'opacity-70 dark:opacity-60 hover:opacity-90'
              }`}
            >
              {paraSentences.map((s) => {
                const isActiveSentence = s.globalIndex === currentSentenceIndex;
                return (
                  <span
                    key={s.globalIndex}
                    ref={isActiveSentence ? activeSentenceRef : null}
                    onClick={() => selectNarratorSentence(s.globalIndex)}
                    className={`inline rounded px-1 cursor-pointer transition-all duration-300 ${
                      isActiveSentence 
                        ? 'bg-amber-200 dark:bg-amber-955 text-zinc-950 dark:text-zinc-50 border-b border-amber-400 shadow-sm font-bold scale-[1.01]' 
                        : 'hover:bg-zinc-200/50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    {s.text}{' '}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div 
      ref={containerRef}
      className="w-full flex items-start justify-center min-h-[400px] overflow-y-auto outline-none py-4"
    >
      {isAudioMode ? (
        <div className="w-full h-full max-h-[75vh] overflow-y-auto no-scrollbar pt-[28px] px-5 pb-10 sm:pt-12 sm:px-14 sm:pb-16">
          {renderTextReflow()}
        </div>
      ) : (
        <div className="relative flex flex-col items-center w-full">
          {isRendering && (
            <div className="absolute inset-0 bg-white/20 dark:bg-black/20 backdrop-blur-sm flex items-center justify-center rounded-lg z-10 transition">
              <span className="text-xs font-bold text-amber-500 animate-pulse">Rendering Page...</span>
            </div>
          )}
          
          {renderError ? (
            <div className="p-8 text-center bg-red-50 dark:bg-red-950/20 text-red-550 rounded-lg max-w-sm">
              <p className="font-serif font-bold mb-1.5">Page rendering failed</p>
              <p className="text-[11px] font-mono opacity-80 break-words">{renderError}</p>
            </div>
          ) : (
            <div className="book-page-canvas-wrapper w-full flex justify-center pt-[28px] px-5 pb-10 sm:pt-12 sm:px-14 sm:pb-16">
              <canvas 
                ref={canvasRef} 
                className="max-w-full rounded-md shadow-lg border border-black/10 dark:border-white/5 bg-white"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
