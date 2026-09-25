import JSZip from 'jszip';

const DB_NAME = 'BookReaderDB';
const DB_VERSION = 1;

let dbInstance = null;

export const initDB = () => {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Store for PDF files and their metadata
      if (!db.objectStoreNames.contains('books')) {
        db.createObjectStore('books', { keyPath: 'id' });
      }
      
      // Store for bookmarks, progress, and local adjustments per book
      if (!db.objectStoreNames.contains('progress')) {
        db.createObjectStore('progress', { keyPath: 'bookId' });
      }
      
      // Store for global settings and preferences
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings');
      }
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };

    request.onerror = (event) => {
      reject(new Error('IndexedDB initialization failed: ' + event.target.error));
    };
  });
};

// Books CRUD operations
export const saveBook = async (book) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['books'], 'readwrite');
    const store = transaction.objectStore('books');
    const request = store.put(book);

    request.onsuccess = () => resolve(book.id);
    request.onerror = () => reject(request.error);
  });
};

export const loadBook = async (id) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['books'], 'readonly');
    const store = transaction.objectStore('books');
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const listBooks = async () => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['books'], 'readonly');
    const store = transaction.objectStore('books');
    const request = store.getAll();

    request.onsuccess = () => {
      // Exclude large blob data from list view for performance
      const booksList = (request.result || []).map(({ blob, ...meta }) => meta);
      resolve(booksList);
    };
    request.onerror = () => reject(request.error);
  });
};

export const deleteBook = async (id) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['books', 'progress'], 'readwrite');
    
    transaction.objectStore('books').delete(id);
    transaction.objectStore('progress').delete(id);

    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
};

// Progress management
export const saveProgress = async (bookId, progressData) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['progress'], 'readwrite');
    const store = transaction.objectStore('progress');
    const request = store.put({ bookId, ...progressData, lastOpened: Date.now() });

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const resetProgress = async (bookId) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['progress'], 'readwrite');
    const store = transaction.objectStore('progress');
    const request = store.put({
      bookId,
      currentPage: 1,
      readingPercentage: 0,
      currentParagraphIndex: 0,
      currentSentenceIndex: 0,
      bookmarks: [],
      lastOpened: Date.now()
    });

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const loadProgress = async (bookId) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['progress'], 'readonly');
    const store = transaction.objectStore('progress');
    const request = store.get(bookId);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// Settings preferences
export const saveSettings = async (key, value) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['settings'], 'readwrite');
    const store = transaction.objectStore('settings');
    const request = store.put(value, key);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

export const loadSettings = async (key) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['settings'], 'readonly');
    const store = transaction.objectStore('settings');
    const request = store.get(key);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

// ==========================================
// 100% IN-BROWSER BACKUP & RESTORE UTILITIES
// ==========================================

export const exportLibraryZip = async (onProgress) => {
  const db = await initDB();
  const zip = new JSZip();
  
  // 1. Fetch metadata and progress
  const booksMeta = await listBooks();
  const progressList = await new Promise((resolve, reject) => {
    const transaction = db.transaction(['progress'], 'readonly');
    const request = transaction.objectStore('progress').getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
  
  const manifest = {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: 'Cozy Book Reader',
    books: booksMeta,
    progress: progressList
  };
  
  zip.file('metadata.json', JSON.stringify(manifest, null, 2));
  
  // 2. Fetch and add PDFs one by one to avoid memory spikes
  const booksFolder = zip.folder('books');
  const total = booksMeta.length;
  
  for (let i = 0; i < total; i++) {
    const meta = booksMeta[i];
    if (onProgress) onProgress({ current: i + 1, total, currentBook: meta.name });
    
    const fullBook = await loadBook(meta.id);
    if (fullBook && fullBook.blob) {
      const fileName = `${meta.id}.pdf`;
      booksFolder.file(fileName, fullBook.blob);
    }
  }
  
  if (onProgress) onProgress({ current: total, total, status: 'compressing' });
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  return blob;
};

export const exportLibraryDataJson = async () => {
  const db = await initDB();
  const booksMeta = await listBooks();
  const progressList = await new Promise((resolve, reject) => {
    const transaction = db.transaction(['progress'], 'readonly');
    const request = transaction.objectStore('progress').getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
  
  const data = {
    version: 1,
    type: 'metadata-only',
    exportedAt: new Date().toISOString(),
    app: 'Cozy Book Reader',
    books: booksMeta,
    progress: progressList
  };
  
  return new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
};

// Inspect import file to check duplicates before writing
export const inspectBackupFile = async (file) => {
  const isZip = file.name.endsWith('.zip') || file.type.includes('zip');
  const existingBooks = await listBooks();
  const existingIdMap = new Map(existingBooks.map(b => [b.id, b]));
  const existingNameMap = new Map(existingBooks.map(b => [b.name.toLowerCase().trim(), b]));

  if (isZip) {
    const zip = await JSZip.loadAsync(file);
    const metaFile = zip.file('metadata.json');
    if (!metaFile) {
      throw new Error("Invalid backup: 'metadata.json' not found inside the ZIP.");
    }
    const manifestText = await metaFile.async('text');
    const manifest = JSON.parse(manifestText);
    const backupBooks = manifest.books || [];

    let newCount = 0;
    let duplicateCount = 0;

    backupBooks.forEach(book => {
      const exists = existingIdMap.has(book.id) || existingNameMap.has(book.name.toLowerCase().trim());
      if (exists) {
        duplicateCount++;
      } else {
        newCount++;
      }
    });

    return {
      isZip: true,
      zipInstance: zip,
      manifest,
      totalCount: backupBooks.length,
      newCount,
      duplicateCount
    };
  } else {
    // JSON Metadata import
    const text = await file.text();
    const manifest = JSON.parse(text);
    const backupBooks = manifest.books || [];

    let newCount = 0;
    let duplicateCount = 0;

    backupBooks.forEach(book => {
      const exists = existingIdMap.has(book.id) || existingNameMap.has(book.name.toLowerCase().trim());
      if (exists) {
        duplicateCount++;
      } else {
        newCount++;
      }
    });

    return {
      isZip: false,
      manifest,
      totalCount: backupBooks.length,
      newCount,
      duplicateCount
    };
  }
};

// Execute import safely with duplicate strategy & quota protection
export const executeRestore = async ({ inspection, strategy = 'new_only', onProgress }) => {
  const db = await initDB();
  const { isZip, zipInstance, manifest } = inspection;
  const backupBooks = manifest.books || [];
  const progressMap = new Map((manifest.progress || []).map(p => [p.bookId, p]));
  
  const existingBooks = await listBooks();
  const existingIdMap = new Map(existingBooks.map(b => [b.id, b]));
  const existingNameMap = new Map(existingBooks.map(b => [b.name.toLowerCase().trim(), b]));

  let successCount = 0;
  let skippedCount = 0;
  let failedCount = 0;
  const failedBooks = [];
  let isQuotaExceeded = false;

  for (let i = 0; i < backupBooks.length; i++) {
    const bookMeta = backupBooks[i];
    if (onProgress) onProgress({ current: i + 1, total: backupBooks.length, currentBook: bookMeta.name });

    const isDuplicate = existingIdMap.has(bookMeta.id) || existingNameMap.has(bookMeta.name.toLowerCase().trim());

    if (isDuplicate && strategy === 'new_only') {
      skippedCount++;
      continue;
    }

    try {
      let bookBlob = null;
      if (isZip && zipInstance) {
        const pdfFile = zipInstance.file(`books/${bookMeta.id}.pdf`);
        if (pdfFile) {
          bookBlob = await pdfFile.async('blob');
        }
      }

      // Save book record
      const fullBookRecord = {
        ...bookMeta,
        blob: bookBlob || undefined
      };

      await saveBook(fullBookRecord);

      // Save associated reading progress
      const progress = progressMap.get(bookMeta.id);
      if (progress) {
        await saveProgress(bookMeta.id, progress);
      }

      successCount++;
    } catch (err) {
      console.error(`Failed to restore ${bookMeta.name}:`, err);
      failedCount++;
      failedBooks.push(bookMeta.name);
      if (err.name === 'QuotaExceededError' || err.message?.includes('quota')) {
        isQuotaExceeded = true;
        break; // Stop immediately to avoid corrupted states
      }
    }
  }

  return {
    successCount,
    skippedCount,
    failedCount,
    failedBooks,
    isQuotaExceeded
  };
};
