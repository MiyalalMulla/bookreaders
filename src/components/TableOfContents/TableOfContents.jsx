import React, { useState } from 'react';
import { useReader } from '../../stores/readerStore';
import { BookOpen, Bookmark, Search, Trash2, ChevronRight, ChevronDown } from 'lucide-react';

export default function TableOfContents() {
  const {
    outline,
    bookmarks,
    toggleBookmark,
    goToPage,
    currentPage,
    searchQuery,
    searchResults,
    isSearching,
    runSearch,
    clearSearch,
    goToSearchResult,
    currentSearchIndex,
    activeSidebarTab,
    setActiveSidebarTab
  } = useReader();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [expandedNodes, setExpandedNodes] = useState({});

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (localSearch.trim() !== '') {
      runSearch(localSearch);
    }
  };

  const toggleNode = (title) => {
    setExpandedNodes(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  // Recursively render TOC nodes
  const renderOutlineNode = (node, depth = 0) => {
    const hasChildren = node.items && node.items.length > 0;
    const isExpanded = expandedNodes[node.title];
    
    return (
      <div key={node.title + '-' + node.pageNumber} className="select-none">
        <div 
          className="flex items-center gap-1.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md cursor-pointer text-xs transition px-1.5"
          style={{ paddingLeft: `${Math.max(6, depth * 16)}px` }}
        >
          {hasChildren ? (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                toggleNode(node.title);
              }}
              className="p-0.5 text-zinc-400 hover:text-zinc-600 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700"
            >
              {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>
          ) : (
            <span className="w-4 h-4"></span>
          )}
          
          <span 
            onClick={() => node.pageNumber && goToPage(node.pageNumber)}
            className={`flex-1 truncate ${
              node.pageNumber === currentPage 
                ? 'font-bold text-amber-500' 
                : 'text-zinc-700 dark:text-zinc-300'
            }`}
            title={node.title}
          >
            {node.title}
          </span>

          {node.pageNumber && (
            <span className="text-[10px] font-mono font-bold text-zinc-400 dark:text-zinc-500 bg-zinc-50 dark:bg-black/25 px-1.5 py-0.5 rounded">
              p. {node.pageNumber}
            </span>
          )}
        </div>

        {hasChildren && isExpanded && (
          <div className="mt-0.5">
            {node.items.map(child => renderOutlineNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-[#1c1c1e] border-r border-zinc-200 dark:border-zinc-850 w-72 md:w-80">
      
      {/* 1. Tab headers */}
      <div className="flex border-b border-zinc-150 dark:border-zinc-850 p-1 gap-1">
        {[
          { id: 'toc', icon: <BookOpen className="h-4 w-4" />, name: 'Contents' },
          { id: 'bookmarks', icon: <Bookmark className="h-4 w-4" />, name: 'Bookmarks' },
          { id: 'search', icon: <Search className="h-4 w-4" />, name: 'Search' }
        ].map(tab => {
          const isSelected = activeSidebarTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSidebarTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-1 text-xs font-semibold rounded-lg transition ${
                isSelected
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {tab.icon}
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Content */}
      <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
        {activeSidebarTab === 'toc' && (
          <div className="space-y-1">
            {outline.length === 0 ? (
              <div className="text-center py-10 text-xs text-zinc-400">
                No table of contents outline available for this PDF.
              </div>
            ) : (
              outline.map(node => renderOutlineNode(node, 0))
            )}
          </div>
        )}

        {activeSidebarTab === 'bookmarks' && (
          <div className="space-y-2">
            <h4 className="font-bold text-xs text-zinc-450 uppercase mb-3 tracking-wider">Saved Bookmarks</h4>
            {bookmarks.length === 0 ? (
              <div className="text-center py-10 text-xs text-zinc-400">
                No bookmarks saved yet. Click the bookmark icon in the header to bookmark the current page.
              </div>
            ) : (
              bookmarks.map((pageNumber) => (
                <div 
                  key={pageNumber}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800/80 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition group"
                >
                  <button
                    onClick={() => goToPage(pageNumber)}
                    className={`flex-1 text-left font-serif font-bold text-xs ${
                      pageNumber === currentPage ? 'text-amber-500' : 'text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    Page {pageNumber} {pageNumber === currentPage && <span className="text-[10px] text-amber-500 font-semibold">(current)</span>}
                  </button>
                  
                  <button
                    onClick={() => {
                      if (pageNumber === currentPage) {
                        toggleBookmark();
                      } else {
                        goToPage(pageNumber);
                        setTimeout(toggleBookmark, 100);
                      }
                    }}
                    className="p-1 hover:text-red-500 text-zinc-405 opacity-0 group-hover:opacity-100 transition rounded"
                    title="Remove bookmark"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeSidebarTab === 'search' && (
          <div className="space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search book text..."
                className="flex-1 text-xs p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black/10 focus:outline-amber-500"
              />
              <button
                type="submit"
                disabled={isSearching || localSearch.trim() === ''}
                className="px-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white rounded-lg text-xs font-semibold transition"
              >
                {isSearching ? '...' : 'Find'}
              </button>
            </form>

            {searchQuery && (
              <div className="flex justify-between items-center text-[10px] font-semibold text-zinc-500 px-1">
                <span>
                  {searchResults.length} results for "{searchQuery}"
                </span>
                {searchResults.length > 0 && (
                  <button 
                    onClick={clearSearch} 
                    className="text-red-500 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2">
              {isSearching ? (
                <div className="text-center py-10 text-xs text-zinc-400 animate-pulse">
                  Scanning book pages...
                </div>
              ) : searchResults.length === 0 ? (
                searchQuery && (
                  <div className="text-center py-10 text-xs text-zinc-400">
                    No matches found.
                  </div>
                )
              ) : (
                searchResults.map((match, idx) => {
                  const isCurrent = idx === currentSearchIndex;
                  return (
                    <div
                      key={idx}
                      onClick={() => goToSearchResult(idx)}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition text-xs leading-normal ${
                        isCurrent
                          ? 'border-amber-500 bg-amber-50/10'
                          : 'border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-800/20'
                      }`}
                    >
                      <div className="flex justify-between font-bold text-[10px] text-zinc-400 mb-1">
                        <span>Result {idx + 1}</span>
                        <span className="bg-zinc-100 dark:bg-black/20 px-1 rounded">Page {match.pageNumber}</span>
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-350 line-clamp-3 font-serif">
                        {match.snippet}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
