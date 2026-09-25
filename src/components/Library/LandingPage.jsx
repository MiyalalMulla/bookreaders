import React, { useEffect, useRef, useState } from 'react';
import { useReader } from '../../stores/readerStore';
import { Book, Shield, Sparkles, Volume2, Headphones, Layers, Upload, ArrowRight, Eye, HelpCircle, X, ShoppingBag } from 'lucide-react';

export default function LandingPage() {
  const { uploadBookFile } = useReader();
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);

  // Dynamic SEO Metadata Injection on Mount
  useEffect(() => {
    // 1. Set page title
    const originalTitle = document.title;
    document.title = "Cozy Book Reader — A Beautiful, Private PDF Book Reader";

    // 2. Helper to set/create meta tags
    const setMetaTag = (property, content, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let tag = document.querySelector(`meta[${attribute}="${property}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, property);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    // 3. Inject standard SEO Meta Tags
    setMetaTag('description', 'Turn any PDF into a cozy reading experience. A local-first, private PDF reader with custom themes, ambient sounds, lighting effects, and audiobook narration.');
    setMetaTag('keywords', 'PDF reader, ebook reader, audiobook, private reading app, local-first reader, ambient sounds, reading lamp, e-reader');
    setMetaTag('author', 'Cozy Book Reader');

    // 4. Inject Open Graph (Social sharing cards)
    setMetaTag('og:title', 'Cozy Book Reader — A Beautiful, Private PDF Book Reader', true);
    setMetaTag('og:description', 'Turn any PDF into a cozy reading sanctuary. Customize lighting, play ambient loops, and listen to free narration—100% private and offline.', true);
    setMetaTag('og:type', 'website', true);
    setMetaTag('og:url', window.location.origin, true);
    setMetaTag('og:image', `${window.location.origin}/favicon.svg`, true); // Sized preview thumbnail

    // 5. Inject Twitter Cards
    setMetaTag('twitter:card', 'summary');
    setMetaTag('twitter:title', 'Cozy Book Reader — A Beautiful, Private PDF Book Reader');
    setMetaTag('twitter:description', 'A local-first, private PDF reader with custom themes, ambient sounds, lighting effects, and audiobook narration.');

    // 6. Inject Structured Data JSON-LD Schema
    let schemaScript = document.getElementById('json-ld-schema');
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'json-ld-schema';
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }
    schemaScript.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "Cozy Book Reader",
      "description": "A private, local-first PDF book reader with customizable reading themes, procedural ambient sound loops, and audiobook voice narration.",
      "applicationCategory": "ReadingApplication",
      "operatingSystem": "All",
      "browserRequirements": "Requires HTML5 support",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    });

    return () => {
      // Restore original page title
      document.title = originalTitle;
      // Remove JSON-LD script on unmount
      if (schemaScript) schemaScript.remove();
    };
  }, []);

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === "application/pdf") {
        setIsUploading(true);
        try {
          await uploadBookFile(file);
        } catch (err) {
          console.error(err);
          alert("Failed to ingest PDF. Please check that it is a valid document.");
        } finally {
          setIsUploading(false);
        }
      } else {
        alert("Please upload a PDF file.");
      }
    }
  };

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-zinc-800 flex flex-col font-sans select-none antialiased">
      
      {/* Hidden file input for single-click CTA upload flow */}
      <input 
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header Bar */}
      <header className="max-w-6xl w-full mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Book className="h-7 w-7 text-amber-500" />
          <h1 className="text-xl font-serif font-bold tracking-tight text-zinc-900">
            Cozy Book Reader
          </h1>
        </div>
        <nav className="flex items-center gap-3 sm:gap-6">
          <a href="#features" className="hidden sm:inline-block text-xs font-semibold text-zinc-550 hover:text-amber-500 transition">
            Features
          </a>
          <a href="#how-it-works" className="hidden sm:inline-block text-xs font-semibold text-zinc-550 hover:text-amber-500 transition">
            How It Works
          </a>
          <a href="#privacy" className="hidden sm:inline-block text-xs font-semibold text-zinc-550 hover:text-amber-500 transition">
            Privacy
          </a>
          <button 
            onClick={triggerUpload}
            className="text-xs font-bold px-4 py-2.5 min-h-[38px] bg-amber-500 hover:bg-amber-600 text-white rounded-xl transition shadow-sm cursor-pointer flex items-center justify-center"
          >
            Upload PDF
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl w-full mx-auto px-4 py-16 md:py-24 grid md:grid-cols-12 gap-12 items-center">
        
        {/* Left Side: Call to Action copy */}
        <div className="md:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-700 rounded-full text-[11px] font-bold tracking-wider uppercase">
            <Shield className="w-3.5 h-3.5" />
            100% Private & Local-First
          </div>
          
          <h2 className="text-4xl md:text-5xl font-serif font-extrabold text-zinc-900 leading-tight">
            Turn any PDF into a cozy reading experience.
          </h2>
          
          <p className="text-zinc-650 text-base leading-relaxed max-w-lg">
            Create your perfect reading sanctuary. Customize page lighting, play procedurally synthesized ambient loops (rain, ocean waves), and listen to browser narration—completely free in your browser with no signups.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <button
              onClick={triggerUpload}
              disabled={isUploading}
              className="px-7 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md transition duration-200 cursor-pointer flex items-center justify-center gap-2 group"
            >
              {isUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Ingesting PDF...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Start Reading Free</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
            <a 
              href="#features"
              className="px-7 py-3.5 bg-white border border-zinc-200 hover:border-zinc-350 text-zinc-700 font-bold rounded-xl shadow-sm transition duration-200 text-center flex items-center justify-center gap-1.5"
            >
              <span>See How it Works</span>
            </a>
          </div>

          <p className="text-[11px] text-zinc-400">
            Supports EPUB/PDF. Files process entirely in memory. Zero account required.
          </p>
        </div>

        {/* Right Side: CSS Mockup of actual Cozy Reading Book UI */}
        <div className="md:col-span-6 flex justify-center">
          <div className="w-full max-w-[480px] aspect-[4/3] relative rounded-2xl border border-zinc-200 bg-[#16130e] shadow-2xl p-4 flex flex-col justify-between overflow-hidden">
            {/* Lamp Spotlight Effect overlay */}
            <div 
              className="absolute inset-0 pointer-events-none z-10"
              style={{
                background: 'radial-gradient(circle 180px at 50% 45%, rgba(255, 205, 130, 0.08) 0%, rgba(255, 190, 100, 0.02) 65%, rgba(0, 0, 0, 0) 90%)'
              }}
            />

            {/* Mock Header Toolbar */}
            <div className="w-full flex items-center justify-between border-b border-white/5 pb-2">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500/50" />
                <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
                <div className="w-2 h-2 rounded-full bg-green-500/50" />
              </div>
              <div className="text-[10px] text-white/40 font-mono tracking-wider font-semibold">COZY BOOK ACTIVE</div>
              <div className="w-4 h-4 rounded bg-white/10" />
            </div>

            {/* Open Book Spread mockup */}
            <div className="flex gap-4 items-start justify-center flex-grow py-6 px-2 relative">
              {/* Spine Crease crease shadow */}
              <div 
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-6 pointer-events-none z-20"
                style={{
                  background: 'linear-gradient(to right, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.18) 100%)'
                }}
              />

              {/* Left Page card */}
              <div className="w-1/2 aspect-[3/4] bg-[#f4e8d0] rounded border border-black/5 p-3 flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="space-y-1.5 pt-1">
                  <div className="h-2 w-16 bg-[#3a2f22]/20 rounded mb-3" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-11/12 bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-3/4 bg-[#3a2f22]/15 rounded" />
                </div>
                <div className="text-[7px] text-[#3a2f22]/40 text-center">Page 12</div>
              </div>

              {/* Right Page card */}
              <div className="w-1/2 aspect-[3/4] bg-[#f4e8d0] rounded border border-black/5 p-3 flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div className="space-y-1.5 pt-1">
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-10/12 bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-full bg-[#3a2f22]/15 rounded" />
                  <div className="h-1 w-4/5 bg-[#3a2f22]/15 rounded" />
                </div>
                <div className="text-[7px] text-[#3a2f22]/40 text-center">Page 13</div>
              </div>
            </div>

            {/* Mock Bottom controls bar */}
            <div className="w-full flex items-center justify-between border-t border-white/5 pt-2">
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[8px] text-white/50">🎧</div>
                <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[8px] text-white/50">💡</div>
              </div>
              <div className="h-1.5 w-24 bg-white/15 rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-amber-500" />
              </div>
              <div className="text-[9px] text-white/40 font-semibold font-serif">12 / 240</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="border-t border-zinc-200 bg-white py-20">
        <div className="max-w-6xl w-full mx-auto px-4">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
            <h3 className="text-3xl font-serif font-bold text-zinc-900">
              Cozy, simple, and beautifully private.
            </h3>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Designed from scratch to sit quietly in the background, giving you a calm workspace for reading, studying, or listening.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1: Private & Local-first */}
            <div className="p-6 rounded-2xl border border-zinc-150 space-y-4 hover:border-amber-500/30 transition shadow-sm bg-stone-50/50">
              <div className="w-10 h-10 bg-amber-50 rounded-xl text-amber-600 flex items-center justify-center shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-zinc-900 text-base font-serif">Local-First & Private</h4>
              <p className="text-zinc-650 text-xs leading-relaxed">
                Your books and progress are saved in your browser (IndexedDB). Files never upload to any remote server.
              </p>
            </div>

            {/* Feature 2: Customizable themes */}
            <div className="p-6 rounded-2xl border border-zinc-150 space-y-4 hover:border-amber-500/30 transition shadow-sm bg-stone-50/50">
              <div className="w-10 h-10 bg-amber-50 rounded-xl text-amber-600 flex items-center justify-center shadow-sm">
                <Layers className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-zinc-900 text-base font-serif">Atmospheric Themes</h4>
              <p className="text-zinc-650 text-xs leading-relaxed">
                Choose from Paper Light, Ivory, Sepia, Night, or AMOLED, plus the specialized warm-contrast Reading Lamp theme.
              </p>
            </div>

            {/* Feature 3: Ambient sounds */}
            <div className="p-6 rounded-2xl border border-zinc-150 space-y-4 hover:border-amber-500/30 transition shadow-sm bg-stone-50/50">
              <div className="w-10 h-10 bg-amber-50 rounded-xl text-amber-600 flex items-center justify-center shadow-sm">
                <Volume2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-zinc-900 text-base font-serif">Procedural Audio Mixer</h4>
              <p className="text-zinc-650 text-xs leading-relaxed">
                Create cozy soundscapes. Play loops of Rain, Waterfall, Ocean Waves, Birds, Fireplace, or Cafe babble dynamically.
              </p>
            </div>

            {/* Feature 4: Lighting presets */}
            <div className="p-6 rounded-2xl border border-zinc-150 space-y-4 hover:border-amber-500/30 transition shadow-sm bg-stone-50/50">
              <div className="w-10 h-10 bg-amber-50 rounded-xl text-amber-600 flex items-center justify-center shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-zinc-900 text-base font-serif">Soft Lighting Vignettes</h4>
              <p className="text-zinc-650 text-xs leading-relaxed">
                Reduce computer glare. Overlay soft candlelight flickers, moonlight glow, or centered lamp spotlight pools.
              </p>
            </div>

            {/* Feature 5: Audiobook mode */}
            <div className="p-6 rounded-2xl border border-zinc-150 space-y-4 hover:border-amber-500/30 transition shadow-sm bg-stone-50/50">
              <div className="w-10 h-10 bg-amber-50 rounded-xl text-amber-600 flex items-center justify-center shadow-sm">
                <Headphones className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-zinc-900 text-base font-serif">Audiobook Narration</h4>
              <p className="text-zinc-650 text-xs leading-relaxed">
                Listen sentence-by-sentence. Integrates local browser SpeechSynthesis voices, sentence highlight tracking, and auto-turns.
              </p>
            </div>

            {/* Feature 6: 3D Book View */}
            <div className="p-6 rounded-2xl border border-zinc-150 space-y-4 hover:border-amber-500/30 transition shadow-sm bg-stone-50/50">
              <div className="w-10 h-10 bg-amber-50 rounded-xl text-amber-600 flex items-center justify-center shadow-sm">
                <Book className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-zinc-900 text-base font-serif">Realistic Page-Flip View</h4>
              <p className="text-zinc-650 text-xs leading-relaxed">
                Bring books to life. Flip through a physical hardcover book mockup layout featuring page-turns curls and audio snaps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* "How It Works" 3-step section */}
      <section id="how-it-works" className="py-20 bg-stone-50/50">
        <div className="max-w-6xl w-full mx-auto px-4">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
            <h3 className="text-3xl font-serif font-bold text-zinc-900">
              Start reading in seconds.
            </h3>
            <p className="text-zinc-500 text-sm leading-relaxed">
              No logins, no cookies, no subscriptions. Just pure, immersive reading.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 bg-white border border-zinc-200 rounded-full flex items-center justify-center font-bold text-amber-600 text-lg shadow-sm">
                1
              </div>
              <h4 className="font-bold font-serif text-zinc-900">Upload your PDF</h4>
              <p className="text-zinc-500 text-xs leading-relaxed max-w-xs">
                Drag and drop your document onto the landing page. It opens instantly in memory.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 bg-white border border-zinc-200 rounded-full flex items-center justify-center font-bold text-amber-600 text-lg shadow-sm">
                2
              </div>
              <h4 className="font-bold font-serif text-zinc-900">Pick your atmosphere</h4>
              <p className="text-zinc-500 text-xs leading-relaxed max-w-xs">
                Toggle a sepia theme, fade in raindrop audio, and turn on the reading lamp vignette overlay.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-12 h-12 bg-white border border-zinc-200 rounded-full flex items-center justify-center font-bold text-amber-600 text-lg shadow-sm">
                3
              </div>
              <h4 className="font-bold font-serif text-zinc-900">Read or Listen</h4>
              <p className="text-zinc-500 text-xs leading-relaxed max-w-xs">
                Turn pages using arrow keys, select words to search, or let the narrator read. Everything saves locally.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Privacy Section */}
      <section id="privacy" className="py-20 bg-white border-t border-zinc-200">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <div className="w-14 h-14 bg-amber-50 rounded-full text-amber-600 flex items-center justify-center mx-auto shadow-sm">
            <Shield className="w-7 h-7" />
          </div>
          <h3 className="text-3xl font-serif font-bold text-zinc-900">
            A reader that respects your privacy.
          </h3>
          <p className="text-zinc-650 text-sm leading-relaxed max-w-2xl mx-auto">
            Most modern readers track which pages you open, what time you read, and upload your files to server drives. Cozy Book Reader operates on a different philosophy: **your reading history is your business**. All files remain sandbox-isolated inside your browser cache.
          </p>
          <div className="inline-flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-500 font-semibold pt-4">
            <div className="flex items-center gap-1.5">
              <span>✓</span> Zero server file uploads
            </div>
            <div className="flex items-center gap-1.5">
              <span>✓</span> No tracking pixels or logs
            </div>
            <div className="flex items-center gap-1.5">
              <span>✓</span> Works 100% offline
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="py-16 bg-stone-100/50 border-t border-zinc-200 text-center space-y-6">
        <h3 className="text-2xl font-serif font-bold text-zinc-900">Ready to build your reading space?</h3>
        <p className="text-zinc-500 text-xs">Ingest your first book instantly. Free forever.</p>
        <button
          onClick={triggerUpload}
          className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-md transition duration-200 cursor-pointer inline-flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          <span>Upload PDF & Read</span>
        </button>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-200/80 bg-stone-50 py-10 text-xs text-zinc-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2 mb-1.5 text-zinc-700 font-bold font-serif">
              <Book className="w-4 h-4 text-amber-500" />
              <span>Cozy Book Reader</span>
            </div>
            <p>Your private, local-first ebook reading sanctuary.</p>
          </div>
          <div className="flex flex-col md:items-end gap-2">
            <div className="flex flex-wrap justify-center md:justify-end gap-4 font-semibold text-zinc-500 text-xs">
              <a href="#features" className="hover:text-amber-500 transition">Features</a>
              <button 
                onClick={() => setShowLegalModal(true)} 
                className="hover:text-amber-500 transition cursor-pointer text-xs font-semibold"
              >
                Privacy Policy & Disclaimers
              </button>
            </div>
            <p>© {new Date().getFullYear()} Cozy Book Reader. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* LEGAL & AFFILIATE DISCLAIMER MODAL */}
      {showLegalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-zinc-200 max-w-xl w-full shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-150">
              <h3 className="text-base font-bold font-serif text-zinc-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-500" />
                <span>Privacy Policy & Legal Disclaimers</span>
              </h3>
              <button 
                onClick={() => setShowLegalModal(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-zinc-600 leading-relaxed max-h-96 overflow-y-auto pr-1">
              <div>
                <h4 className="font-bold text-zinc-900 text-sm mb-1">1. Local-First Privacy Policy</h4>
                <p>
                  Cozy Book Reader is an offline-capable, local-first web application. All PDF documents you upload, along with your reading progress, annotations, highlights, bookmarks, and appearance preferences, are stored strictly on your local device within browser IndexedDB storage.
                </p>
                <p className="mt-1 font-semibold text-zinc-700">
                  No book files or personal reading habits are ever transmitted to, stored on, or synchronized with our servers or any third-party database.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-zinc-900 text-sm mb-1">2. Affiliate Marketing Disclosure (FTC Compliance)</h4>
                <p>
                  Cozy Book Reader participates in affiliate marketing programs, including Bookshop.org and Amazon Associates. When users navigate through external bookstore links located in our Shop marketplace section and complete a qualifying purchase, this site may earn a referral commission at no additional cost to you.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-zinc-900 text-sm mb-1">3. Third-Party Retailer Privacy Practices</h4>
                <p>
                  Clicking an affiliate link directs you to an external third-party retailer website. These external platforms operate under their own independent terms of service, cookie practices, and privacy policies outside of Cozy Book Reader's control. Cozy Book Reader does not transmit or attach your local library data, reading history, or personal identifiers to outbound affiliate links.
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-150 text-[10.5px] text-zinc-400 font-mono">
                Last Updated: September 1, 2026
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-zinc-100">
              <button
                onClick={() => setShowLegalModal(false)}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-xs transition cursor-pointer text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
