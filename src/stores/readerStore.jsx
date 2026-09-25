import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import * as pdfEngine from '../engines/pdfEngine';
import * as readingEngine from '../engines/readingEngine';
import * as textEngine from '../engines/textEngine';
import * as audioEngine from '../engines/audioEngine';
import * as ambientSoundEngine from '../engines/ambientSoundEngine';
import { getRecommendedLighting } from '../engines/lightingEngine';
import { defaultFontSettings } from '../themes/readingThemes';

const ReaderContext = createContext(null);

export const useReader = () => {
  const context = useContext(ReaderContext);
  if (!context) throw new Error('useReader must be used within a ReaderProvider');
  return context;
};

const getFriendlyPdfError = (err) => {
  const errName = err?.name || err?.message || '';
  
  if (errName.includes('PasswordException')) {
    return "This PDF is password-protected and can't be opened yet.";
  }
  if (errName.includes('InvalidPDFException')) {
    return "This file doesn't look like a valid PDF.";
  }
  if (errName.includes('MissingPDFException') || errName.includes('UnexpectedResponseException')) {
    return "The book file couldn't be loaded. Please try uploading it again.";
  }
  
  return `Failed to open book: ${err?.message || 'Unknown error'}. Please verify the file is a valid, uncorrupted PDF.`;
};

export const ReaderProvider = ({ children }) => {
  // Library & Active Book
  const [booksList, setBooksList] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [currentBook, setCurrentBook] = useState(null); // Metadata of current book
  const [pdfDoc, setPdfDoc] = useState(null); // PDF.js Doc Instance
  const [isBookLoading, setIsBookLoading] = useState(false);
  const [bookError, setBookError] = useState(null);
  
  // Scanned Book Flag
  const [isScanned, setIsScanned] = useState(false);
  
  // Page Navigation
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [readingPercentage, setReadingPercentage] = useState(0);
  const [isTwoPageSpread, setIsTwoPageSpread] = useState(false);
  
  // Table of Contents & Bookmarks
  const [outline, setOutline] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [activeSidebarTab, setActiveSidebarTab] = useState(null); // 'toc', 'bookmarks', 'search', null
  
  // Extracted Text & Layout Content
  const [pageText, setPageText] = useState('');
  const [paragraphs, setParagraphs] = useState([]);
  const [sentences, setSentences] = useState([]); // Chunks for TTS highlighting
  
  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(-1);
  const [isSearching, setIsSearching] = useState(false);

  // Focus & View Mode
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [showControlsInFocus, setShowControlsInFocus] = useState(false);

  useEffect(() => {
    if (!isFocusMode) {
      setShowControlsInFocus(false);
    }
  }, [isFocusMode]);
  
  // Typography settings (loaded from settings / default)
  const [fontFamily, setFontFamily] = useState(defaultFontSettings.fontFamily);
  const [fontSize, setFontSize] = useState(defaultFontSettings.fontSize);
  const [lineHeight, setLineHeight] = useState(defaultFontSettings.lineHeight);
  const [pageWidth, setPageWidth] = useState(defaultFontSettings.pageWidth);
  const [letterSpacing, setLetterSpacing] = useState(defaultFontSettings.letterSpacing);
  
  // Theme settings
  const [readingTheme, setReadingTheme] = useState('ivory'); // default: ivory
  const [customThemeColors, setCustomThemeColors] = useState({
    bg: '#f1f5f9',
    pageBg: '#ffffff',
    text: '#0f172a',
    selection: '#bae6fd'
  });

  // Lighting & Atmosphere
  const [lightingEffect, setLightingEffect] = useState('warm_lamp'); // warm_lamp, daylight, candlelight, moonlight, fireplace, none
  const [lightingIntensity, setLightingIntensity] = useState(50); // 0-100%
  
  // Ambient Sound settings
  const [ambientSound, setAmbientSound] = useState('none');
  const [ambientVolume, setAmbientVolume] = useState(0.4);
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  
  // Layout and Page-Flip settings
  const [layoutMode, setLayoutMode] = useState('scroll'); // 'scroll' or 'realisticBook'
  const [isFlipSoundMuted, setIsFlipSoundMuted] = useState(false);
  
  // Audiobook Mode state
  const [isAudioMode, setIsAudioMode] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState(1.0); // 0.75x, 1.0x, 1.25x, 1.5x, 1.75x, 2.0x
  const [selectedVoice, setSelectedVoice] = useState('');
  const [availableVoices, setAvailableVoices] = useState([]);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);

  // References
  const saveProgressTimeoutRef = useRef(null);
  const pdfDocRef = useRef(null);
  const isAudioPlayingRef = useRef(isAudioPlaying);
  const ttsOptionsRef = useRef({ voiceId: '', rate: 1.0, volume: 1.0 });

  // Update references to avoid closure capture issues in callbacks
  useEffect(() => {
    isAudioPlayingRef.current = isAudioPlaying;
  }, [isAudioPlaying]);

  useEffect(() => {
    ttsOptionsRef.current = {
      voiceId: selectedVoice,
      rate: audioSpeed,
      volume: 1.0 // Audio book narration default full volume
    };
  }, [selectedVoice, audioSpeed]);

  // Initialize DB and load library + settings on startup
  useEffect(() => {
    const startup = async () => {
      try {
        await readingEngine.initDB();
        await refreshLibrary();
        
        // Load global settings preferences
        const savedTheme = await readingEngine.loadSettings('readingTheme');
        if (savedTheme) setReadingTheme(savedTheme);
        
        const savedCustomColors = await readingEngine.loadSettings('customThemeColors');
        if (savedCustomColors) setCustomThemeColors(savedCustomColors);

        const savedFontFamily = await readingEngine.loadSettings('fontFamily');
        if (savedFontFamily) setFontFamily(savedFontFamily);

        const savedFontSize = await readingEngine.loadSettings('fontSize');
        if (savedFontSize) setFontSize(Number(savedFontSize));

        const savedLineHeight = await readingEngine.loadSettings('lineHeight');
        if (savedLineHeight) setLineHeight(Number(savedLineHeight));

        const savedPageWidth = await readingEngine.loadSettings('pageWidth');
        if (savedPageWidth) setPageWidth(Number(savedPageWidth));

        const savedLetterSpacing = await readingEngine.loadSettings('letterSpacing');
        if (savedLetterSpacing) setLetterSpacing(savedLetterSpacing);

        const savedLighting = await readingEngine.loadSettings('lightingEffect');
        if (savedLighting) setLightingEffect(savedLighting);

        const savedLightingIntensity = await readingEngine.loadSettings('lightingIntensity');
        if (savedLightingIntensity !== undefined) setLightingIntensity(Number(savedLightingIntensity));

        const savedAmbient = await readingEngine.loadSettings('ambientSound');
        if (savedAmbient) setAmbientSound(savedAmbient);

        const savedAmbientVol = await readingEngine.loadSettings('ambientVolume');
        if (savedAmbientVol !== undefined) setAmbientVolume(Number(savedAmbientVol));
        
        const savedAmbientPlaying = await readingEngine.loadSettings('isAmbientPlaying');
        if (savedAmbientPlaying !== undefined) setIsAmbientPlaying(savedAmbientPlaying);

        const savedLayout = await readingEngine.loadSettings('layoutMode');
        if (savedLayout) setLayoutMode(savedLayout);

        const savedFlipMuted = await readingEngine.loadSettings('isFlipSoundMuted');
        if (savedFlipMuted !== undefined) setIsFlipSoundMuted(savedFlipMuted === 'true' || savedFlipMuted === true);

        const savedAudioSpeed = await readingEngine.loadSettings('audioSpeed');
        if (savedAudioSpeed !== undefined && savedAudioSpeed !== null) {
          const num = Number(savedAudioSpeed);
          if (!isNaN(num) && num > 0) {
            setAudioSpeed(num);
          }
        }

        const savedDark = await readingEngine.loadSettings('isDarkMode');
        if (savedDark !== undefined) {
          const darkVal = savedDark === 'true' || savedDark === true;
          setIsDarkMode(darkVal);
          if (darkVal) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        } else {
          const systemPref = window.matchMedia('(prefers-color-scheme: dark)').matches;
          setIsDarkMode(systemPref);
          if (systemPref) {
            document.documentElement.classList.add('dark');
          }
        }
      } catch (e) {
        console.error('Failed to initialize reader database & preferences:', e);
      } finally {
        setIsInitialized(true);
      }
    };
    startup();
    
    // Load speech voices
    const voices = audioEngine.getAvailableVoices();
    setAvailableVoices(voices);
    audioEngine.registerVoicesChangedCallback((loadedVoices) => {
      setAvailableVoices(loadedVoices);
    });

    return () => {
      audioEngine.stopSpeech();
      ambientSoundEngine.stopAmbientSound();
    };
  }, []);

  // Handle ambient sound playback when settings change (strict: only play during active reading)
  useEffect(() => {
    if (currentBook && isAmbientPlaying && ambientSound !== 'none') {
      // Lower volume of ambient sound slightly in audio mode to prevent masking narration
      const volumeBed = isAudioMode && isAudioPlaying ? ambientVolume * 0.4 : ambientVolume;
      ambientSoundEngine.startAmbientSound(ambientSound, volumeBed);
    } else {
      ambientSoundEngine.stopAmbientSound();
    }
  }, [currentBook, ambientSound, isAmbientPlaying, ambientVolume, isAudioMode, isAudioPlaying]);

  // Synchronize layout theme and lighting effect defaults
  const changeTheme = async (themeId) => {
    setReadingTheme(themeId);
    await readingEngine.saveSettings('readingTheme', themeId);
    
    // Auto-suggest recommended lighting preset
    const recommendedLighting = getRecommendedLighting(themeId);
    if (recommendedLighting !== lightingEffect) {
      const lightingNames = {
        daylight: 'Daylight',
        warm_lamp: 'Warm Lamp',
        candlelight: 'Candlelight',
        moonlight: 'Moonlight',
        fireplace: 'Fireplace Glow',
        readingLampGlow: 'Reading Lamp',
        none: 'None'
      };
      const nextLightingName = lightingNames[recommendedLighting] || recommendedLighting;
      const shouldMatch = window.confirm(`Also switch lighting to match (${nextLightingName})?`);
      if (shouldMatch) {
        setLightingEffect(recommendedLighting);
        await readingEngine.saveSettings('lightingEffect', recommendedLighting);
        
        if (recommendedLighting === 'readingLampGlow') {
          setLightingIntensity(15);
          await readingEngine.saveSettings('lightingIntensity', 15);
        }
      }
    }
  };

  // Set individual setting
  const updateSetting = async (key, val, setter) => {
    setter(val);
    await readingEngine.saveSettings(key, val);
  };

  const toggleDarkMode = async () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    await readingEngine.saveSettings('isDarkMode', nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleFavorite = async (bookId) => {
    const bookData = await readingEngine.loadBook(bookId);
    if (bookData) {
      bookData.isFavorite = !bookData.isFavorite;
      await readingEngine.saveBook(bookData);
      await refreshLibrary();
    }
  };

  const renameBook = async (bookId, newName) => {
    if (!newName || newName.trim() === '') return;
    const bookData = await readingEngine.loadBook(bookId);
    if (bookData) {
      bookData.name = newName;
      if (bookData.metadata) {
        bookData.metadata.title = newName;
      }
      await readingEngine.saveBook(bookData);
      await refreshLibrary();
    }
  };

  const exportBook = async (bookId) => {
    try {
      const bookData = await readingEngine.loadBook(bookId);
      if (!bookData || !bookData.blob) {
        alert("Failed to locate book file data.");
        return;
      }
      
      const url = URL.createObjectURL(bookData.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = bookData.fileName || `${bookData.name}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to export book:", e);
      alert("Error exporting book: " + e.message);
    }
  };

  const resetBookProgress = async (bookId) => {
    await readingEngine.resetProgress(bookId);
    if (currentBook && currentBook.id === bookId) {
      setCurrentPage(1);
      setReadingPercentage(0);
      setCurrentParagraphIndex(0);
      setCurrentSentenceIndex(0);
      setBookmarks([]);
    }
    await refreshLibrary();
  };

  const exportBackupZip = async (onProgress) => {
    try {
      const blob = await readingEngine.exportLibraryZip(onProgress);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cozy-library-backup-${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      console.error('Export backup failed:', err);
      throw err;
    }
  };

  const exportBackupJson = async () => {
    try {
      const blob = await readingEngine.exportLibraryDataJson();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cozy-library-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return { success: true };
    } catch (err) {
      console.error('Export JSON failed:', err);
      throw err;
    }
  };

  const inspectBackup = async (file) => {
    return await readingEngine.inspectBackupFile(file);
  };

  const restoreBackup = async ({ inspection, strategy, onProgress }) => {
    const result = await readingEngine.executeRestore({ inspection, strategy, onProgress });
    await refreshLibrary();
    return result;
  };

  const getStorageMetrics = async () => {
    let quota = null;
    let usage = null;
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
      try {
        const estimate = await navigator.storage.estimate();
        quota = estimate.quota || null;
        usage = estimate.usage || null;
      } catch (e) {
        console.warn('Storage estimate query failed:', e);
      }
    }
    const totalPdfBytes = booksList.reduce((acc, b) => acc + (b.fileSize || 0), 0);
    return {
      totalBooks: booksList.length,
      totalPdfBytes,
      quota,
      usage: usage || totalPdfBytes
    };
  };

  async function refreshLibrary() {
    const list = await readingEngine.listBooks();
    const mergedList = await Promise.all(list.map(async (book) => {
      const progress = await readingEngine.loadProgress(book.id);
      return {
        ...book,
        lastOpened: progress?.lastOpened || book.addedAt || 0,
        readingPercentage: progress?.readingPercentage || 0,
        currentPage: progress?.currentPage || 1,
        bookmarks: progress?.bookmarks || [],
      };
    }));
    setBooksList(mergedList.sort((a, b) => b.lastOpened - a.lastOpened));
  }

  // Debounced progress saving
  const queueProgressSave = (bookId, page, paragraph, sentence, bmarks) => {
    if (saveProgressTimeoutRef.current) {
      clearTimeout(saveProgressTimeoutRef.current);
    }
    saveProgressTimeoutRef.current = setTimeout(async () => {
      const percentage = totalPages > 0 ? Math.round((page / totalPages) * 100) : 0;
      await readingEngine.saveProgress(bookId, {
        currentPage: page,
        readingPercentage: percentage,
        currentParagraphIndex: paragraph,
        currentSentenceIndex: sentence,
        bookmarks: bmarks || bookmarks
      });
      refreshLibrary(); // Update dashboard
    }, 1000);
  };

  // Open Book Action
  const openBook = async (bookId) => {
    setIsBookLoading(true);
    setBookError(null);
    setIsAudioMode(false);
    audioEngine.stopSpeech();
    setIsAudioPlaying(false);
    
    try {
      const bookData = await readingEngine.loadBook(bookId);
      if (!bookData) throw new Error('Book data not found in local library.');
      
      console.log('openBook debug - title:', bookData.name);
      console.log('openBook debug - blob type:', typeof bookData.blob, bookData.blob ? bookData.blob.constructor.name : 'null');
      console.log('openBook debug - blob size:', bookData.blob ? bookData.blob.size : 'undefined');

      const loadedPdf = await pdfEngine.loadPDF(bookData.blob);
      pdfDocRef.current = loadedPdf;
      setPdfDoc(loadedPdf);
      setTotalPages(loadedPdf.numPages);
      
      // Load outline (Table of Contents)
      const outlineData = await pdfEngine.extractOutline(loadedPdf);
      setOutline(outlineData);
      
      // Check if scanned (image-only PDF)
      const scannedStatus = await pdfEngine.checkIfScanned(loadedPdf);
      setIsScanned(scannedStatus);

      // Load reading progress
      const progress = await readingEngine.loadProgress(bookId);
      let page = 1;
      let paragraphIdx = 0;
      let sentenceIdx = 0;
      let bookmarkedList = [];
      
      if (progress) {
        page = Math.min(progress.currentPage || 1, loadedPdf.numPages);
        paragraphIdx = progress.currentParagraphIndex || 0;
        sentenceIdx = progress.currentSentenceIndex || 0;
        bookmarkedList = progress.bookmarks || [];
      }
      
      setCurrentBook(bookData);
      setBookmarks(bookmarkedList);
      setCurrentPage(page);
      
      // Extract page texts
      await loadPageContent(loadedPdf, page, paragraphIdx, sentenceIdx);
      
      // Update last opened time in library
      await readingEngine.saveProgress(bookId, {
        currentPage: page,
        readingPercentage: loadedPdf.numPages > 0 ? Math.round((page / loadedPdf.numPages) * 100) : 0,
        currentParagraphIndex: paragraphIdx,
        currentSentenceIndex: sentenceIdx,
        bookmarks: bookmarkedList
      });
      
      await refreshLibrary();
      
    } catch (e) {
      console.error('Error opening book:', e);
      setBookError(getFriendlyPdfError(e));
    } finally {
      setIsBookLoading(false);
    }
  };

  const closeBook = () => {
    if (saveProgressTimeoutRef.current) {
      clearTimeout(saveProgressTimeoutRef.current);
    }
    audioEngine.stopSpeech();
    setIsAudioPlaying(false);
    setIsAudioMode(false);
    
    setCurrentBook(null);
    setPdfDoc(null);
    pdfDocRef.current = null;
    setOutline([]);
    setBookmarks([]);
    setCurrentPage(1);
    setTotalPages(0);
    setPageText('');
    setParagraphs([]);
    setSentences([]);
    setReadingPercentage(0);
    setIsScanned(false);
    setActiveSidebarTab(null);
  };

  // Page Content Loader (Extract Text, Sentence Segmentations)
  const loadPageContent = async (doc, pageNum, targetParagraph = 0, targetSentence = 0) => {
    try {
      const text = await pdfEngine.extractPageText(doc, pageNum);
      setPageText(text);
      
      const pgParagraphs = textEngine.splitParagraphs(text);
      setParagraphs(pgParagraphs);
      
      // Create a flat array of sentences for simpler TTS iteration
      const pgSentences = [];
      pgParagraphs.forEach((para, pIdx) => {
        const sentenceSplits = textEngine.splitSentences(para);
        sentenceSplits.forEach((sText, sIdx) => {
          pgSentences.push({
            text: sText,
            paragraphIndex: pIdx,
            sentenceIndex: sIdx,
            globalIndex: pgSentences.length
          });
        });
      });
      
      setSentences(pgSentences);
      
      // Validate bounds of target inputs
      const paragraphIdx = pgParagraphs.length > 0 ? Math.min(targetParagraph, pgParagraphs.length - 1) : 0;
      setCurrentParagraphIndex(paragraphIdx);
      
      // Find matching sentence global index
      const matchedSentIndex = pgSentences.findIndex(
        s => s.paragraphIndex === paragraphIdx && s.sentenceIndex === targetSentence
      );
      
      setCurrentSentenceIndex(matchedSentIndex !== -1 ? matchedSentIndex : 0);
      
      const percent = doc.numPages > 0 ? Math.round((pageNum / doc.numPages) * 100) : 0;
      setReadingPercentage(percent);
      
    } catch (e) {
      console.error('Failed to segment page text content:', e);
      setPageText('');
      setParagraphs([]);
      setSentences([]);
    }
  };

  // Jump to specific Page
  const goToPage = async (pageNumber, skipSound = false) => {
    if (!pdfDoc || pageNumber < 1 || pageNumber > totalPages) return;
    
    // Stop narrating when user moves page manually
    if (isAudioPlaying) {
      audioEngine.stopSpeech();
      setIsAudioPlaying(false);
    }
    
    const isForward = pageNumber >= currentPage;
    if (!skipSound && pageNumber !== currentPage) {
      ambientSoundEngine.playPageFlipSound(isFlipSoundMuted, 0.85, isForward ? 'forward' : 'backward');
    }

    setCurrentPage(pageNumber);
    await loadPageContent(pdfDoc, pageNumber, 0, 0);
    queueProgressSave(currentBook.id, pageNumber, 0, 0);
  };

  const nextPage = () => {
    const step = isTwoPageSpread ? 2 : 1;
    if (currentPage + step <= totalPages) {
      goToPage(currentPage + step);
    }
  };

  const prevPage = () => {
    const step = isTwoPageSpread ? 2 : 1;
    if (currentPage - step >= 1) {
      goToPage(currentPage - step);
    }
  };

  // Bookmark actions
  const toggleBookmark = () => {
    if (!currentBook) return;
    
    let updatedBookmarks;
    if (bookmarks.includes(currentPage)) {
      updatedBookmarks = bookmarks.filter(p => p !== currentPage);
    } else {
      updatedBookmarks = [...bookmarks, currentPage].sort((a, b) => a - b);
    }
    
    setBookmarks(updatedBookmarks);
    queueProgressSave(currentBook.id, currentPage, currentParagraphIndex, currentSentenceIndex, updatedBookmarks);
  };

  // Search Engine actions
  const runSearch = async (query) => {
    if (!query || query.trim() === '' || !pdfDoc) return;
    setIsSearching(true);
    setSearchQuery(query);
    setCurrentSearchIndex(-1);
    
    try {
      const results = [];
      // Look through all pages
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const text = await pdfEngine.extractPageText(pdfDoc, i);
        const matches = textEngine.searchInText(text, query);
        matches.forEach(match => {
          results.push({
            pageNumber: i,
            ...match
          });
        });
      }
      
      setSearchResults(results);
      if (results.length > 0) {
        setCurrentSearchIndex(0);
      }
    } catch (e) {
      console.error('Error running text search:', e);
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setCurrentSearchIndex(-1);
  };

  const goToSearchResult = (index) => {
    if (searchResults.length === 0 || index < 0 || index >= searchResults.length) return;
    setCurrentSearchIndex(index);
    const match = searchResults[index];
    goToPage(match.pageNumber);
  };

  // --- AUDIOBOOK NARRATION LOOP ENGINE ---
  
  const playAudiobook = () => {
    if (isScanned) {
      alert("TTS Narration is not available because this book is flagged as scanned.");
      return;
    }
    
    if (sentences.length === 0) {
      console.warn("No sentences available to speak.");
      return;
    }
    
    setIsAudioPlaying(true);
    speakCurrentActiveSentence();
  };

  const pauseAudiobook = () => {
    setIsAudioPlaying(false);
    audioEngine.pauseSpeech();
  };

  const stopAudiobook = () => {
    setIsAudioPlaying(false);
    audioEngine.stopSpeech();
    setCurrentSentenceIndex(0);
    setCurrentParagraphIndex(0);
  };

  const skipNextSentence = () => {
    if (sentences.length === 0) return;
    
    audioEngine.stopSpeech();
    
    if (currentSentenceIndex + 1 < sentences.length) {
      const nextIdx = currentSentenceIndex + 1;
      setCurrentSentenceIndex(nextIdx);
      setCurrentParagraphIndex(sentences[nextIdx].paragraphIndex);
      
      queueProgressSave(
        currentBook.id, 
        currentPage, 
        sentences[nextIdx].paragraphIndex, 
        sentences[nextIdx].sentenceIndex
      );
      
      if (isAudioPlaying) {
        setTimeout(speakCurrentActiveSentence, 50);
      }
    } else {
      // End of Page. Advance Page.
      if (currentPage < totalPages) {
        goToNextPageAndResumeAudio(0);
      } else {
        stopAudiobook();
      }
    }
  };

  const skipPrevSentence = () => {
    if (sentences.length === 0) return;
    
    audioEngine.stopSpeech();
    
    if (currentSentenceIndex - 1 >= 0) {
      const prevIdx = currentSentenceIndex - 1;
      setCurrentSentenceIndex(prevIdx);
      setCurrentParagraphIndex(sentences[prevIdx].paragraphIndex);
      
      queueProgressSave(
        currentBook.id, 
        currentPage, 
        sentences[prevIdx].paragraphIndex, 
        sentences[prevIdx].sentenceIndex
      );
      
      if (isAudioPlaying) {
        setTimeout(speakCurrentActiveSentence, 50);
      }
    } else {
      // Beginning of Page. Go to previous page and set sentence index to the end
      if (currentPage > 1) {
        goToPrevPageAndResumeAudio();
      } else {
        stopAudiobook();
      }
    }
  };

  const selectNarratorSentence = (globalIndex) => {
    if (globalIndex < 0 || globalIndex >= sentences.length) return;
    
    audioEngine.stopSpeech();
    setCurrentSentenceIndex(globalIndex);
    setCurrentParagraphIndex(sentences[globalIndex].paragraphIndex);
    
    queueProgressSave(
      currentBook.id,
      currentPage,
      sentences[globalIndex].paragraphIndex,
      sentences[globalIndex].sentenceIndex
    );
    
    if (isAudioPlaying) {
      setTimeout(speakCurrentActiveSentence, 50);
    }
  };

  // Transition pages and keep audiobook playing
  const goToNextPageAndResumeAudio = async (startSentenceGlobalIdx = 0) => {
    const nextPageNum = currentPage + 1;
    setCurrentPage(nextPageNum);
    await loadPageContent(pdfDoc, nextPageNum, 0, 0);
    
    // Set indexes to the beginning of next page
    setCurrentSentenceIndex(startSentenceGlobalIdx);
    setCurrentParagraphIndex(0);
    
    queueProgressSave(currentBook.id, nextPageNum, 0, 0);
    
    if (isAudioPlayingRef.current) {
      setTimeout(speakCurrentActiveSentence, 150);
    }
  };

  const goToPrevPageAndResumeAudio = async () => {
    const prevPageNum = currentPage - 1;
    setCurrentPage(prevPageNum);
    
    // Load page contents first
    const text = await pdfEngine.extractPageText(pdfDoc, prevPageNum);
    setPageText(text);
    
    const pgParagraphs = textEngine.splitParagraphs(text);
    setParagraphs(pgParagraphs);
    
    const pgSentences = [];
    pgParagraphs.forEach((para, pIdx) => {
      const sentenceSplits = textEngine.splitSentences(para);
      sentenceSplits.forEach((sText, sIdx) => {
        pgSentences.push({
          text: sText,
          paragraphIndex: pIdx,
          sentenceIndex: sIdx,
          globalIndex: pgSentences.length
        });
      });
    });
    setSentences(pgSentences);
    
    // Set cursor to the very last sentence of the previous page
    const lastGlobalIdx = pgSentences.length > 0 ? pgSentences.length - 1 : 0;
    setCurrentSentenceIndex(lastGlobalIdx);
    
    const lastParaIdx = pgSentences.length > 0 ? pgSentences[lastGlobalIdx].paragraphIndex : 0;
    setCurrentParagraphIndex(lastParaIdx);
    
    queueProgressSave(
      currentBook.id, 
      prevPageNum, 
      lastParaIdx, 
      pgSentences.length > 0 ? pgSentences[lastGlobalIdx].sentenceIndex : 0
    );
    
    if (isAudioPlayingRef.current) {
      setTimeout(speakCurrentActiveSentence, 150);
    }
  };

  // Speaks the currently targeted sentence
  const speakCurrentActiveSentence = (targetIndex = null) => {
    if (sentences.length === 0) return;
    
    const index = targetIndex !== null ? targetIndex : currentSentenceIndex;
    const sentenceObj = sentences[index];
    if (!sentenceObj) return;
    
    const textToSpeak = sentenceObj.text;
    
    audioEngine.speakSentence(
      textToSpeak,
      ttsOptionsRef.current,
      // onEnd callback
      () => {
        if (!isAudioPlayingRef.current) return;
        
        // Loop next sentence check
        const nextIdx = index + 1;
        if (nextIdx < sentences.length) {
          setCurrentSentenceIndex(nextIdx);
          setCurrentParagraphIndex(sentences[nextIdx].paragraphIndex);
          queueProgressSave(
            currentBook.id,
            currentPage,
            sentences[nextIdx].paragraphIndex,
            sentences[nextIdx].sentenceIndex
          );
          
          speakCurrentActiveSentence(nextIdx);
        } else {
          // Page boundary reached. Go to next page or stop if book finishes
          if (currentPage < totalPages) {
            goToNextPageAndResumeAudio(0);
          } else {
            setIsAudioPlaying(false);
          }
        }
      },
      // onError callback
      (err) => {
        console.error('Audiobook speaker loop error:', err);
        setIsAudioPlaying(false);
      }
    );
  };

  // Changes audio speed, updates options ref, persists to storage, and reapplies if playing
  const changeAudioSpeed = async (newSpeed) => {
    const numericSpeed = Number(newSpeed);
    if (isNaN(numericSpeed) || numericSpeed <= 0) return;
    
    setAudioSpeed(numericSpeed);
    ttsOptionsRef.current = {
      ...ttsOptionsRef.current,
      rate: numericSpeed
    };
    await readingEngine.saveSettings('audioSpeed', numericSpeed);
    
    if (isAudioPlayingRef.current) {
      audioEngine.stopSpeech();
      speakCurrentActiveSentence();
    }
  };

  // Keyboard navigation handler inside the provider
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Do not trigger key bindings if user is typing in a search input, text fields, etc.
      if (
        document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA' ||
        document.activeElement.isContentEditable
      ) {
        return;
      }
      
      // If no book is open, standard keys should not trigger reader interactions
      if (!currentBook) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault();
          nextPage();
          break;
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          prevPage();
          break;
        case ' ':
          e.preventDefault(); // Prevent scroll
          if (isAudioMode) {
            if (isAudioPlaying) pauseAudiobook();
            else playAudiobook();
          }
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 't':
        case 'T':
          e.preventDefault();
          // Cycle themes: paper -> ivory -> sepia -> readingLamp -> night -> amoled
          const themeKeys = ['paper', 'ivory', 'sepia', 'readingLamp', 'night', 'amoled'];
          const currentThemeIdx = themeKeys.indexOf(readingTheme);
          const nextTheme = themeKeys[(currentThemeIdx + 1) % themeKeys.length];
          changeTheme(nextTheme);
          break;
        case 'a':
        case 'A':
          e.preventDefault();
          setIsAudioMode(prev => !prev);
          break;
        case 's':
        case 'S':
          e.preventDefault();
          setIsAmbientPlaying(prev => !prev);
          break;
        case 'l':
        case 'L':
          e.preventDefault();
          // Cycle lighting presets
          const lightingKeys = ['warm_lamp', 'daylight', 'candlelight', 'moonlight', 'fireplace', 'readingLampGlow', 'none'];
          const currentLightingIdx = lightingKeys.indexOf(lightingEffect);
          const nextLighting = lightingKeys[(currentLightingIdx + 1) % lightingKeys.length];
          updateSetting('lightingEffect', nextLighting, setLightingEffect);
          break;
        case '*':
        case '+':
          e.preventDefault();
          updateSetting('fontSize', Math.min(fontSize + 1, 32), setFontSize);
          break;
        case '-':
          e.preventDefault();
          updateSetting('fontSize', Math.max(fontSize - 1, 12), setFontSize);
          break;
        case 'Escape':
          e.preventDefault();
          if (isFullscreen) {
            document.exitFullscreen().catch(err => {});
            setIsFullscreen(false);
          }
          setIsFocusMode(false);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    currentBook,
    currentPage,
    totalPages,
    isTwoPageSpread,
    isAudioMode,
    isAudioPlaying,
    readingTheme,
    lightingEffect,
    fontSize,
    isFullscreen,
    sentences,
    currentSentenceIndex
  ]);

  // Fullscreen management
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.error('Error entering fullscreen:', err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch(err => {});
    }
  }

  const uploadBookFile = async (file) => {
    try {
      console.log('uploadBookFile debug - file name:', file.name);
      console.log('uploadBookFile debug - file size:', file.size);
      const buffer = await file.arrayBuffer();
      console.log('uploadBookFile debug - arrayBuffer byteLength:', buffer.byteLength);
      
      // Clone the buffer to prevent PDF.js Web Worker from detaching it
      const loadedPdf = await pdfEngine.loadPDF(buffer.slice(0));
      console.log('uploadBookFile debug - arrayBuffer byteLength after loadPDF:', buffer.byteLength);
      
      const title = file.name.replace(/\.[^/.]+$/, ""); // strip extension
      const cover = await pdfEngine.generateThumbnail(loadedPdf, 1);
      
      const newBook = {
        id: crypto.randomUUID(),
        name: title,
        fileName: file.name,
        fileSize: file.size,
        type: file.type,
        blob: file, // Store the native File object directly to avoid any risk of buffer detachment
        addedAt: Date.now(),
        metadata: {
          title: title,
          pageCount: loadedPdf.numPages,
          cover: cover,
        }
      };

      await readingEngine.saveBook(newBook);
      await refreshLibrary();
      
      // Auto open newly uploaded book
      await openBook(newBook.id);
    } catch (e) {
      console.error('File upload & parse error:', e);
      alert(e.message || 'Error processing the file. Make sure it is a valid PDF.');
    }
  };

  const deleteBookFile = async (bookId) => {
    if (window.confirm("Are you sure you want to delete this book?")) {
      await readingEngine.deleteBook(bookId);
      if (currentBook && currentBook.id === bookId) {
        closeBook();
      }
      await refreshLibrary();
    }
  };

  return (
    <ReaderContext.Provider value={{
      booksList,
      isInitialized,
      currentBook,
      pdfDoc,
      isBookLoading,
      bookError,
      isScanned,
      
      currentPage,
      totalPages,
      readingPercentage,
      isTwoPageSpread,
      setIsTwoPageSpread,
      
      outline,
      bookmarks,
      toggleBookmark,
      activeSidebarTab,
      setActiveSidebarTab,
      
      pageText,
      paragraphs,
      sentences,
      currentParagraphIndex,
      currentSentenceIndex,
      selectNarratorSentence,
      
      searchQuery,
      searchResults,
      currentSearchIndex,
      isSearching,
      runSearch,
      clearSearch,
      goToSearchResult,
      
      isFullscreen,
      toggleFullscreen,
      isFocusMode,
      setIsFocusMode,
      showControlsInFocus,
      setShowControlsInFocus,
      
      fontFamily,
      setFontFamily: (val) => updateSetting('fontFamily', val, setFontFamily),
      fontSize,
      setFontSize: (val) => updateSetting('fontSize', val, setFontSize),
      lineHeight,
      setLineHeight: (val) => updateSetting('lineHeight', val, setLineHeight),
      pageWidth,
      setPageWidth: (val) => updateSetting('pageWidth', val, setPageWidth),
      letterSpacing,
      setLetterSpacing: (val) => updateSetting('letterSpacing', val, setLetterSpacing),
      
      readingTheme,
      changeTheme,
      customThemeColors,
      setCustomThemeColors: (val) => updateSetting('customThemeColors', val, setCustomThemeColors),
      
      lightingEffect,
      setLightingEffect: (val) => {
        updateSetting('lightingEffect', val, setLightingEffect);
        if (val === 'readingLampGlow') {
          updateSetting('lightingIntensity', 15, setLightingIntensity);
        }
      },
      lightingIntensity,
      setLightingIntensity: (val) => updateSetting('lightingIntensity', val, setLightingIntensity),
      
      ambientSound,
      setAmbientSound: (val) => updateSetting('ambientSound', val, setAmbientSound),
      ambientVolume,
      setAmbientVolume: (val) => updateSetting('ambientVolume', val, setAmbientVolume),
      isAmbientPlaying,
      setIsAmbientPlaying: (val) => updateSetting('isAmbientPlaying', val, setIsAmbientPlaying),
      
      layoutMode,
      setLayoutMode: (val) => updateSetting('layoutMode', val, setLayoutMode),
      isFlipSoundMuted,
      setIsFlipSoundMuted: (val) => updateSetting('isFlipSoundMuted', val, setIsFlipSoundMuted),
      
      isDarkMode,
      toggleDarkMode,
      currentView,
      setCurrentView,
      toggleFavorite,
      renameBook,
      exportBook,
      
      isAudioMode,
      setIsAudioMode,
      isAudioPlaying,
      playAudiobook,
      pauseAudiobook,
      stopAudiobook,
      skipNextSentence,
      skipPrevSentence,
      audioSpeed,
      setAudioSpeed: changeAudioSpeed,
      selectedVoice,
      setSelectedVoice,
      availableVoices,
      
      openBook,
      closeBook,
      goToPage,
      setCurrentPage: goToPage,
      nextPage,
      prevPage,
      uploadBookFile,
      deleteBookFile,
      refreshLibrary,
      resetBookProgress,
      exportBackupZip,
      exportBackupJson,
      inspectBackup,
      restoreBackup,
      getStorageMetrics
    }}>
      {children}
    </ReaderContext.Provider>
  );
};
