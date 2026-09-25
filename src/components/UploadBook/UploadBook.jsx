import React, { useState, useRef } from 'react';
import { useReader } from '../../stores/readerStore';
import { Upload, BookOpen } from 'lucide-react';

export default function UploadBook() {
  const { uploadBookFile } = useReader();
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === "application/pdf") {
        await uploadBookFile(file);
      } else {
        alert("Please upload a PDF file.");
      }
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === "application/pdf") {
        await uploadBookFile(file);
      } else {
        alert("Please upload a PDF file.");
      }
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={`relative flex flex-col items-center justify-center border border-dashed rounded-3xl p-8 text-center transition-all duration-300 ${
        isDragActive
          ? 'border-amber-400 bg-amber-500/5 scale-[1.01]'
          : 'border-amber-300 dark:border-amber-900/35 bg-transparent hover:border-amber-400'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFileChange}
      />
      
      {/* Light yellow circular background for upload icon */}
      <div className="p-4 bg-[#fef3e6] dark:bg-amber-500/10 rounded-full text-[#f5891f] mb-4 shadow-2xs">
        <Upload className="h-7 w-7" />
      </div>

      <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2 leading-snug">
        Add a new book to your library
      </h3>
      <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 max-w-[210px] mx-auto mb-5 leading-normal">
        Drag and drop your PDF here, or browse your files. All parsing and reading happens 100% locally.
      </p>

      <button
        onClick={onButtonClick}
        className="flex items-center gap-2 px-5 py-2.5 bg-[#f5891f] hover:bg-[#e27615] text-white font-bold rounded-xl shadow-xs transition duration-200 text-xs cursor-pointer"
      >
        <BookOpen className="h-3.5 w-3.5" />
        Choose PDF
      </button>
    </div>
  );
}
