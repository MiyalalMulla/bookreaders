/**
 * Runtime Environment Detection Utility
 * Safely differentiates between standard Website and Chrome Extension environments.
 */

// Detects if running inside a Chrome/Chromium Extension context
export const isExtension = typeof window !== 'undefined' && 
                           window.location.protocol === 'chrome-extension:' &&
                           typeof chrome !== 'undefined' && 
                           typeof chrome.runtime !== 'undefined' && 
                           Boolean(chrome.runtime?.id);

export const isWebsite = !isExtension;

export const getRuntimeType = () => (isExtension ? 'extension' : 'website');

export default {
  isExtension,
  isWebsite,
  getRuntimeType
};
