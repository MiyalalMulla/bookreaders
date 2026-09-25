// Background Service Worker for Cozy Book Reader Extension (Manifest V3)
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({
    url: chrome.runtime.getURL('index.html')
  });
});
