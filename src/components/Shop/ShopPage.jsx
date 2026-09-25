import React, { useState } from 'react';
import { 
  Search, ShoppingBag, ExternalLink, Star, ShieldCheck, 
  Info, Grid, List, Sparkles, ArrowUpRight, HelpCircle, X, CheckCircle2 
} from 'lucide-react';
import { CURATED_BOOKS, SHOP_CATEGORIES, AFFILIATE_CONFIG } from './shopData';

function ShopBookCover({ book }) {
  return (
    <div 
      className="w-full h-full rounded-lg border border-black/10 flex flex-col justify-between p-3.5 relative shadow-xs overflow-hidden select-none"
      style={{ 
        backgroundColor: book.coverBg || '#ffffff', 
        color: book.coverTextColor || '#18181b' 
      }}
    >
      <div 
        className="absolute left-0 inset-y-0 w-1.5" 
        style={{ backgroundColor: book.coverAccent || '#f5891f' }} 
      />
      
      <div className="space-y-1.5 mt-2 text-center pl-1.5">
        <div 
          className="text-[7.5px] uppercase font-black tracking-widest leading-none opacity-85"
          style={{ color: book.coverAccent || '#f5891f' }}
        >
          {book.coverSnippet || book.category}
        </div>
        <div className="font-serif text-[11px] font-extrabold leading-snug line-clamp-3 break-words">
          {book.title}
        </div>
      </div>
      
      <div className="text-[7.5px] font-semibold text-center border-t border-black/10 pt-1.5 opacity-75 truncate">
        {book.author}
      </div>
    </div>
  );
}

export default function ShopPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [showDisclosureModal, setShowDisclosureModal] = useState(false);

  // Filter books strictly against static curated catalog (ZERO IndexedDB / user data)
  const filteredBooks = CURATED_BOOKS.filter(book => {
    // Category match
    if (selectedCategory !== 'All' && book.category !== selectedCategory) {
      return false;
    }
    // Search query match
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = book.title.toLowerCase().includes(q);
      const matchAuthor = book.author.toLowerCase().includes(q);
      const matchDesc = book.description.toLowerCase().includes(q);
      return matchTitle || matchAuthor || matchDesc;
    }
    return true;
  });

  // Sort books
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
    return 0; // featured order by default
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Header & Page Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-serif font-bold text-zinc-950 dark:text-zinc-50 leading-tight flex items-center gap-2.5">
              <ShoppingBag className="w-7 h-7 text-[#f5891f]" />
              <span>Curated Bookshop</span>
            </h2>
            <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-[#f5891f] border border-amber-500/20">
              Affiliate Marketplace
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">
            Hand-picked physical and digital books to expand your personal knowledge library.
          </p>
        </div>

        <button
          onClick={() => setShowDisclosureModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-semibold text-zinc-650 dark:text-zinc-350 hover:text-amber-600 dark:hover:text-amber-400 shadow-2xs transition cursor-pointer"
        >
          <Info className="w-3.5 h-3.5 text-[#f5891f]" />
          <span>Affiliate & Privacy Notice</span>
        </button>
      </div>

      {/* PROMINENT DUAL NOTICE BANNER (Mobile-friendly, visible at top) */}
      <div className="grid md:grid-cols-2 gap-4">
        
        {/* Notice 1: Privacy Separation Reassurance */}
        <div className="p-4 bg-[#f8faf8] dark:bg-green-950/15 rounded-2xl border border-green-200/60 dark:border-green-900/20 flex items-start gap-3 shadow-2xs">
          <ShieldCheck className="w-5 h-5 text-green-600 dark:text-green-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              100% Separate From Your Personal Library
            </h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
              This marketplace is an external browsing catalog. It does not read, access, or share anything from your local PDFs, reading progress, or favorites.
            </p>
          </div>
        </div>

        {/* Notice 2: Required FTC Affiliate Disclosure */}
        <div className="p-4 bg-[#fef8f0] dark:bg-amber-950/15 rounded-2xl border border-amber-200/60 dark:border-amber-900/20 flex items-start gap-3 shadow-2xs">
          <Sparkles className="w-5 h-5 text-[#f5891f] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Affiliate Link Transparency
            </h4>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
              When you purchase through links on this page, we may earn a small referral commission at no additional cost to you. Thank you for supporting Cozy Book Reader!
            </p>
          </div>
        </div>
      </div>

      {/* FILTERING & SEARCH CONTROLS */}
      <div className="space-y-4 pt-2">
        
        {/* Search & Sort Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
          <div className="relative flex-grow sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, author, or topic..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#f5891f]/40 shadow-2xs"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 rounded-xl text-xs font-bold text-zinc-750 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-[#f5891f] shadow-2xs cursor-pointer"
            >
              <option value="featured">Featured Picks</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="title-asc">Title A-Z</option>
            </select>

            <div className="flex rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900 shadow-2xs">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer ${viewMode === 'grid' ? 'bg-[#fef3e6] dark:bg-amber-500/10 text-[#f5891f]' : 'text-zinc-400 hover:text-zinc-650'}`}
                title="Grid Layout"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer ${viewMode === 'list' ? 'bg-[#fef3e6] dark:bg-amber-500/10 text-[#f5891f]' : 'text-zinc-400 hover:text-zinc-650'}`}
                title="List Layout"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {SHOP_CATEGORIES.map(cat => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[#f5891f] text-white shadow-xs'
                    : 'bg-white dark:bg-zinc-900 text-zinc-650 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:border-[#f5891f]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* BOOK GRID & AD PLACEMENT */}
      {sortedBooks.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900/40 p-8 space-y-3">
          <ShoppingBag className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mx-auto" />
          <h4 className="font-serif font-bold text-zinc-800 dark:text-zinc-200">No books found</h4>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            No curated books matched your current search or category filter. Try clearing your search.
          </p>
          <button
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            className="px-4 py-2 bg-amber-500 text-white font-bold rounded-xl text-xs shadow-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* First Cluster of Books */}
          <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {sortedBooks.slice(0, 6).map(book => (
              <div
                key={book.id}
                className={viewMode === 'grid'
                  ? 'bg-white dark:bg-[#18181b] border border-zinc-150/90 dark:border-zinc-850 rounded-2xl p-5 flex flex-col justify-between shadow-2xs hover:shadow-md transition duration-200 relative group'
                  : 'bg-white dark:bg-[#18181b] border border-zinc-150/90 dark:border-zinc-850 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-2xs hover:shadow-md transition duration-200'
                }
              >
                <div className={viewMode === 'grid' ? 'space-y-4' : 'flex items-start gap-4 flex-grow min-w-0'}>
                  
                  {/* Top / Left: Cover & Badge */}
                  <div className="flex gap-4">
                    <div className="w-20 h-28 shrink-0 rounded-lg overflow-hidden shadow-xs">
                      <ShopBookCover book={book} />
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      {book.badge && (
                        <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-amber-500/10 text-[#f5891f] rounded-md mb-1">
                          {book.badge}
                        </span>
                      )}
                      <h3 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-xs text-zinc-550 dark:text-zinc-400 font-medium">
                        by {book.author}
                      </p>
                      
                      {/* Rating with official attribution */}
                      <div className="flex items-center gap-1.5 text-[10.5px] text-zinc-500 dark:text-zinc-400 font-semibold pt-0.5">
                        <div className="flex items-center text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span className="ml-1 font-bold">{book.rating}</span>
                        </div>
                        <span>•</span>
                        <span className="text-[10px] text-zinc-400">({book.reviewsCount} via {book.ratingSource})</span>
                      </div>
                    </div>
                  </div>

                  {/* Synopsis snippet */}
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                    {book.description}
                  </p>
                </div>

                {/* Price and CTA Button */}
                <div className={viewMode === 'grid' ? 'pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between mt-4' : 'flex md:flex-col items-center md:items-end justify-between w-full md:w-auto shrink-0 gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-zinc-100 dark:border-zinc-800'}>
                  <div>
                    <span className="text-base font-mono font-extrabold text-zinc-900 dark:text-zinc-100">
                      $${book.price.toFixed(2)}
                    </span>
                    <span className="block text-[9.5px] text-zinc-400 font-medium">
                      on {book.retailerName}
                    </span>
                  </div>

                  <a
                    href={book.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
                  >
                    <span>Buy on {book.retailerName}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

              </div>
            ))}
          </div>

          {/* IN-FEED ADVERTISEMENT SLOT (Distinguishable label and dashed styling) */}
          {sortedBooks.length > 6 && (
            <div 
              className="w-full rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/10 p-6 flex flex-col items-center justify-center text-center shadow-3xs transition-all my-4"
              style={{ minHeight: '110px' }}
              aria-label="Sponsored Advertisement Space"
            >
              <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none mb-1">
                ADVERTISEMENT
              </span>
              <span className="text-[9.5px] font-medium text-zinc-400/80 dark:text-zinc-500/80">
                Third-Party Sponsored Placement
              </span>
            </div>
          )}

          {/* Remaining Books */}
          {sortedBooks.length > 6 && (
            <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {sortedBooks.slice(6).map(book => (
                <div
                  key={book.id}
                  className={viewMode === 'grid'
                    ? 'bg-white dark:bg-[#18181b] border border-zinc-150/90 dark:border-zinc-850 rounded-2xl p-5 flex flex-col justify-between shadow-2xs hover:shadow-md transition duration-200 relative group'
                    : 'bg-white dark:bg-[#18181b] border border-zinc-150/90 dark:border-zinc-850 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-2xs hover:shadow-md transition duration-200'
                  }
                >
                  <div className={viewMode === 'grid' ? 'space-y-4' : 'flex items-start gap-4 flex-grow min-w-0'}>
                    
                    {/* Cover & Info */}
                    <div className="flex gap-4">
                      <div className="w-20 h-28 shrink-0 rounded-lg overflow-hidden shadow-xs">
                        <ShopBookCover book={book} />
                      </div>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        {book.badge && (
                          <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 bg-amber-500/10 text-[#f5891f] rounded-md mb-1">
                            {book.badge}
                          </span>
                        )}
                        <h3 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-2">
                          {book.title}
                        </h3>
                        <p className="text-xs text-zinc-550 dark:text-zinc-400 font-medium">
                          by {book.author}
                        </p>
                        
                        {/* Rating with official attribution */}
                        <div className="flex items-center gap-1.5 text-[10.5px] text-zinc-500 dark:text-zinc-400 font-semibold pt-0.5">
                          <div className="flex items-center text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span className="ml-1 font-bold">{book.rating}</span>
                          </div>
                          <span>•</span>
                          <span className="text-[10px] text-zinc-400">({book.reviewsCount} via {book.ratingSource})</span>
                        </div>
                      </div>
                    </div>

                    {/* Synopsis snippet */}
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                      {book.description}
                    </p>
                  </div>

                  {/* Price and CTA Button */}
                  <div className={viewMode === 'grid' ? 'pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between mt-4' : 'flex md:flex-col items-center md:items-end justify-between w-full md:w-auto shrink-0 gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-zinc-100 dark:border-zinc-800'}>
                    <div>
                      <span className="text-base font-mono font-extrabold text-zinc-900 dark:text-zinc-100">
                        $${book.price.toFixed(2)}
                      </span>
                      <span className="block text-[9.5px] text-zinc-400 font-medium">
                        on {book.retailerName}
                      </span>
                    </div>

                    <a
                      href={book.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
                    >
                      <span>Buy on {book.retailerName}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DISCLOSURE & LEGAL MODAL */}
      {showDisclosureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 max-w-lg w-full shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-150 dark:border-zinc-800">
              <h3 className="text-base font-bold font-serif text-zinc-900 dark:text-white flex items-center gap-2">
                <Info className="w-4 h-4 text-[#f5891f]" />
                <span>Affiliate & Privacy Transparency</span>
              </h3>
              <button 
                onClick={() => setShowDisclosureModal(false)}
                className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed max-h-96 overflow-y-auto pr-1">
              <div>
                <h4 className="font-bold text-zinc-900 dark:text-zinc-100 mb-1">FTC Affiliate Marketing Disclosure</h4>
                <p>
                  Cozy Book Reader participates in affiliate marketing programs, including Bookshop.org and Amazon Associates. When you click on links to purchase books and complete a transaction, this site may earn a referral commission. Qualifying purchases earn referral fees at no extra cost to you.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-zinc-900 dark:text-zinc-100 mb-1">Strict Personal Privacy Guarantee</h4>
                <p>
                  Cozy Book Reader operates on a strict local-first architecture. This Shop page is a static editorial catalog. It does <strong>not</strong> inspect, transmit, or attach any of your uploaded PDF files, reading bookmarks, or progress data to outbound affiliate links or external retailers.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-zinc-900 dark:text-zinc-100 mb-1">External Third-Party Retailer Notice</h4>
                <p>
                  Clicking an affiliate link navigates you to a third-party retailer (e.g., Bookshop.org or Amazon), which maintains its own independent privacy policies, terms of service, and cookie tracking outside our control.
                </p>
              </div>

              <div className="pt-2 text-[10.5px] text-zinc-400 border-t border-zinc-100 dark:border-zinc-800">
                Last Updated: {AFFILIATE_CONFIG.lastUpdated}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowDisclosureModal(false)}
                className="px-5 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold rounded-xl shadow-xs transition cursor-pointer text-xs"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
