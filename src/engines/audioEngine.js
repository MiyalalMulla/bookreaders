// Browser SpeechSynthesis API Engine
let currentUtterance = null;

export const getAvailableVoices = () => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  
  // Clean voices to remove duplicate and non-local engines where possible
  return window.speechSynthesis.getVoices().map((voice, idx) => ({
    id: voice.voiceURI || voice.name || String(idx),
    name: voice.name,
    lang: voice.lang,
    default: voice.default,
    localService: voice.localService,
    rawVoice: voice // Store reference to the actual voice object
  }));
};

// Register callback for when voices load asynchronously
export const registerVoicesChangedCallback = (callback) => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  
  window.speechSynthesis.onvoiceschanged = () => {
    callback(getAvailableVoices());
  };
};

export const speakSentence = (text, options = {}, onEnd, onError) => {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    if (onError) onError(new Error('TTS Speech synthesis is not supported.'));
    return;
  }

  // Cancel any active speech
  window.speechSynthesis.cancel();

  if (!text || text.trim() === '') {
    if (onEnd) onEnd();
    return;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    currentUtterance = utterance;
    
    // Find matching native voice object
    if (options.voiceId) {
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(v => (v.voiceURI === options.voiceId || v.name === options.voiceId));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
    }
    
    // Set speech attributes
    utterance.rate = options.rate !== undefined ? options.rate : 1.0; // 0.5x to 2x
    utterance.volume = options.volume !== undefined ? options.volume : 1.0; // 0 to 1.0
    utterance.pitch = 1.0;

    utterance.onend = () => {
      if (currentUtterance === utterance) {
        currentUtterance = null;
        if (onEnd) onEnd();
      }
    };

    utterance.onerror = (event) => {
      // 'interrupted' is thrown normally when cancel() is called
      if (event.error === 'interrupted') {
        return;
      }
      console.warn('SpeechSynthesis utterance error:', event.error);
      if (currentUtterance === utterance) {
        currentUtterance = null;
        if (onError) onError(event);
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch (error) {
    console.error('SpeechSynthesis speaking error:', error);
    if (onError) onError(error);
  }
};

export const pauseSpeech = () => {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.pause();
  }
};

export const resumeSpeech = () => {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.resume();
  }
};

export const stopSpeech = () => {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    currentUtterance = null;
    window.speechSynthesis.cancel();
  }
};
