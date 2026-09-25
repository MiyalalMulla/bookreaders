import React, { useState, useEffect, useRef } from 'react';
import { useReader } from '../../stores/readerStore';
import UploadBook from '../UploadBook/UploadBook';
import BookContextMenu from './BookContextMenu';
import ShopPage from '../Shop/ShopPage';
import { StillLifeBooks, ArmchairScene } from './LibraryIllustrations';
import { readingThemes } from '../../themes/readingThemes';
import { 
  Book, Home, Layers, Star, History, Settings, Search, Sun, Moon, 
  Menu, X, Grid, List, MoreVertical, HardDrive, ShoppingBag, ExternalLink,
  ArrowRight, Clock, Trash2, Edit2, ShieldCheck, Download, Info, Upload,
  RotateCcw, Archive, UploadCloud, CheckCircle2, AlertTriangle, Loader2, Lock
} from 'lucide-react';
import { isExtension } from '../../utils/runtime';

// A premium mock cover representation that renders when a PDF doesn't have an embedded thumbnail
function MockBookCover({ name, isLarge = false }) {
  const cleanTitle = name ? name.replace(/[_-]/g, ' ') : 'Book';
  
  // Custom styled cover for specific titles matching the reference
  const isJavaScriptGuide = name.toLowerCase().includes('js_learn_everything') || name.toLowerCase().includes('complete_js_course');
  const isMoneyMindset = name.toLowerCase().includes('money_mindset');

  if (isJavaScriptGuide) {
    return (
      <div className="w-full h-full bg-white border border-zinc-200 flex flex-col justify-between p-4 relative shadow-xs overflow-hidden select-none">
        <div className="absolute left-0 inset-y-0 w-1.5 bg-[#f5891f]" />
        <div className="text-center space-y-2 mt-4 pl-1.5">
          <div className="text-3xl font-sans font-extrabold text-[#f5891f] tracking-tight">JS</div>
          <div className="text-[10px] font-sans font-extrabold text-zinc-900 tracking-wider uppercase leading-none">Learn Everything</div>
        </div>
        <div className="bg-[#f5891f] text-white text-[7px] font-bold text-center py-1.5 rounded-sm mx-1.5 pl-0.5">
          JavaScript Guide
        </div>
        <div className="text-[6px] text-zinc-400 text-center border-t border-zinc-100 pt-2 font-mono">
          A complete guide to modern JS development
        </div>
      </div>
    );
  }

  if (isMoneyMindset) {
    return (
      <div className="w-full h-full bg-white border border-zinc-200 flex flex-col justify-between p-4 relative shadow-xs overflow-hidden select-none">
        <div className="absolute left-0 inset-y-0 w-1.5 bg-zinc-800" />
        <div className="space-y-1.5 mt-4 text-center pl-1.5">
          <div className="text-[9px] font-extrabold text-zinc-900 uppercase tracking-widest leading-tight">Money</div>
          <div className="text-[9px] font-extrabold text-zinc-900 uppercase tracking-widest leading-none">Mindset</div>
          <div className="text-[8px] font-medium text-zinc-500 uppercase tracking-widest leading-tight">And Life</div>
        </div>
        <div className="text-[6px] text-zinc-400 text-center border-t border-zinc-100 pt-2 font-mono">
          BY ART MAN
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-white border border-zinc-200 flex flex-col justify-between p-3 relative shadow-xs overflow-hidden select-none">
      {/* Accent strip on left */}
      <div className="absolute left-0 inset-y-0 w-1.5 bg-[#f5891f]" />
      
      {/* Title */}
      <div className="space-y-1.5 mt-2 text-center pl-1.5">
        <div className="text-[7px] uppercase font-extrabold tracking-widest text-[#f5891f] opacity-80">COZY BOOK</div>
        <div className="font-serif text-[10px] font-extrabold leading-snug text-zinc-900 line-clamp-3 break-words">
          {cleanTitle}
        </div>
      </div>
      
      {/* Footer bar */}
      <div className="flex items-center justify-between pl-1.5 text-[6px] font-bold text-zinc-400 border-t border-zinc-100 pt-1.5">
        <span>GUIDE</span>
        <div className="w-1.5 h-1.5 rounded-full bg-[#f5891f]/80" />
      </div>
    </div>
  );
}

export default function Library() {
  const {
    booksList,
    openBook,
    deleteBookFile,
    toggleFavorite,
    renameBook,
    exportBook,
    resetBookProgress,
    exportBackupZip,
    exportBackupJson,
    inspectBackup,
    restoreBackup,
    getStorageMetrics,
    uploadBookFile,
    isDarkMode,
    toggleDarkMode,
    currentView,
    setCurrentView
  } = useReader();

  const fileInputRef = useRef(null);

  const handleQuickUpload = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        await uploadBookFile(file);
      } else {
        alert('Please select a valid PDF file.');
      }
      e.target.value = '';
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('opened'); // 'opened' | 'added' | 'title-asc' | 'title-desc' | 'progress'
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('libraryViewMode') || 'grid';
  });

  const [visibleBatchCount, setVisibleBatchCount] = useState(18);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMenuBookId, setActiveMenuBookId] = useState(null);
  
  // Modals state
  const [renamingBookId, setRenamingBookId] = useState(null);
  const [renameInputName, setRenameInputName] = useState('');
  const [infoBook, setInfoBook] = useState(null);
  
  // Backup & Restore states
  const [storageMetrics, setStorageMetrics] = useState({ totalBooks: 0, totalPdfBytes: 0, quota: null, usage: 0 });
  const [exportProgress, setExportProgress] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [backupInspection, setBackupInspection] = useState(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreProgress, setRestoreProgress] = useState(null);
  const [restoreResult, setRestoreResult] = useState(null);

  // Load storage metrics on mount and when booksList changes
  useEffect(() => {
    if (getStorageMetrics) {
      getStorageMetrics().then(metrics => {
        if (metrics) setStorageMetrics(metrics);
      });
    }
  }, [booksList, currentView]);

  // Persist view mode setting in localStorage
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    localStorage.setItem('libraryViewMode', mode);
  };

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatLastRead = (timestamp) => {
    if (!timestamp) return 'Never read';
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const clearAllLocalData = async () => {
    if (window.confirm("Are you absolutely sure you want to delete all books, reading progress, and settings? This action cannot be undone.")) {
      const DB_NAME = 'BookReaderDB';
      const req = indexedDB.deleteDatabase(DB_NAME);
      req.onsuccess = () => {
        localStorage.clear();
        window.location.reload();
      };
      req.onerror = () => {
        alert("Failed to clear database. Please clear your site settings manually.");
      };
    }
  };

  const handleResetProgressConfirm = async (bookId, bookName) => {
    if (window.confirm(`Reset reading progress for "${bookName}" back to page 1 (0%)?`)) {
      await resetBookProgress(bookId);
    }
  };

  const handleExportZip = async () => {
    try {
      setIsExporting(true);
      await exportBackupZip((progress) => setExportProgress(progress));
    } catch (err) {
      alert("Export failed: " + err.message);
    } finally {
      setIsExporting(false);
      setExportProgress(null);
    }
  };

  const handleExportJson = async () => {
    try {
      await exportBackupJson();
    } catch (err) {
      alert("Export failed: " + err.message);
    }
  };

  const handleBackupFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const inspection = await inspectBackup(file);
      setBackupInspection({ ...inspection, file });
    } catch (err) {
      alert("Failed to inspect backup file: " + err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleExecuteRestore = async (strategy) => {
    if (!backupInspection) return;
    try {
      setIsRestoring(true);
      const result = await restoreBackup({
        inspection: backupInspection,
        strategy,
        onProgress: (prog) => setRestoreProgress(prog)
      });
      setBackupInspection(null);
      setRestoreResult(result);
    } catch (err) {
      alert("Restore failed: " + err.message);
    } finally {
      setIsRestoring(false);
      setRestoreProgress(null);
    }
  };

  // Find the last opened book (based on lastOpened timestamp from DB progress)
  const spotlightBook = booksList.length > 0 ? booksList[0] : null;

  // Filter books list based on current view & search query
  const filteredBooks = booksList.filter(book => {
    // 1. Tab filtering
    if (currentView === 'favorites' && !book.isFavorite) return false;
    
    // 2. Search query filtering
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = book.name.toLowerCase().includes(q);
      const matchFileName = book.fileName && book.fileName.toLowerCase().includes(q);
      return matchTitle || matchFileName;
    }
    return true;
  });

  // Sort filtered books
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortBy === 'opened') {
      return (b.lastOpened || 0) - (a.lastOpened || 0);
    }
    if (sortBy === 'added') {
      return (b.addedAt || 0) - (a.addedAt || 0);
    }
    if (sortBy === 'title-asc' || sortBy === 'title') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'title-desc') {
      return b.name.localeCompare(a.name);
    }
    if (sortBy === 'progress') {
      return (b.readingPercentage || 0) - (a.readingPercentage || 0);
    }
    return 0;
  });

  // Sidebar navigation options list
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'all-books', label: 'All Books', icon: Layers },
    { id: 'favorites', label: 'Favorites', icon: Star },
    { id: 'shop', label: 'Shop', icon: ShoppingBag },
    { id: 'reading-history', label: 'Reading History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Render navigation links content (for sidebar & mobile drawer)
  const renderNavList = () => (
    <nav className="space-y-1.5">
      {navItems.map(item => {
        const Icon = item.icon;
        const isActive = currentView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              setCurrentView(item.id);
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-bold transition cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
              isActive
                ? 'bg-[#fef3e6] dark:bg-amber-500/10 text-[#f5891f]'
                : 'text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 hover:text-zinc-950 dark:hover:text-zinc-100'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-[#f5891f]' : 'text-zinc-450 dark:text-zinc-500'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#121214] text-zinc-800 dark:text-zinc-200 flex flex-col font-sans transition-colors duration-200">
      
      {/* MOBILE HEADER BAR */}
      <header className="md:hidden flex items-center justify-between px-4 py-4 bg-white dark:bg-[#1a1a1e] border-b border-zinc-200 dark:border-zinc-850 shadow-sm z-30">
        <div className="flex items-center gap-2">
          <Book className="h-6 w-6 text-amber-500" />
          <span className="font-serif font-bold text-base text-zinc-900 dark:text-zinc-50">Cozy Book Reader</span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-750 dark:text-zinc-300 cursor-pointer"
          title="Toggle Navigation Menu"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* MOBILE NAVIGATION SLIDE-OUT DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          {/* Overlay Backdrop */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs" 
            onClick={() => setIsMobileMenuOpen(false)}
          />
          {/* Drawer container */}
          <div className="relative flex flex-col w-72 max-w-xs h-full bg-white dark:bg-[#18181b] border-r border-zinc-200 dark:border-zinc-850 p-6 z-50 animate-in slide-in-from-left duration-250">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <Book className="h-6 w-6 text-amber-500" />
                <span className="font-serif font-bold text-base text-zinc-900 dark:text-zinc-50">Cozy Book Reader</span>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-zinc-400 hover:text-zinc-650">
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList()}
            <div className="mt-auto pt-6 border-t border-zinc-150 dark:border-zinc-800">
              <StillLifeBooks />
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-2 text-center leading-relaxed font-semibold">
                All books are saved sandbox-isolated inside this browser.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MASTER TWO-COLUMN GRID VIEW */}
      <div className="flex-grow flex w-full relative px-0">
        
        {/* DESKTOP FIXED SIDEBAR */}
        <aside className="hidden md:flex flex-col w-[280px] bg-white dark:bg-[#18181b] border-r border-zinc-150 dark:border-zinc-850 px-6 py-10 shrink-0 sticky top-0 h-screen justify-between shadow-xs z-10">
          <div className="space-y-10">
            {/* Brand Header */}
            <div>
              <h1 className="text-xl font-serif font-bold text-zinc-950 dark:text-zinc-50 tracking-tight flex items-center gap-2">
                <Book className="h-6 w-6 text-[#f5891f]" />
                Cozy Book Reader
              </h1>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 font-medium leading-tight pl-0.5">
                Your personal local-first digital bookshelf
              </p>
            </div>
            {/* Menu Links */}
            {renderNavList()}
          </div>

          {/* Bottom Card */}
          <div className="p-6 py-8 bg-[#fdf8f0] dark:bg-[#201d18]/40 rounded-3xl border border-amber-100/50 dark:border-amber-950/10 flex flex-col items-center justify-between shadow-2xs">
            <StillLifeBooks />
            <div className="w-full text-center space-y-3 mt-5">
              <h4 className="text-sm font-serif font-extrabold text-zinc-900 dark:text-zinc-200">Read anywhere, anytime</h4>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-normal font-semibold px-2">
                All your books are stored locally on this device.
              </p>
              <div className="pt-1 flex items-center justify-center gap-1.5 text-xs font-extrabold text-green-700 dark:text-green-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-600 dark:text-green-500" />
                <span>100% Private</span>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN SCROLLABLE VIEWS WRAPPER */}
        <main className="flex-1 min-w-0 py-8 md:py-10 px-6 md:px-10 overflow-y-auto bg-[#fafafa] dark:bg-[#121214]">
          
          {/* 1. HOME VIEW */}
          {currentView === 'home' && (
            <div className="space-y-8">
              
              {/* Top Row: Greeting & Toolbar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50 leading-tight">
                    Good to see you!
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">
                    Pick up where you left off or upload a new book to get started.
                  </p>
                </div>
                
                {/* Dashboard Toolbar Header */}
                <div className="flex items-center gap-2.5 w-full sm:w-auto">
                  <div className="relative flex-grow sm:flex-grow-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search your books..."
                      className="w-full sm:w-64 pl-10 pr-4 py-2 border-none rounded-xl bg-[#f4f4f5] dark:bg-zinc-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/40 text-zinc-800 dark:text-zinc-200"
                    />
                  </div>
                  <button
                    onClick={toggleDarkMode}
                    className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-[#f5891f] text-zinc-650 dark:text-zinc-350 shadow-2xs transition cursor-pointer"
                    title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  >
                    {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setCurrentView('all-books')}
                    className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#f5891f] hover:bg-[#e27615] text-white shadow-sm transition cursor-pointer"
                    title="View All Books Catalog"
                  >
                    <Book className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Hero Row: Spotlight Last Opened Book + Upload New Book */}
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                
                {/* Left/Main Column: Hero Banner */}
                <div className="lg:col-span-8 space-y-6">
                  {spotlightBook ? (
                    <div className="relative overflow-hidden bg-gradient-to-r from-[#fef5e6] to-[#faf3e2] dark:from-[#211a12] dark:to-[#17130c] border border-amber-150/40 dark:border-amber-950/10 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row gap-8 items-center justify-between">
                      <div 
                        onClick={() => openBook(spotlightBook.id)}
                        className="w-32 h-44 shrink-0 rounded-xl overflow-hidden border border-black/5 shadow-md cursor-pointer"
                      >
                        {spotlightBook.metadata?.cover ? (
                          <img src={spotlightBook.metadata.cover} alt={spotlightBook.name} className="w-full h-full object-cover" />
                        ) : (
                          <MockBookCover name={spotlightBook.name} />
                        )}
                      </div>

                      <div className="flex-grow flex-1 min-w-0 space-y-5">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#ffeccf] dark:bg-amber-500/20 text-[#f5891f] dark:text-[#f89b3f] rounded-full text-[10.5px] font-extrabold uppercase tracking-wider">
                          <Clock className="h-3.5 w-3.5" />
                          Last opened book
                        </div>
                        
                        <div>
                          <h3 
                            onClick={() => openBook(spotlightBook.id)}
                            className="text-2xl font-serif font-extrabold text-zinc-900 dark:text-white hover:text-amber-500 cursor-pointer transition line-clamp-2 leading-tight break-words"
                          >
                            {spotlightBook.name}
                          </h3>
                          <div className="flex items-center gap-2.5 mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                            <span className="flex items-center gap-1"><HardDrive className="h-3.5 w-3.5" />{formatSize(spotlightBook.fileSize)}</span>
                            <span>•</span>
                            <span>{spotlightBook.metadata?.pageCount || '?'} pages</span>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs font-bold text-zinc-650 dark:text-zinc-400">
                            <span>Reading Progress</span>
                            <span>{spotlightBook.readingPercentage || 0}%</span>
                          </div>
                          <div className="h-2 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-[#f5891f] rounded-full" 
                              style={{ width: `${spotlightBook.readingPercentage || 0}%` }}
                            />
                          </div>
                        </div>

                        {/* Hero Actions */}
                        <div className="flex items-center gap-3 pt-2">
                          <button
                            onClick={() => openBook(spotlightBook.id)}
                            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold rounded-xl shadow-sm transition duration-200 cursor-pointer text-xs"
                          >
                            Continue Reading
                            <ArrowRight className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteBookFile(spotlightBook.id)}
                            className="p-3.5 text-zinc-550 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-405 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-800 rounded-xl transition cursor-pointer"
                            title="Delete book"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>

                      <div className="hidden lg:block shrink-0">
                        <ArmchairScene />
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-center space-y-3">
                      <Book className="w-8 h-8 text-[#f5891f] mx-auto" />
                      <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">Your digital bookshelf is ready</h3>
                      <p className="text-xs text-zinc-500 max-w-md mx-auto">Upload your first PDF book using the panel on the right to begin reading.</p>
                    </div>
                  )}

                  {/* HERO COLUMN ADVERTISEMENT (Inside the red-highlighted area below Spotlight card) */}
                  {!isExtension && (
                    <div 
                      className="w-full rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-850 bg-zinc-50/30 dark:bg-zinc-900/10 p-6 flex flex-col items-center justify-center text-center shadow-3xs transition-all"
                      style={{ minHeight: '140px' }}
                      aria-label="Advertisement Space Reserved"
                    >
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                        ADVERTISEMENT
                      </span>
                      <span className="text-[9.5px] font-medium text-zinc-400/80 dark:text-zinc-500/80">
                        Responsive Placement
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Column: Upload panel */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="bg-white dark:bg-[#18181b] border border-zinc-150 dark:border-zinc-850 rounded-[28px] p-6 shadow-xs space-y-4">
                    <h3 className="text-base font-serif font-bold text-zinc-950 dark:text-zinc-50">
                      Upload New Book
                    </h3>
                    <UploadBook />
                    
                    {/* Privacy reassurance box */}
                    <div className="p-4 bg-[#f4f7f5] dark:bg-green-950/15 rounded-2xl border border-green-200/40 dark:border-green-950/10 flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-[#1e293b] dark:text-zinc-200">100% Local & Private</h4>
                        <p className="text-[10.5px] text-zinc-550 dark:text-zinc-400 mt-1 leading-normal font-medium">
                          Your PDF files are stored only on your device. They are not uploaded to our servers.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Desktop Right Column Ad */}
                  {!isExtension && (
                    <div 
                      className="rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-850 bg-zinc-50/30 dark:bg-zinc-900/10 p-6 flex flex-col items-center justify-center text-center shadow-3xs"
                      style={{ minHeight: '140px', width: '100%' }}
                      aria-label="Advertisement Space Reserved"
                    >
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                        ADVERTISEMENT
                      </span>
                      <span className="text-[9.5px] font-medium text-zinc-400/80 dark:text-zinc-500/80">
                        Responsive Sidebar Placement
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* "Your Books" Catalog Section (Always rendered with fallback empty state) */}
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <h3 className="text-xl font-serif font-bold text-zinc-900 dark:text-zinc-150">
                    Your Books ({booksList.length})
                  </h3>
                  
                  {/* Sort dropdown and layout controls */}
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-2 min-h-[40px] rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 text-zinc-750 dark:text-zinc-300 font-bold cursor-pointer"
                    >
                      <option value="opened">Last Opened</option>
                      <option value="added">Recently Added</option>
                      <option value="title-asc">Title A-Z</option>
                      <option value="title-desc">Title Z-A</option>
                      <option value="progress">Reading Progress</option>
                    </select>
                    <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900">
                      <button
                        onClick={() => handleViewModeChange('grid')}
                        className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer ${viewMode === 'grid' ? 'bg-[#fef3e6] dark:bg-amber-500/10 text-[#f5891f]' : 'text-zinc-400 hover:text-zinc-650'}`}
                        title="Grid Layout"
                      >
                        <Grid className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleViewModeChange('list')}
                        className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer ${viewMode === 'list' ? 'bg-[#fef3e6] dark:bg-amber-500/10 text-[#f5891f]' : 'text-zinc-400 hover:text-zinc-650'}`}
                        title="List Layout"
                      >
                        <List className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {sortedBooks.length === 0 ? (
                  <div className="p-12 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-400 text-xs">
                    {booksList.length === 0 ? (
                      <div className="space-y-2">
                        <Book className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto" />
                        <p className="font-bold text-zinc-600 dark:text-zinc-300">No books in your library yet</p>
                        <p className="text-zinc-400">Upload a PDF file using the upload box above to get started.</p>
                      </div>
                    ) : (
                      <span>No books found matching "{searchQuery}". Try refining your search.</span>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* First cluster of books (up to 3) */}
                    <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-4'}>
                      {sortedBooks.slice(0, 3).map(book => (
                        <div 
                          key={book.id} 
                          className={viewMode === 'grid' 
                            ? 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-xs transition duration-205 relative group'
                            : 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex items-center gap-5 hover:shadow-2xs transition duration-205 relative group'
                          }
                        >
                          <div className={viewMode === 'grid' ? 'flex gap-3 mb-4' : 'flex-grow flex items-center gap-5 min-w-0'}>
                            <div 
                              onClick={() => openBook(book.id)}
                              className="w-14 h-20 shrink-0 cursor-pointer rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xs transition-transform duration-200 hover:scale-102"
                            >
                              {book.metadata?.cover ? (
                                <img 
                                  src={book.metadata.cover} 
                                  alt={book.name} 
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <MockBookCover name={book.name} />
                              )}
                            </div>
                            <div className="min-w-0 flex-grow">
                              <h4 
                                onClick={() => openBook(book.id)}
                                className="font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-amber-500 cursor-pointer text-sm leading-snug truncate transition"
                                title={book.name}
                              >
                                {book.name}
                              </h4>
                              <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-450 dark:text-zinc-400 font-medium">
                                <span>{book.metadata?.pageCount || '?'} pages</span>
                                <span>•</span>
                                <span>{formatSize(book.fileSize)}</span>
                              </div>
                              {viewMode === 'list' && (
                                <div className="w-48 mt-2.5">
                                  <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-[#f5891f] rounded-full" 
                                      style={{ width: `${book.readingPercentage || 0}%` }}
                                    />
                                  </div>
                                  <div className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 mt-1">{book.readingPercentage || 0}% progress</div>
                                </div>
                              )}
                            </div>
                          </div>

                          {viewMode === 'grid' && (
                            <div className="space-y-1.5">
                              <div className="flex justify-between text-[10px] font-bold text-zinc-550 dark:text-zinc-400">
                                <span>Reading Progress</span>
                                <span>{book.readingPercentage || 0}%</span>
                              </div>
                              <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-[#f5891f] rounded-full" 
                                  style={{ width: `${book.readingPercentage || 0}%` }}
                                />
                              </div>
                            </div>
                          )}

                          <div className={viewMode === 'grid' ? 'absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition' : 'flex items-center gap-1.5 shrink-0 ml-auto'}>
                            <button
                              onClick={() => toggleFavorite(book.id)}
                              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                              title={book.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                            >
                              <Star className={`w-4 h-4 ${book.isFavorite ? 'fill-[#f5891f] text-[#f5891f]' : 'text-zinc-350 dark:text-zinc-650 hover:text-amber-500'}`} />
                            </button>
                            <div className="relative">
                              <button
                                onClick={() => setActiveMenuBookId(activeMenuBookId === book.id ? null : book.id)}
                                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                                title="Options Menu"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                              {activeMenuBookId === book.id && (
                                <BookContextMenu
                                  isFavorite={book.isFavorite}
                                  onClose={() => setActiveMenuBookId(null)}
                                  onOpen={() => openBook(book.id)}
                                  onRename={() => {
                                    setRenamingBookId(book.id);
                                    setRenameInputName(book.name);
                                  }}
                                  onBookInfo={() => setInfoBook(book)}
                                  onToggleFavorite={() => toggleFavorite(book.id)}
                                  onResetProgress={() => handleResetProgressConfirm(book.id, book.name)}
                                  onExport={() => exportBook(book.id)}
                                  onDelete={() => deleteBookFile(book.id)}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* IN-FEED ADVERTISEMENT */}
                    {sortedBooks.length > 3 && (
                      <div 
                        className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-zinc-50/20 dark:bg-zinc-900/10 p-5 flex flex-col items-center justify-center text-center shadow-3xs"
                        style={{ minHeight: '90px', width: '100%' }}
                        aria-label="In-Feed Advertisement Space"
                      >
                        <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                          ADVERTISEMENT
                        </span>
                        <span className="text-[9.5px] font-medium text-zinc-400/70 dark:text-zinc-500/70">
                          In-Feed Sponsored Placement
                        </span>
                      </div>
                    )}

                    {/* Second cluster of books (books 4 to 6) */}
                    {sortedBooks.length > 3 && (
                      <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-4'}>
                        {sortedBooks.slice(3, 6).map(book => (
                          <div 
                            key={book.id} 
                            className={viewMode === 'grid' 
                              ? 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-xs transition duration-205 relative group'
                              : 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex items-center gap-5 hover:shadow-2xs transition duration-205 relative group'
                            }
                          >
                            <div className={viewMode === 'grid' ? 'flex gap-3 mb-4' : 'flex-grow flex items-center gap-5 min-w-0'}>
                              <div 
                                onClick={() => openBook(book.id)}
                                className="w-14 h-20 shrink-0 cursor-pointer rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xs transition-transform duration-200 hover:scale-102"
                              >
                                {book.metadata?.cover ? (
                                  <img 
                                    src={book.metadata.cover} 
                                    alt={book.name} 
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <MockBookCover name={book.name} />
                                )}
                              </div>
                              <div className="min-w-0 flex-grow">
                                <h4 
                                  onClick={() => openBook(book.id)}
                                  className="font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-amber-500 cursor-pointer text-sm leading-snug truncate transition"
                                  title={book.name}
                                >
                                  {book.name}
                                </h4>
                                <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-450 dark:text-zinc-400 font-medium">
                                  <span>{book.metadata?.pageCount || '?'} pages</span>
                                  <span>•</span>
                                  <span>{formatSize(book.fileSize)}</span>
                                </div>
                                {viewMode === 'list' && (
                                  <div className="w-48 mt-2.5">
                                    <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full bg-[#f5891f] rounded-full" 
                                        style={{ width: `${book.readingPercentage || 0}%` }}
                                      />
                                    </div>
                                    <div className="text-[9px] font-bold text-zinc-500 dark:text-zinc-400 mt-1">{book.readingPercentage || 0}% progress</div>
                                  </div>
                                )}
                              </div>
                            </div>

                            {viewMode === 'grid' && (
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-[10px] font-bold text-zinc-550 dark:text-zinc-400">
                                  <span>Reading Progress</span>
                                  <span>{book.readingPercentage || 0}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-[#f5891f] rounded-full" 
                                    style={{ width: `${book.readingPercentage || 0}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            <div className={viewMode === 'grid' ? 'absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition' : 'flex items-center gap-1.5 shrink-0 ml-auto'}>
                              <button
                                onClick={() => toggleFavorite(book.id)}
                                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                                title={book.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                              >
                                <Star className={`w-4 h-4 ${book.isFavorite ? 'fill-[#f5891f] text-[#f5891f]' : 'text-zinc-350 dark:text-zinc-650 hover:text-amber-500'}`} />
                              </button>
                              <div className="relative">
                                <button
                                  onClick={() => setActiveMenuBookId(activeMenuBookId === book.id ? null : book.id)}
                                  className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                                  title="Options Menu"
                                >
                                  <MoreVertical className="w-4 h-4" />
                                </button>
                                {activeMenuBookId === book.id && (
                                  <BookContextMenu
                                    isFavorite={book.isFavorite}
                                    onClose={() => setActiveMenuBookId(null)}
                                    onOpen={() => openBook(book.id)}
                                    onRename={() => {
                                      setRenamingBookId(book.id);
                                      setRenameInputName(book.name);
                                    }}
                                    onBookInfo={() => setInfoBook(book)}
                                    onToggleFavorite={() => toggleFavorite(book.id)}
                                    onResetProgress={() => handleResetProgressConfirm(book.id, book.name)}
                                    onExport={() => exportBook(book.id)}
                                    onDelete={() => deleteBookFile(book.id)}
                                  />
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {booksList.length > 6 && (
                      <div className="text-center pt-2">
                        <button 
                          onClick={() => setCurrentView('all-books')}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-[#f5891f] text-xs font-bold text-[#f5891f] rounded-xl shadow-2xs hover:shadow-xs transition cursor-pointer"
                        >
                          <span>View all {booksList.length} books in catalog</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* 2. ALL BOOKS VIEW */}
          {currentView === 'all-books' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-850">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-zinc-950 dark:text-zinc-100">
                    All Books ({booksList.length})
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">
                    Manage and search your entire personal library collection.
                  </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <div className="relative flex-grow sm:flex-grow-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search catalog..."
                      className="w-full sm:w-48 pl-9 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40 text-zinc-850 dark:text-zinc-200"
                    />
                  </div>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-2 min-h-[40px] rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs font-bold text-zinc-750 dark:text-zinc-300 cursor-pointer"
                  >
                    <option value="opened">Last Opened</option>
                    <option value="added">Recently Added</option>
                    <option value="title-asc">Title A-Z</option>
                    <option value="title-desc">Title Z-A</option>
                    <option value="progress">Reading Progress</option>
                  </select>
                  <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-850 overflow-hidden bg-white dark:bg-zinc-900">
                    <button
                      onClick={() => handleViewModeChange('grid')}
                      className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer ${viewMode === 'grid' ? 'bg-[#fef3e6] dark:bg-amber-500/10 text-[#f5891f]' : 'text-zinc-400 hover:text-zinc-650'}`}
                      title="Grid Layout"
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleViewModeChange('list')}
                      className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer ${viewMode === 'list' ? 'bg-[#fef3e6] dark:bg-amber-500/10 text-[#f5891f]' : 'text-zinc-400 hover:text-zinc-650'}`}
                      title="List Layout"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {sortedBooks.length === 0 ? (
                <div className="py-20 text-center text-zinc-450 dark:text-zinc-500 text-sm">
                  No books found matching your criteria.
                </div>
              ) : (
                <div className="space-y-6">
                  {/* First batch */}
                  <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6' : 'space-y-4'}>
                    {sortedBooks.slice(0, Math.min(sortedBooks.length, 6)).map(book => (
                      <div 
                        key={book.id} 
                        className={viewMode === 'grid' 
                          ? 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-xs transition duration-205 relative group'
                          : 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex items-center gap-4 hover:shadow-2xs transition duration-205 relative group'
                        }
                      >
                        <div className={viewMode === 'grid' ? 'flex gap-3 mb-4' : 'flex-grow flex items-center gap-4 min-w-0'}>
                          <div 
                            onClick={() => openBook(book.id)}
                            className="w-14 h-20 shrink-0 cursor-pointer rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xs transition-transform duration-200 hover:scale-102"
                          >
                            {book.metadata?.cover ? (
                              <img 
                                src={book.metadata.cover} 
                                alt={book.name} 
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <MockBookCover name={book.name} />
                            )}
                          </div>
                          <div className="min-w-0 flex-grow">
                            <h4 
                              onClick={() => openBook(book.id)}
                              className="font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-amber-500 cursor-pointer text-sm leading-snug truncate transition"
                              title={book.name}
                            >
                              {book.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-450 dark:text-zinc-400 font-medium">
                              <span>{book.metadata?.pageCount || '?'} pages</span>
                              <span>•</span>
                              <span>{formatSize(book.fileSize)}</span>
                            </div>
                            {viewMode === 'list' && (
                              <div className="w-36 mt-2">
                                <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-[#f5891f] rounded-full" 
                                    style={{ width: `${book.readingPercentage || 0}%` }}
                                  />
                                </div>
                                <div className="text-[9px] font-bold text-zinc-450 mt-1">{book.readingPercentage || 0}% progress</div>
                              </div>
                            )}
                          </div>
                        </div>

                        {viewMode === 'grid' && (
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold text-zinc-550 dark:text-zinc-400">
                              <span>Progress</span>
                              <span>{book.readingPercentage || 0}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-[#f5891f] rounded-full" 
                                style={{ width: `${book.readingPercentage || 0}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className={viewMode === 'grid' ? 'absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition' : 'flex items-center gap-1.5 shrink-0 ml-auto'}>
                          <button
                            onClick={() => toggleFavorite(book.id)}
                            className="p-1 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                            title={book.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                          >
                            <Star className={`w-4 h-4 ${book.isFavorite ? 'fill-[#f5891f] text-[#f5891f]' : 'text-zinc-350 dark:text-zinc-650 hover:text-amber-500'}`} />
                          </button>
                          <div className="relative">
                            <button
                              onClick={() => setActiveMenuBookId(activeMenuBookId === book.id ? null : book.id)}
                              className="p-1 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                              title="Options Menu"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {activeMenuBookId === book.id && (
                              <BookContextMenu
                                isFavorite={book.isFavorite}
                                onClose={() => setActiveMenuBookId(null)}
                                onOpen={() => openBook(book.id)}
                                onRename={() => {
                                  setRenamingBookId(book.id);
                                  setRenameInputName(book.name);
                                }}
                                onBookInfo={() => setInfoBook(book)}
                                onToggleFavorite={() => toggleFavorite(book.id)}
                                onResetProgress={() => handleResetProgressConfirm(book.id, book.name)}
                                onExport={() => exportBook(book.id)}
                                onDelete={() => deleteBookFile(book.id)}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* IN-FEED ADVERTISEMENT */}
                  {sortedBooks.length > 6 && !isExtension && (
                    <div 
                      className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-850 bg-zinc-50/20 dark:bg-zinc-900/10 p-5 flex flex-col items-center justify-center text-center shadow-3xs"
                      style={{ minHeight: '90px', width: '100%' }}
                      aria-label="In-Feed Advertisement Space"
                    >
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                        ADVERTISEMENT
                      </span>
                      <span className="text-[9.5px] font-medium text-zinc-400/70 dark:text-zinc-500/70">
                        In-Feed Sponsored Placement
                      </span>
                    </div>
                  )}

                  {/* Remaining visible books in batch */}
                  {sortedBooks.length > 6 && (
                    <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6' : 'space-y-4'}>
                      {sortedBooks.slice(6, visibleBatchCount).map(book => (
                        <div 
                          key={book.id} 
                          className={viewMode === 'grid' 
                            ? 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex flex-col justify-between shadow-2xs hover:shadow-xs transition duration-205 relative group'
                            : 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex items-center gap-4 hover:shadow-2xs transition duration-205 relative group'
                          }
                        >
                          <div className={viewMode === 'grid' ? 'flex gap-3 mb-4' : 'flex-grow flex items-center gap-4 min-w-0'}>
                            <div 
                              onClick={() => openBook(book.id)}
                              className="w-14 h-20 shrink-0 cursor-pointer rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xs transition-transform duration-200 hover:scale-102"
                            >
                              {book.metadata?.cover ? (
                                <img 
                                  src={book.metadata.cover} 
                                  alt={book.name} 
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <MockBookCover name={book.name} />
                              )}
                            </div>
                            <div className="min-w-0 flex-grow">
                              <h4 
                                onClick={() => openBook(book.id)}
                                className="font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-amber-500 cursor-pointer text-sm leading-snug truncate transition"
                                title={book.name}
                              >
                                {book.name}
                              </h4>
                              <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-450 dark:text-zinc-400 font-medium">
                                <span>{book.metadata?.pageCount || '?'} pages</span>
                                <span>•</span>
                                <span>{formatSize(book.fileSize)}</span>
                              </div>
                              {viewMode === 'list' && (
                                <div className="w-36 mt-2">
                                  <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-[#f5891f] rounded-full" 
                                      style={{ width: `${book.readingPercentage || 0}%` }}
                                    />
                                  </div>
                                  <div className="text-[9px] font-bold text-zinc-450 mt-1">{book.readingPercentage || 0}% progress</div>
                                </div>
                              )}
                            </div>
                          </div>

                          {viewMode === 'grid' && (
                            <div className="space-y-1.5">
                              <div className="flex justify-between text-[10px] font-bold text-zinc-550 dark:text-zinc-400">
                                <span>Progress</span>
                                <span>{book.readingPercentage || 0}%</span>
                              </div>
                              <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-[#f5891f] rounded-full" 
                                  style={{ width: `${book.readingPercentage || 0}%` }}
                                />
                              </div>
                            </div>
                          )}

                          <div className={viewMode === 'grid' ? 'absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition' : 'flex items-center gap-1.5 shrink-0 ml-auto'}>
                            <button
                              onClick={() => toggleFavorite(book.id)}
                              className="p-1 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                              title={book.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                            >
                              <Star className={`w-4 h-4 ${book.isFavorite ? 'fill-[#f5891f] text-[#f5891f]' : 'text-zinc-350 dark:text-zinc-650 hover:text-amber-500'}`} />
                            </button>
                            <div className="relative">
                              <button
                                onClick={() => setActiveMenuBookId(activeMenuBookId === book.id ? null : book.id)}
                                className="p-1 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                                title="Options Menu"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                              {activeMenuBookId === book.id && (
                                <BookContextMenu
                                  isFavorite={book.isFavorite}
                                  onClose={() => setActiveMenuBookId(null)}
                                  onOpen={() => openBook(book.id)}
                                  onRename={() => {
                                    setRenamingBookId(book.id);
                                    setRenameInputName(book.name);
                                  }}
                                  onBookInfo={() => setInfoBook(book)}
                                  onToggleFavorite={() => toggleFavorite(book.id)}
                                  onResetProgress={() => handleResetProgressConfirm(book.id, book.name)}
                                  onExport={() => exportBook(book.id)}
                                  onDelete={() => deleteBookFile(book.id)}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Load more button for large library performance */}
                  {sortedBooks.length > visibleBatchCount && (
                    <div className="text-center pt-4">
                      <button
                        onClick={() => setVisibleBatchCount(prev => prev + 18)}
                        className="px-6 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-[#f5891f] text-xs font-bold text-zinc-800 dark:text-zinc-200 rounded-xl shadow-2xs transition cursor-pointer"
                      >
                        Load More ({sortedBooks.length - visibleBatchCount} remaining)
                      </button>
                    </div>
                  )}

                  <div className="text-center text-[11px] text-zinc-450 font-bold pt-2">
                    Showing {Math.min(sortedBooks.length, visibleBatchCount)} of {sortedBooks.length} books
                  </div>

                  {/* ALL BOOKS BOTTOM ADVERTISEMENT SLOT */}
                  {!isExtension && (
                    <div 
                      className="w-full mt-8 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-850 bg-zinc-50/30 dark:bg-zinc-900/10 p-6 flex flex-col items-center justify-center text-center shadow-3xs transition-all"
                      style={{ minHeight: '120px' }}
                      aria-label="All Books Bottom Advertisement Space Reserved"
                    >
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                        ADVERTISEMENT
                      </span>
                      <span className="text-[9.5px] font-medium text-zinc-400/80 dark:text-zinc-500/80">
                        Responsive Bottom Catalog Placement
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. FAVORITES VIEW */}
          {currentView === 'favorites' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-850">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-zinc-950 dark:text-zinc-100 flex items-center gap-2">
                    <Star className="w-6 h-6 fill-[#f5891f] text-[#f5891f]" />
                    <span>Favorites</span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">
                    Your curated lists of starred reference materials, novels, and articles.
                  </p>
                </div>
                
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search favorites..."
                      className="w-48 pl-9 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40 text-zinc-850 dark:text-zinc-200"
                    />
                  </div>
                </div>
              </div>

              {sortedBooks.length === 0 ? (
                <div className="py-20 text-center text-zinc-400 dark:text-zinc-500 text-sm max-w-sm mx-auto space-y-2">
                  <Star className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto" />
                  <h4 className="font-bold font-serif text-zinc-850 dark:text-zinc-300">No favorite books yet</h4>
                  <p className="text-xs leading-normal">Star books in your catalog or home dashboard to view them together in this workspace.</p>
                </div>
              ) : (
                <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6' : 'space-y-4'}>
                  {sortedBooks.map(book => (
                    <div 
                      key={book.id} 
                      className={viewMode === 'grid' 
                        ? 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex flex-col justify-between shadow-xs hover:shadow-md transition duration-205 relative group'
                        : 'bg-white dark:bg-[#18181b] border border-zinc-150/80 dark:border-zinc-850 rounded-2xl p-4 flex items-center gap-4 hover:shadow-2xs transition duration-205 relative group'
                      }
                    >
                      <div className={viewMode === 'grid' ? 'flex gap-3 mb-4' : 'flex-grow flex items-center gap-4 min-w-0'}>
                        <div 
                          onClick={() => openBook(book.id)}
                          className="w-14 h-20 shrink-0 cursor-pointer rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xs transition-transform duration-200 hover:scale-102"
                        >
                          {book.metadata?.cover ? (
                            <img 
                              src={book.metadata.cover} 
                              alt={book.name} 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <MockBookCover name={book.name} />
                          )}
                        </div>
                        <div className="min-w-0 flex-grow">
                          <h4 
                            onClick={() => openBook(book.id)}
                            className="font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-amber-500 cursor-pointer text-sm leading-snug truncate transition"
                            title={book.name}
                          >
                            {book.name}
                          </h4>
                          <span className="text-[10px] text-zinc-450 dark:text-zinc-400 font-medium">
                            {book.metadata?.pageCount || '?'} pages
                          </span>
                        </div>
                      </div>

                      {viewMode === 'grid' && (
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px] font-bold text-zinc-550 dark:text-zinc-400">
                            <span>Progress</span>
                            <span>{book.readingPercentage || 0}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#f3f3f3] dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-[#f5891f] rounded-full" 
                              style={{ width: `${book.readingPercentage || 0}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className={viewMode === 'grid' ? 'absolute top-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition' : 'flex items-center gap-1.5 shrink-0 ml-auto'}>
                        <button
                          onClick={() => toggleFavorite(book.id)}
                          className="p-1 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                          title="Remove from Favorites"
                        >
                          <Star className="w-4 h-4 fill-[#f5891f] text-[#f5891f]" />
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setActiveMenuBookId(activeMenuBookId === book.id ? null : book.id)}
                            className="p-1 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-400 transition cursor-pointer"
                            title="Options Menu"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {activeMenuBookId === book.id && (
                            <BookContextMenu
                              isFavorite={book.isFavorite}
                              onClose={() => setActiveMenuBookId(null)}
                              onOpen={() => openBook(book.id)}
                              onRename={() => {
                                setRenamingBookId(book.id);
                                setRenameInputName(book.name);
                              }}
                              onBookInfo={() => setInfoBook(book)}
                              onToggleFavorite={() => toggleFavorite(book.id)}
                              onResetProgress={() => handleResetProgressConfirm(book.id, book.name)}
                              onExport={() => exportBook(book.id)}
                              onDelete={() => deleteBookFile(book.id)}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SHOP VIEW (Affiliate Marketplace) */}
          {currentView === 'shop' && (
            <ShopPage />
          )}

          {/* 4. READING HISTORY VIEW */}
          {currentView === 'reading-history' && (
            <div className="space-y-6">
              <div className="pb-4 border-b border-zinc-200 dark:border-zinc-850">
                <h2 className="text-2xl font-serif font-bold text-zinc-950 dark:text-zinc-100 flex items-center gap-2">
                  <History className="w-6 h-6 text-[#f5891f]" />
                  <span>Reading History</span>
                </h2>
                <p className="text-xs text-zinc-500 mt-1 font-medium">
                  Trace your learning paths. Recently accessed materials sorted chronologically.
                </p>
              </div>

              {booksList.length === 0 ? (
                <div className="py-20 text-center text-zinc-400 text-sm font-semibold">
                  History is empty. Upload and open a book to begin logs.
                </div>
              ) : (
                <div className="space-y-4">
                  {booksList.map(book => (
                    <div 
                      key={book.id}
                      className="bg-white dark:bg-[#18181b] border border-zinc-150 dark:border-zinc-850 rounded-2xl p-4 flex items-center justify-between shadow-2xs hover:shadow-xs transition duration-200 group relative animate-in fade-in duration-200"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div 
                          onClick={() => openBook(book.id)}
                          className="w-12 h-16 shrink-0 cursor-pointer rounded overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-2xs"
                        >
                          {book.metadata?.cover ? (
                            <img src={book.metadata.cover} alt={book.name} className="w-full h-full object-cover" />
                          ) : (
                            <MockBookCover name={book.name} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 
                            onClick={() => openBook(book.id)}
                            className="font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-amber-500 cursor-pointer text-sm leading-snug truncate transition"
                          >
                            {book.name}
                          </h4>
                          <div className="flex items-center gap-2.5 mt-1 text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Last read: {formatLastRead(book.lastOpened)}</span>
                            <span>•</span>
                            <span>{book.readingPercentage || 0}% progress</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => openBook(book.id)}
                          className="text-xs font-bold text-[#f5891f] hover:text-[#e27615] flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setActiveMenuBookId(activeMenuBookId === book.id ? null : book.id)}
                            className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-400 cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {activeMenuBookId === book.id && (
                            <BookContextMenu
                              isFavorite={book.isFavorite}
                              onClose={() => setActiveMenuBookId(null)}
                              onOpen={() => openBook(book.id)}
                              onRename={() => {
                                setRenamingBookId(book.id);
                                setRenameInputName(book.name);
                              }}
                              onBookInfo={() => setInfoBook(book)}
                              onToggleFavorite={() => toggleFavorite(book.id)}
                              onResetProgress={() => handleResetProgressConfirm(book.id, book.name)}
                              onExport={() => exportBook(book.id)}
                              onDelete={() => deleteBookFile(book.id)}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* READING HISTORY BOTTOM ADVERTISEMENT SLOT */}
              {booksList.length > 0 && !isExtension && (
                <div 
                  className="w-full mt-8 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-850 bg-zinc-50/30 dark:bg-zinc-900/10 p-6 flex flex-col items-center justify-center text-center shadow-3xs transition-all"
                  style={{ minHeight: '120px' }}
                  aria-label="Reading History Bottom Advertisement Space Reserved"
                >
                  <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                    ADVERTISEMENT
                  </span>
                  <span className="text-[9.5px] font-medium text-zinc-400/80 dark:text-zinc-500/80">
                    Responsive History Placement
                  </span>
                </div>
              )}
            </div>
          )}

          {/* 5. SETTINGS VIEW */}
          {currentView === 'settings' && (
            <div className="space-y-8 max-w-3xl">
              <div className="pb-4 border-b border-zinc-200 dark:border-zinc-850">
                <h2 className="text-2xl font-serif font-bold text-zinc-950 dark:text-zinc-100 flex items-center gap-2">
                  <Settings className="w-6 h-6 text-[#f5891f]" />
                  <span>Settings & Storage Management</span>
                </h2>
                <p className="text-xs text-zinc-500 mt-1 font-medium">
                  Manage local database storage, backups, and app preferences.
                </p>
              </div>

              {/* Theme Preferences */}
              <div className="bg-white dark:bg-[#1a1a1e] border border-zinc-150 dark:border-zinc-850 rounded-2xl p-6 shadow-2xs space-y-4">
                <h3 className="font-serif font-bold text-zinc-900 dark:text-white text-base">Appearance</h3>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                  <div>
                    <h4 className="font-bold text-zinc-850 dark:text-zinc-200">Dark Mode Theme</h4>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">Toggle light cream vs charcoal dashboard interfaces.</p>
                  </div>
                  <button
                    onClick={toggleDarkMode}
                    className="w-full sm:w-auto px-4 py-2.5 border border-zinc-200 dark:border-zinc-850 hover:border-[#f5891f] text-zinc-750 dark:text-zinc-300 font-bold rounded-xl transition shadow-2xs cursor-pointer flex items-center justify-center gap-2 bg-stone-50 dark:bg-zinc-900"
                  >
                    {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{isDarkMode ? "Enabled (Dark)" : "Disabled (Light)"}</span>
                  </button>
                </div>
              </div>

              {/* STORAGE METRICS & MANAGEMENT */}
              <div className="bg-white dark:bg-[#1a1a1e] border border-zinc-150 dark:border-zinc-850 rounded-2xl p-6 shadow-2xs space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-zinc-900 dark:text-white text-base flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-[#f5891f]" />
                    <span>Local Device Storage</span>
                  </h3>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 bg-amber-500/10 text-[#f5891f] rounded-lg">
                    {storageMetrics.totalBooks} Books
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-150 dark:border-zinc-850">
                    <span className="text-[10.5px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                      Total PDF Storage Used
                    </span>
                    <span className="text-xl font-mono font-extrabold text-zinc-900 dark:text-zinc-100">
                      {formatSize(storageMetrics.totalPdfBytes)}
                    </span>
                  </div>
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-150 dark:border-zinc-850">
                    <span className="text-[10.5px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                      Estimated Storage Usage
                    </span>
                    <span className="text-xl font-mono font-extrabold text-zinc-900 dark:text-zinc-100">
                      {formatSize(storageMetrics.usage)}
                    </span>
                    <span className="text-[10px] text-zinc-450 block mt-0.5">
                      {storageMetrics.quota ? `of ~${formatSize(storageMetrics.quota)} estimated browser quota` : 'calculated from local files'}
                    </span>
                  </div>
                </div>

                {/* Storage breakdown table */}
                {booksList.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Stored Books Breakdown</h4>
                    <div className="max-h-60 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/60 border border-zinc-150 dark:border-zinc-850 rounded-xl">
                      {booksList.map(book => (
                        <div key={book.id} className="p-3 flex items-center justify-between text-xs hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                          <div className="min-w-0 flex-1 pr-3">
                            <span className="font-bold text-zinc-850 dark:text-zinc-200 block truncate">{book.name}</span>
                            <span className="text-[10px] text-zinc-500">{book.metadata?.pageCount || '?'} pages • {formatSize(book.fileSize)}</span>
                          </div>
                          <button
                            onClick={() => deleteBookFile(book.id)}
                            className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 transition cursor-pointer shrink-0"
                            title="Delete book"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* LOCAL BACKUP & RESTORE */}
              <div className="bg-white dark:bg-[#1a1a1e] border border-zinc-150 dark:border-zinc-850 rounded-2xl p-6 shadow-2xs space-y-4">
                <div className="flex items-center gap-2">
                  <Archive className="w-5 h-5 text-[#f5891f]" />
                  <h3 className="font-serif font-bold text-zinc-900 dark:text-white text-base">Local Backup & Restore</h3>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Export your complete library into an archive to move to another device or save a local safety backup.
                </p>

                <div className="grid sm:grid-cols-2 gap-4 pt-2">
                  {/* Export Full ZIP */}
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-150 dark:border-zinc-850 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-850 dark:text-zinc-200">Export Full Archive (.zip)</h4>
                      <p className="text-[11px] text-zinc-500 mt-1 leading-normal">
                        Packages all PDF files, metadata, reading progress, and bookmarks into a ZIP archive.
                      </p>
                      <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
                        This file will download to your device. Store it safely — we don't keep a copy.
                      </p>
                    </div>
                    <button
                      onClick={handleExportZip}
                      disabled={isExporting || booksList.length === 0}
                      className="w-full py-2.5 bg-[#f5891f] hover:bg-[#e27615] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isExporting ? 'Archiving...' : 'Download Full ZIP Backup'}</span>
                    </button>
                  </div>

                  {/* Export Data Only */}
                  <div className="p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-150 dark:border-zinc-850 flex flex-col justify-between space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-850 dark:text-zinc-200">Export Data Only (.json)</h4>
                      <p className="text-[11px] text-zinc-500 mt-1 leading-normal">
                        Lightweight export of bookmarks, highlights, reading progress, and titles (excludes heavy PDF file blobs).
                      </p>
                    </div>
                    <button
                      onClick={handleExportJson}
                      disabled={booksList.length === 0}
                      className="w-full py-2.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:border-[#f5891f] text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Data (.json)</span>
                    </button>
                  </div>
                </div>

                {/* Import Section */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-850 dark:text-zinc-200">Restore from Backup</h4>
                      <p className="text-[11px] text-zinc-500">Select a previously exported .zip or .json backup file.</p>
                    </div>
                    <label className="w-full sm:w-auto px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-bold rounded-xl text-xs shadow-xs transition cursor-pointer flex items-center justify-center gap-2">
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Choose Backup File</span>
                      <input 
                        type="file" 
                        accept=".zip,.json" 
                        onChange={handleBackupFileSelect} 
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* AFFILIATE & TRANSPARENCY DISCLAIMER */}
              <div className="bg-white dark:bg-[#1a1a1e] border border-zinc-150 dark:border-zinc-850 rounded-2xl p-6 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#f5891f]" />
                  <h3 className="font-serif font-bold text-zinc-900 dark:text-white text-base">Affiliate & Bookstore Transparency</h3>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Cozy Book Reader participates in affiliate marketing programs, including Bookshop.org and Amazon Associates. Qualifying book purchases made through the Shop section earn referral commissions at no additional cost to you.
                </p>
                <div className="p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-xl border border-zinc-150 dark:border-zinc-850 text-xs text-zinc-650 dark:text-zinc-350 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100">
                    <ShieldCheck className="w-4 h-4 text-green-600 dark:text-green-500" />
                    <span>Zero Personal Library Data Sharing</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Your uploaded PDF files, reading bookmarks, and local library metrics are never transmitted or attached to affiliate links. All external bookstore links open in a new tab directly on third-party retailer platforms.
                  </p>
                  <div className="text-[10px] text-zinc-400 pt-1 border-t border-zinc-200/60 dark:border-zinc-800">
                    Last Updated: September 1, 2026
                  </div>
                </div>
              </div>

              {/* Danger Zone: Clear Data */}
              <div className="bg-white dark:bg-[#1a1a1e] border border-red-200/60 dark:border-red-950/30 rounded-2xl p-6 shadow-2xs space-y-4">
                <h3 className="font-serif font-bold text-red-650 dark:text-red-400 text-base">Danger Zone</h3>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                  <div className="max-w-md">
                    <h4 className="font-bold text-zinc-850 dark:text-zinc-200">Clear All Local Database Content</h4>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      Permanently wipes all stored PDF files, reading history, bookmarks, and settings from your browser.
                    </p>
                  </div>
                  <button
                    onClick={clearAllLocalData}
                    className="w-full sm:w-auto px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40 font-bold rounded-xl transition shadow-2xs cursor-pointer border border-red-200 dark:border-red-900/30 flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Data</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* RENAME MODAL DIALOG */}
      {renamingBookId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 max-w-md w-full shadow-2xl space-y-4 m-4">
            <h3 className="text-base font-bold font-serif text-zinc-900 dark:text-white">Rename Book</h3>
            <input
              type="text"
              value={renameInputName}
              onChange={(e) => setRenameInputName(e.target.value)}
              className="w-full px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#f5891f]/50 text-zinc-850 dark:text-zinc-200 font-semibold"
              placeholder="Enter new title..."
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  renameBook(renamingBookId, renameInputName);
                  setRenamingBookId(null);
                } else if (e.key === 'Escape') {
                  setRenamingBookId(null);
                }
              }}
            />
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 text-xs font-semibold">
              <button
                onClick={() => setRenamingBookId(null)}
                className="w-full sm:w-auto px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition cursor-pointer text-zinc-650 dark:text-zinc-400 text-center"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  renameBook(renamingBookId, renameInputName);
                  setRenamingBookId(null);
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold rounded-xl transition cursor-pointer shadow-xs text-center"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOOK INFORMATION MODAL DIALOG */}
      {infoBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-150 dark:border-zinc-800">
              <h3 className="text-base font-bold font-serif text-zinc-900 dark:text-white flex items-center gap-2">
                <Info className="w-4 h-4 text-[#f5891f]" />
                <span>Book Information</span>
              </h3>
              <button 
                onClick={() => setInfoBook(null)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-zinc-500 font-medium">Title</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100 text-right max-w-[240px] truncate">{infoBook.name}</span>
              </div>
              <div className="flex justify-between py-1 border-t border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 font-medium">File Size</span>
                <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">{formatSize(infoBook.fileSize)}</span>
              </div>
              <div className="flex justify-between py-1 border-t border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 font-medium">Total Pages</span>
                <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">{infoBook.metadata?.pageCount || 'Unknown'}</span>
              </div>
              <div className="flex justify-between py-1 border-t border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 font-medium">Reading Progress</span>
                <span className="font-bold text-[#f5891f]">Page {infoBook.currentPage || 1} ({infoBook.readingPercentage || 0}%)</span>
              </div>
              <div className="flex justify-between py-1 border-t border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 font-medium">Date Added</span>
                <span className="text-zinc-700 dark:text-zinc-300 font-medium">{formatLastRead(infoBook.addedAt)}</span>
              </div>
              <div className="flex justify-between py-1 border-t border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 font-medium">Last Read</span>
                <span className="text-zinc-700 dark:text-zinc-300 font-medium">{formatLastRead(infoBook.lastOpened)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-150 dark:border-zinc-800 text-xs">
              <button
                onClick={() => exportBook(infoBook.id)}
                className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 font-bold rounded-xl text-zinc-800 dark:text-zinc-200 transition cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <button
                onClick={() => setInfoBook(null)}
                className="px-5 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold rounded-xl shadow-xs transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BACKUP IMPORT INSPECTION & CONFLICT RESOLUTION MODAL */}
      {backupInspection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-150 dark:border-zinc-800">
              <h3 className="text-base font-bold font-serif text-zinc-900 dark:text-white flex items-center gap-2">
                <Archive className="w-4 h-4 text-[#f5891f]" />
                <span>Backup Validation</span>
              </h3>
              <button 
                onClick={() => setBackupInspection(null)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between font-bold">
                <span className="text-zinc-600 dark:text-zinc-400">Total Books in Backup:</span>
                <span className="font-mono text-zinc-900 dark:text-white">{backupInspection.totalCount}</span>
              </div>
              <div className="flex justify-between font-bold text-green-600 dark:text-green-400">
                <span>New Books:</span>
                <span className="font-mono">{backupInspection.newCount}</span>
              </div>
              <div className="flex justify-between font-bold text-amber-600 dark:text-amber-400">
                <span>Already in Library (Duplicates):</span>
                <span className="font-mono">{backupInspection.duplicateCount}</span>
              </div>
            </div>

            {backupInspection.duplicateCount > 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Some books in this backup already exist in your local library. Choose how you would like to handle existing files:
              </p>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                All books in this backup are new and ready to be restored into your local IndexedDB database.
              </p>
            )}

            {isRestoring && (
              <div className="space-y-2 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-900/30 text-xs">
                <div className="flex items-center gap-2 text-[#f5891f] font-bold">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Restoring books to local device...</span>
                </div>
                {restoreProgress && (
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-mono">
                    [{restoreProgress.current}/{restoreProgress.total}] {restoreProgress.currentBook}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 text-xs font-semibold pt-2">
              <button
                onClick={() => setBackupInspection(null)}
                disabled={isRestoring}
                className="px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 transition cursor-pointer text-zinc-600 dark:text-zinc-400"
              >
                Cancel
              </button>
              {backupInspection.duplicateCount > 0 && (
                <button
                  onClick={() => handleExecuteRestore('replace_existing')}
                  disabled={isRestoring}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-900 dark:bg-zinc-700 text-white rounded-xl transition cursor-pointer"
                >
                  Replace Existing
                </button>
              )}
              <button
                onClick={() => handleExecuteRestore('new_only')}
                disabled={isRestoring}
                className="px-5 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold rounded-xl shadow-xs transition cursor-pointer"
              >
                {backupInspection.duplicateCount > 0 ? 'Import New Only' : 'Import All Books'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESTORE RESULT SUMMARY MODAL */}
      {restoreResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-zinc-150 dark:border-zinc-800">
              {restoreResult.isQuotaExceeded ? (
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              )}
              <h3 className="text-base font-bold font-serif text-zinc-900 dark:text-white">
                {restoreResult.isQuotaExceeded ? 'Storage Limit Reached' : 'Restore Complete'}
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              <p className="text-zinc-650 dark:text-zinc-300">
                Successfully restored <strong className="text-green-600 dark:text-green-400">{restoreResult.successCount} books</strong> into your local library.
              </p>
              {restoreResult.skippedCount > 0 && (
                <p className="text-zinc-500">Skipped {restoreResult.skippedCount} duplicate items.</p>
              )}
              {restoreResult.isQuotaExceeded && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200/50 dark:border-amber-900/30 text-[11px] text-amber-800 dark:text-amber-300 space-y-1">
                  <strong>Notice:</strong> Browser storage capacity was reached during import. Existing books remain safe. You can free up storage in Settings.
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setRestoreResult(null)}
                className="px-5 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold rounded-xl shadow-xs transition cursor-pointer text-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXPORT PROGRESS OVERLAY */}
      {isExporting && exportProgress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 max-w-sm w-full shadow-2xl text-center space-y-3">
            <Loader2 className="w-8 h-8 text-[#f5891f] animate-spin mx-auto" />
            <h4 className="font-serif font-bold text-base text-zinc-900 dark:text-white">Generating Backup Archive</h4>
            <p className="text-xs text-zinc-500">
              {exportProgress.status === 'compressing' 
                ? 'Compressing ZIP archive...' 
                : `Archiving [${exportProgress.current}/${exportProgress.total}]: ${exportProgress.currentBook || ''}`}
            </p>
          </div>
        </div>
      )}

      {/* Global Trust Footer Line */}
      <footer className="py-4 text-center border-t border-zinc-200/50 dark:border-zinc-850/50 bg-stone-50 dark:bg-[#111113]">
        <span className="inline-flex items-center justify-center gap-1.5 text-xs text-zinc-400 font-semibold leading-none">
          <Lock className="w-3.5 h-3.5 text-zinc-400" />
          <span>Your PDF files are stored only on your device. Cozy Book Reader is 100% local-first. 🧡</span>
        </span>
      </footer>
    </div>
  );
}
