import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

import { isExtension } from '../utils/runtime';

// Set local bundled worker for 100% offline & Chrome Extension MV3 CSP compliance
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export const getPdfResourceConfig = () => {
  let wasmUrl = '';
  let cMapUrl = '';
  let standardFontDataUrl = '';
  let iccUrl = '';

  if (isExtension && typeof chrome !== 'undefined' && chrome.runtime?.getURL) {
    wasmUrl = chrome.runtime.getURL('pdfjs/wasm/');
    cMapUrl = chrome.runtime.getURL('pdfjs/cmaps/');
    standardFontDataUrl = chrome.runtime.getURL('pdfjs/standard_fonts/');
    iccUrl = chrome.runtime.getURL('pdfjs/iccs/');
  } else if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    const base = import.meta.env?.BASE_URL || '/';
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    const fullBase = new URL(cleanBase, origin).href;
    
    wasmUrl = new URL('pdfjs/wasm/', fullBase).href;
    cMapUrl = new URL('pdfjs/cmaps/', fullBase).href;
    standardFontDataUrl = new URL('pdfjs/standard_fonts/', fullBase).href;
    iccUrl = new URL('pdfjs/iccs/', fullBase).href;
  }

  return {
    wasmUrl,
    cMapUrl,
    cMapPacked: true,
    standardFontDataUrl,
    iccUrl,
    useWasm: true,
    useWorkerFetch: true
  };
};

export const isValidPdfBuffer = (buffer) => {
  if (!buffer || buffer.byteLength < 4) return false;
  const headerBytes = new Uint8Array(buffer.slice(0, 4));
  // ASCII values: '%' = 37, 'P' = 80, 'D' = 68, 'F' = 70
  return headerBytes[0] === 37 && 
         headerBytes[1] === 80 && 
         headerBytes[2] === 68 && 
         headerBytes[3] === 70;
};

export const loadPDF = async (pdfData) => {
  try {
    let loadingTask;
    let dataToPass = pdfData;
    const config = getPdfResourceConfig();

    // Convert Blob/File objects to ArrayBuffer for PDF.js compatibility
    if (pdfData instanceof Blob) {
      dataToPass = await pdfData.arrayBuffer();
    }

    if (dataToPass instanceof ArrayBuffer || dataToPass instanceof Uint8Array) {
      const bufferToCheck = dataToPass instanceof Uint8Array ? dataToPass.buffer : dataToPass;
      
      const headerStr = new TextDecoder().decode(bufferToCheck.slice(0, 8));
      console.log('PDF load diagnostic - byteLength:', bufferToCheck.byteLength);
      console.log('PDF load diagnostic - first bytes:', headerStr);

      if (!isValidPdfBuffer(bufferToCheck)) {
        const err = new Error(`Invalid PDF header: "${headerStr}". Expected "%PDF-".`);
        err.name = 'InvalidPDFException';
        throw err;
      }

      loadingTask = pdfjsLib.getDocument({
        data: dataToPass,
        ...config
      });
    } else if (typeof dataToPass === 'string') {
      loadingTask = pdfjsLib.getDocument({
        url: dataToPass,
        ...config
      });
    } else {
      loadingTask = pdfjsLib.getDocument({
        ...dataToPass,
        ...config
      });
    }
    
    return await loadingTask.promise;
  } catch (error) {
    console.error('PDF load failed details:', error.name, error.message, error);
    throw error;
  }
};

export const renderPage = (pdfDoc, pageNumber, canvas, scale = 1.5) => {
  let renderTask = null;
  let isCancelled = false;

  const promise = (async () => {
    try {
      const page = await pdfDoc.getPage(pageNumber);
      if (isCancelled) return false;
      
      const viewport = page.getViewport({ scale });
      const context = canvas.getContext('2d');
      
      if (isCancelled) return false;
      // Set canvas dimensions matching viewport
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      
      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };
      
      if (isCancelled) return false;
      renderTask = page.render(renderContext);
      await renderTask.promise;
      return true;
    } catch (error) {
      if (error.name === 'RenderingCancelledException' || isCancelled) {
        // Return false or silent ignore if cancelled
        return false;
      }
      console.error('Render error:', error);
      throw error;
    }
  })();

  return {
    promise,
    cancel: () => {
      isCancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch (e) {
          // ignore
        }
      }
    }
  };
};

export const extractPageText = async (pdfDoc, pageNumber) => {
  try {
    const page = await pdfDoc.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const items = textContent.items;
    
    if (!items || items.length === 0) return '';
    
    // Heuristic: Group lines based on vertical Y position
    let text = '';
    let lastY = null;
    
    for (const item of items) {
      // transform[5] is the Y-coordinate of the text block.
      // In PDF coordinates, Y increases from bottom to top, but item order is top to bottom
      const currentY = item.transform[5];
      
      if (lastY !== null && Math.abs(currentY - lastY) > 6) {
        text += '\n'; // Add line break
      } else if (text !== '' && !text.endsWith(' ') && !item.str.startsWith(' ')) {
        text += ' ';
      }
      text += item.str;
      lastY = currentY;
    }
    
    return text.trim();
  } catch (error) {
    console.error(`Failed to extract text from page ${pageNumber}:`, error);
    return '';
  }
};

export const checkIfScanned = async (pdfDoc) => {
  try {
    const pagesToCheck = Math.min(5, pdfDoc.numPages);
    let totalTextLength = 0;
    
    for (let i = 1; i <= pagesToCheck; i++) {
      const text = await extractPageText(pdfDoc, i);
      totalTextLength += text.replace(/\s+/g, '').length;
    }
    
    // If total text on the first few pages is extremely low, it's likely scanned.
    return totalTextLength < 50;
  } catch (error) {
    console.error('Error checking if PDF is scanned:', error);
    return false;
  }
};

export const generateThumbnail = async (pdfDoc, pageNumber = 1) => {
  try {
    const page = await pdfDoc.getPage(pageNumber);
    const scale = 0.4; // Small scale for thumbnail
    const viewport = page.getViewport({ scale });
    
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const context = canvas.getContext('2d');
    
    // Fill white background in case page has transparent background
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };
    
    await page.render(renderContext).promise;
    return canvas.toDataURL('image/jpeg', 0.7);
  } catch (error) {
    console.error('Error generating thumbnail:', error);
    return null;
  }
};

// Reusable outline dest resolver
const resolveDestPage = async (pdfDoc, dest) => {
  if (!dest) return null;
  try {
    let explicitDest = dest;
    if (typeof dest === 'string') {
      explicitDest = await pdfDoc.getDestination(dest);
    }
    if (Array.isArray(explicitDest) && explicitDest.length > 0) {
      const ref = explicitDest[0];
      // getPageIndex accepts a ref object and returns 0-based page index
      const pageIndex = await pdfDoc.getPageIndex(ref);
      return pageIndex + 1; // Convert to 1-based page number
    }
  } catch (err) {
    console.warn('Error resolving dest page:', err);
  }
  return null;
};

export const extractOutline = async (pdfDoc) => {
  try {
    const rawOutline = await pdfDoc.getOutline();
    if (!rawOutline || rawOutline.length === 0) return [];
    
    const processItems = async (items) => {
      const result = [];
      for (const item of items) {
        const pageNumber = await resolveDestPage(pdfDoc, item.dest);
        const processedItem = {
          title: item.title,
          pageNumber: pageNumber,
          items: item.items && item.items.length > 0 ? await processItems(item.items) : []
        };
        result.push(processedItem);
      }
      return result;
    };
    
    return await processItems(rawOutline);
  } catch (error) {
    console.error('Error extracting PDF outline:', error);
    return [];
  }
};
