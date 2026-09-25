/**
 * Splitting extracted page text into clean paragraphs
 */
export const splitParagraphs = (text) => {
  if (!text) return [];
  return text
    .split(/\n{2,}/) // Split by double newlines or more
    .map(p => p.replace(/\s+/g, ' ').trim()) // Clean whitespaces within paragraph
    .filter(p => p.length > 0);
};

/**
 * Splitting a paragraph into sentences.
 * Takes care of basic abbreviations (e.g., Mr., Mrs., Dr., etc.) to avoid false splits.
 */
export const splitSentences = (paragraphText) => {
  if (!paragraphText) return [];
  
  // Custom sentence splitter rule that tries to preserve abbreviations
  const sentenceEndRegex = /(?<!\b(?:Mr|Mrs|Ms|Dr|Sr|Jr|Prof|Co|Ltd|Inc|vs|eg|ie|ca|approx|etc)\.)(?<=[.!?])\s+/gi;
  
  return paragraphText
    .split(sentenceEndRegex)
    .map(s => s.trim())
    .filter(s => s.length > 0);
};

/**
 * Searches for case-insensitive matches of a query string within a text block.
 * Returns match positions and contextual snippets.
 */
export const searchInText = (text, query) => {
  if (!text || !query || query.trim() === '') return [];
  
  const matches = [];
  const lowercaseText = text.toLowerCase();
  const lowercaseQuery = query.trim().toLowerCase();
  
  let index = lowercaseText.indexOf(lowercaseQuery);
  
  while (index !== -1) {
    // Generate context snippet around the search match
    const start = Math.max(0, index - 40);
    const end = Math.min(text.length, index + lowercaseQuery.length + 40);
    
    let snippet = text.substring(start, end);
    
    if (start > 0) snippet = '...' + snippet;
    if (end < text.length) snippet = snippet + '...';
    
    matches.push({
      startIndex: index,
      endIndex: index + lowercaseQuery.length,
      snippet: snippet.replace(/\n+/g, ' ').trim()
    });
    
    index = lowercaseText.indexOf(lowercaseQuery, index + 1);
  }
  
  return matches;
};
