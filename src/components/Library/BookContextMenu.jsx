import React from 'react';
import { BookOpen, Star, Edit2, Info, RotateCcw, Download, Trash2 } from 'lucide-react';

export default function BookContextMenu({ 
  isFavorite, 
  onClose, 
  onOpen,
  onRename, 
  onBookInfo,
  onToggleFavorite, 
  onResetProgress,
  onExport, 
  onDelete 
}) {
  return (
    <>
      {/* Click-outside dismiss shield */}
      <div 
        className="fixed inset-0 z-40 cursor-default" 
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />
      
      {/* Dropdown menu */}
      <div 
        className="absolute right-0 mt-1 w-48 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl py-1.5 z-50 text-xs font-semibold text-zinc-700 dark:text-zinc-300 animate-in fade-in slide-in-from-top-1 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {onOpen && (
          <button
            onClick={() => {
              onOpen();
              onClose();
            }}
            className="w-full px-3.5 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition flex items-center gap-2.5 text-zinc-800 dark:text-zinc-200 font-bold"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#f5891f]" />
            <span>Open Book</span>
          </button>
        )}

        <button
          onClick={() => {
            onRename();
            onClose();
          }}
          className="w-full px-3.5 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition flex items-center gap-2.5"
        >
          <Edit2 className="w-3.5 h-3.5 text-zinc-400" />
          <span>Rename</span>
        </button>

        {onBookInfo && (
          <button
            onClick={() => {
              onBookInfo();
              onClose();
            }}
            className="w-full px-3.5 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition flex items-center gap-2.5"
          >
            <Info className="w-3.5 h-3.5 text-zinc-400" />
            <span>Book Information</span>
          </button>
        )}

        <button
          onClick={() => {
            onToggleFavorite();
            onClose();
          }}
          className="w-full px-3.5 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition flex items-center gap-2.5"
        >
          <Star className={`w-3.5 h-3.5 ${isFavorite ? 'fill-[#f5891f] text-[#f5891f]' : 'text-zinc-400'}`} />
          <span>{isFavorite ? 'Remove Favorite' : 'Add to Favorites'}</span>
        </button>

        {onResetProgress && (
          <button
            onClick={() => {
              onResetProgress();
              onClose();
            }}
            className="w-full px-3.5 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition flex items-center gap-2.5 text-amber-700 dark:text-amber-400"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
            <span>Reset Progress</span>
          </button>
        )}

        <button
          onClick={() => {
            onExport();
            onClose();
          }}
          className="w-full px-3.5 py-2 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition flex items-center gap-2.5"
        >
          <Download className="w-3.5 h-3.5 text-zinc-400" />
          <span>Download PDF</span>
        </button>

        <div className="h-px bg-zinc-150 dark:bg-zinc-800/80 my-1" />

        <button
          onClick={() => {
            onDelete();
            onClose();
          }}
          className="w-full px-3.5 py-2 text-left text-red-650 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-950/20 transition flex items-center gap-2.5"
        >
          <Trash2 className="w-3.5 h-3.5 text-red-550 dark:text-red-400" />
          <span>Delete Book</span>
        </button>
      </div>
    </>
  );
}
