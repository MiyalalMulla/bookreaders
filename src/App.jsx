import React from 'react';
import { ReaderProvider, useReader } from './stores/readerStore';
import Library from './components/Library/Library';
import BookFrame from './components/BookFrame/BookFrame';
import LandingPage from './components/Library/LandingPage';
import { Loader2, AlertCircle } from 'lucide-react';

function ReaderAppContent() {
  const { currentBook, isBookLoading, bookError, closeBook, booksList, isInitialized } = useReader();

  if (!isInitialized || isBookLoading) {
    return (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-stone-50 dark:bg-[#121214] text-zinc-800 dark:text-zinc-200">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin mb-4" />
        <h3 className="font-serif text-lg font-bold">Assembling your reading space...</h3>
        <p className="text-xs text-zinc-500 mt-1">Preparing your PDF pages and setting up atmosphere</p>
      </div>
    );
  }

  if (bookError) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-stone-50 dark:bg-[#121214] p-4">
        <div className="max-w-md w-full p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-red-200 dark:border-red-950/30 text-center shadow-lg">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-950/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-zinc-950 dark:text-white font-serif mb-2">
            Failed to Open Book
          </h3>
          <p className="text-xs text-zinc-650 dark:text-zinc-400 mb-6 leading-relaxed">
            {bookError}
          </p>
          <button
            onClick={closeBook}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl transition shadow-md"
          >
            Go back to Library
          </button>
        </div>
      </div>
    );
  }

  if (currentBook) {
    return <BookFrame />;
  }

  if (booksList.length === 0) {
    return <LandingPage />;
  }

  return <Library />;
}

export default function App() {
  return (
    <ReaderProvider>
      <ReaderAppContent />
    </ReaderProvider>
  );
}
