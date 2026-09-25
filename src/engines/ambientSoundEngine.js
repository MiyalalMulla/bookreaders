// Procedural Ambient Sound Engine using Web Audio API
let audioCtx = null;
let masterGain = null;
let currentSoundId = 'none';
let currentNodes = null; // Store references to active nodes and timers
let isSuspended = false;

// Pre-computed noise buffers to avoid real-time computation overhead
let whiteNoiseBuffer = null;
let pinkNoiseBuffer = null;
let brownNoiseBuffer = null;

const SAMPLE_RATE = 44100;

// Browser Autoplay Policy Helpers to auto-unlock AudioContext on first user interaction
const unlockEvents = ['click', 'keydown', 'mousedown', 'touchstart'];
let hasUserInteracted = false;
let pendingPlayback = null;

const unlockAudioContext = () => {
  hasUserInteracted = true;
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => {
      removeUnlockListeners();
      if (pendingPlayback) {
        startAmbientSound(pendingPlayback.soundId, pendingPlayback.volume);
        pendingPlayback = null;
      }
    }).catch((err) => {
      console.warn("Failed to resume AudioContext on gesture:", err);
    });
  } else {
    removeUnlockListeners();
    if (pendingPlayback) {
      startAmbientSound(pendingPlayback.soundId, pendingPlayback.volume);
      pendingPlayback = null;
    }
  }
};

const addUnlockListeners = () => {
  unlockEvents.forEach(evt => {
    window.addEventListener(evt, unlockAudioContext, { passive: true, once: true });
  });
};

const removeUnlockListeners = () => {
  unlockEvents.forEach(evt => {
    window.removeEventListener(evt, unlockAudioContext);
  });
};

// Initial listener for early user interactions
const registerEarlyInteraction = () => {
  hasUserInteracted = true;
  unlockEvents.forEach(evt => {
    window.removeEventListener(evt, registerEarlyInteraction);
  });
  if (pendingPlayback) {
    unlockAudioContext();
  }
};
unlockEvents.forEach(evt => {
  window.addEventListener(evt, registerEarlyInteraction, { passive: true, once: true });
});

// Initialize Audio Context
const getAudioContext = () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
    
    // Create master gain
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0, audioCtx.currentTime); // Start at 0 for crossfade
    masterGain.connect(audioCtx.destination);
    
    // Build noise buffers
    buildNoiseBuffers(audioCtx);

    // Register unlock listeners if initially blocked/suspended
    if (audioCtx.state === 'suspended') {
      addUnlockListeners();
    }
  }
  return audioCtx;
};

// Build reusable noise buffers
const buildNoiseBuffers = (ctx) => {
  const bufferSize = SAMPLE_RATE * 4; // 4 seconds of noise
  
  // 1. White Noise
  whiteNoiseBuffer = ctx.createBuffer(1, bufferSize, SAMPLE_RATE);
  const whiteData = whiteNoiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    whiteData[i] = Math.random() * 2 - 1;
  }
  
  // 2. Pink Noise (Paul Kellet's refined method)
  pinkNoiseBuffer = ctx.createBuffer(1, bufferSize, SAMPLE_RATE);
  const pinkData = pinkNoiseBuffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    pinkData[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    pinkData[i] *= 0.11; // Rough headroom correction
    b6 = white * 0.115926;
  }
  
  // 3. Brown Noise (Integration of white noise)
  brownNoiseBuffer = ctx.createBuffer(1, bufferSize, SAMPLE_RATE);
  const brownData = brownNoiseBuffer.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    brownData[i] = (lastOut + (0.02 * white)) / 1.02;
    lastOut = brownData[i];
    brownData[i] *= 3.5; // Compensate for volume loss
  }
};

// Create a looping noise source node
const createNoiseSource = (ctx, buffer) => {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
};

// Clean up existing sound nodes and intervals
const cleanupCurrentSound = () => {
  if (!currentNodes) return;
  
  // Stop and disconnect sources
  if (currentNodes.sources) {
    currentNodes.sources.forEach(src => {
      try {
        src.stop();
        src.disconnect();
      } catch (e) {
        // Already stopped
      }
    });
  }
  
  // Disconnect filter and intermediate nodes
  if (currentNodes.nodes) {
    currentNodes.nodes.forEach(node => {
      try {
        node.disconnect();
      } catch (e) {
        // ignore
      }
    });
  }
  
  // Clear timers/intervals
  if (currentNodes.intervals) {
    currentNodes.intervals.forEach(clearInterval);
  }
  
  currentNodes = null;
};

export const startAmbientSound = async (soundId, volume = 0.5) => {
  if (soundId === 'none') {
    pendingPlayback = null;
    if (!audioCtx) return;
  }

  if (!hasUserInteracted) {
    pendingPlayback = { soundId, volume };
    return;
  }

  try {
    const ctx = getAudioContext();
    
    // If browser blocks audio, resume it on user interaction
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (err) {
        console.log("AudioContext is suspended. Waiting for user gesture to unlock.");
      }
    }
    
    if (currentSoundId === soundId && currentNodes) {
      // Just update volume if same sound
      setAmbientVolume(volume);
      return;
    }
    
    // Crossfade out current sound
    if (currentNodes) {
      masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      await new Promise(r => setTimeout(r, 1200));
      cleanupCurrentSound();
    }
    
    currentSoundId = soundId;
    
    if (soundId === 'none') {
      return;
    }
    
    currentNodes = {
      sources: [],
      nodes: [],
      intervals: []
    };
    
    // Setup specific sound synthetics
    switch (soundId) {
      case 'rain':
        setupRainSynth(ctx, currentNodes);
        break;
      case 'waterfall':
        setupWaterfallSynth(ctx, currentNodes);
        break;
      case 'ocean':
        setupOceanSynth(ctx, currentNodes);
        break;
      case 'forest':
        setupForestSynth(ctx, currentNodes);
        break;
      case 'fireplace':
        setupFireplaceSynth(ctx, currentNodes);
        break;
      case 'cafe':
        setupCafeSynth(ctx, currentNodes);
        break;
      default:
        console.warn('Unknown sound ID:', soundId);
        return;
    }
    
    // Start all created sources
    currentNodes.sources.forEach(src => src.start(0));
    
    // Crossfade in new sound
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), ctx.currentTime + 1.5);
  } catch (error) {
    console.error('Failed to start ambient sound:', error);
  }
};

export const stopAmbientSound = async () => {
  if (!audioCtx || currentSoundId === 'none') return;
  
  try {
    const ctx = audioCtx;
    masterGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
    await new Promise(r => setTimeout(r, 1000));
    cleanupCurrentSound();
    currentSoundId = 'none';
  } catch (error) {
    console.error('Error stopping ambient sound:', error);
    cleanupCurrentSound();
    currentSoundId = 'none';
  }
};

export const setAmbientVolume = (volume) => {
  if (!audioCtx || !masterGain) return;
  const ctx = audioCtx;
  // Use exponential ramp for natural hearing volume adjustments
  const v = Math.max(0.0001, volume);
  masterGain.gain.setValueAtTime(masterGain.gain.value, ctx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(v, ctx.currentTime + 0.3);
};

// --- SYNTHESIZERS ---

// 1. Rain Synthesizer
const setupRainSynth = (ctx, store) => {
  // Heavy rain background (Pink noise filtered)
  const backgroundNoise = createNoiseSource(ctx, pinkNoiseBuffer);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1000, ctx.currentTime);
  filter.Q.setValueAtTime(0.8, ctx.currentTime);
  
  const bgGain = ctx.createGain();
  bgGain.gain.setValueAtTime(0.25, ctx.currentTime);
  
  backgroundNoise.connect(filter);
  filter.connect(bgGain);
  bgGain.connect(masterGain);
  
  store.sources.push(backgroundNoise);
  store.nodes.push(filter, bgGain);
  
  // Custom raindrop click generator
  const triggerRaindrop = () => {
    if (isSuspended || currentSoundId !== 'rain') return;
    
    const osc = ctx.createOscillator();
    const dropGain = ctx.createGain();
    const dropFilter = ctx.createBiquadFilter();
    
    osc.type = 'sine';
    // Random frequency between 1500Hz and 3500Hz
    osc.frequency.setValueAtTime(1500 + Math.random() * 2000, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.02);
    
    dropFilter.type = 'highpass';
    dropFilter.frequency.setValueAtTime(1200, ctx.currentTime);
    
    // Randomized drop volume
    dropGain.gain.setValueAtTime(0, ctx.currentTime);
    dropGain.gain.linearRampToValueAtTime(0.015 * Math.random(), ctx.currentTime + 0.002);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.02);
    
    osc.connect(dropFilter);
    dropFilter.connect(dropGain);
    dropGain.connect(masterGain);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.03);
  };
  
  // Periodic raindrop schedule (randomized interval)
  const timer = setInterval(() => {
    const dropCount = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < dropCount; i++) {
      setTimeout(triggerRaindrop, Math.random() * 100);
    }
  }, 120);
  
  store.intervals.push(timer);
};

// 2. Waterfall Synthesizer
const setupWaterfallSynth = (ctx, store) => {
  // Steady, broad roar (mixed brown and pink noise)
  const brownSrc = createNoiseSource(ctx, brownNoiseBuffer);
  const pinkSrc = createNoiseSource(ctx, pinkNoiseBuffer);
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, ctx.currentTime);
  
  const brownGain = ctx.createGain();
  brownGain.gain.setValueAtTime(0.35, ctx.currentTime);
  
  const pinkGain = ctx.createGain();
  pinkGain.gain.setValueAtTime(0.15, ctx.currentTime);
  
  brownSrc.connect(filter);
  pinkSrc.connect(filter);
  
  filter.connect(brownGain);
  brownGain.connect(masterGain);
  
  store.sources.push(brownSrc, pinkSrc);
  store.nodes.push(filter, brownGain, pinkGain);
};

// 3. Ocean Waves Synthesizer
const setupOceanSynth = (ctx, store) => {
  // Swelling tides (pink noise + slow LFO filter & volume modulation)
  const pinkSrc = createNoiseSource(ctx, pinkNoiseBuffer);
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(350, ctx.currentTime);
  
  const waveGain = ctx.createGain();
  waveGain.gain.setValueAtTime(0.2, ctx.currentTime);
  
  pinkSrc.connect(filter);
  filter.connect(waveGain);
  waveGain.connect(masterGain);
  
  store.sources.push(pinkSrc);
  store.nodes.push(filter, waveGain);
  
  // LFO Oscillator to sweep volume and filters automatically
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // ~12 second swell period
  
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(0.12, ctx.currentTime); // swing amplitude
  
  const lfoFilterGain = ctx.createGain();
  lfoFilterGain.gain.setValueAtTime(250, ctx.currentTime); // swing filter frequency
  
  lfo.connect(lfoGain);
  lfoGain.connect(waveGain.gain); // Modulate ocean volume
  
  lfo.connect(lfoFilterGain);
  lfoFilterGain.connect(filter.frequency); // Modulate ocean filter (brighter when louder)
  
  lfo.start();
  
  store.sources.push(lfo);
  store.nodes.push(lfoGain, lfoFilterGain);
};

// 4. Forest / Birds Synthesizer
const setupForestSynth = (ctx, store) => {
  // Background wind (very low brown noise slow modulation)
  const windSrc = createNoiseSource(ctx, brownNoiseBuffer);
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.setValueAtTime(300, ctx.currentTime);
  
  const windGain = ctx.createGain();
  windGain.gain.setValueAtTime(0.15, ctx.currentTime);
  
  windSrc.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(masterGain);
  
  store.sources.push(windSrc);
  store.nodes.push(windFilter, windGain);
  
  // Wind LFO
  const windLfo = ctx.createOscillator();
  windLfo.type = 'sine';
  windLfo.frequency.setValueAtTime(0.05, ctx.currentTime); // 20s breeze cycles
  const windLfoGain = ctx.createGain();
  windLfoGain.gain.setValueAtTime(0.08, ctx.currentTime);
  
  windLfo.connect(windLfoGain);
  windLfoGain.connect(windGain.gain);
  
  windLfo.start();
  store.sources.push(windLfo);
  store.nodes.push(windLfoGain);
  
  // Randomized birds chirps
  const triggerBird = () => {
    if (isSuspended || currentSoundId !== 'forest') return;
    
    const now = ctx.currentTime;
    const notesCount = 2 + Math.floor(Math.random() * 3);
    const startFrequency = 2200 + Math.random() * 1200;
    let noteStartTime = now;
    
    for (let i = 0; i < notesCount; i++) {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFrequency, noteStartTime);
      osc.frequency.exponentialRampToValueAtTime(startFrequency + 800, noteStartTime + 0.07);
      
      noteGain.gain.setValueAtTime(0, noteStartTime);
      noteGain.gain.linearRampToValueAtTime(0.006, noteStartTime + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStartTime + 0.07);
      
      osc.connect(noteGain);
      noteGain.connect(masterGain);
      
      osc.start(noteStartTime);
      osc.stop(noteStartTime + 0.08);
      
      noteStartTime += 0.1; // Delay between chirp notes
    }
  };
  
  // Trigger bird chirps every 3 to 7 seconds
  const timer = setInterval(() => {
    if (Math.random() > 0.4) {
      triggerBird();
    }
  }, 2500);
  
  store.intervals.push(timer);
};

// 5. Fireplace Synthesizer
const setupFireplaceSynth = (ctx, store) => {
  // Low-frequency crackling rumble
  const rumbleSrc = createNoiseSource(ctx, brownNoiseBuffer);
  const rumbleFilter = ctx.createBiquadFilter();
  rumbleFilter.type = 'lowpass';
  rumbleFilter.frequency.setValueAtTime(90, ctx.currentTime);
  
  const rumbleGain = ctx.createGain();
  rumbleGain.gain.setValueAtTime(0.4, ctx.currentTime);
  
  rumbleSrc.connect(rumbleFilter);
  rumbleFilter.connect(rumbleGain);
  rumbleGain.connect(masterGain);
  
  store.sources.push(rumbleSrc);
  store.nodes.push(rumbleFilter, rumbleGain);
  
  // High-pitched wood crackling pops
  const triggerCrackle = () => {
    if (isSuspended || currentSoundId !== 'fireplace') return;
    
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const crackleGain = ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100 + Math.random() * 800, ctx.currentTime);
    
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3500 + Math.random() * 2500, ctx.currentTime);
    filter.Q.setValueAtTime(12, ctx.currentTime);
    
    // Very fast decay click
    crackleGain.gain.setValueAtTime(0, ctx.currentTime);
    crackleGain.gain.linearRampToValueAtTime(0.05 * Math.random(), ctx.currentTime + 0.001);
    crackleGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.012);
    
    osc.connect(filter);
    filter.connect(crackleGain);
    crackleGain.connect(masterGain);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.02);
  };
  
  // Constant fireplace pops schedule
  const timer = setInterval(() => {
    const pops = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < pops; i++) {
      setTimeout(triggerCrackle, Math.random() * 150);
    }
  }, 180);
  
  store.intervals.push(timer);
};

// 6. Cafe Ambience Synthesizer
const setupCafeSynth = (ctx, store) => {
  // Gentle crowd babble (Overlaying 4 bandpassed lowpass voices)
  for (let i = 0; i < 3; i++) {
    const babbleNoise = createNoiseSource(ctx, pinkNoiseBuffer);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(250 + (i * 120), ctx.currentTime);
    filter.Q.setValueAtTime(2.0, ctx.currentTime);
    
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
    
    babbleNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(masterGain);
    
    store.sources.push(babbleNoise);
    store.nodes.push(filter, gainNode);
    
    // Voice babble volume LFO
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.15 + (i * 0.07), ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.02, ctx.currentTime);
    
    lfo.connect(lfoGain);
    lfoGain.connect(gainNode.gain);
    lfo.start();
    
    store.sources.push(lfo);
    store.nodes.push(lfoGain);
  }
  
  // Occasional ceramic cup clinks
  const triggerClink = () => {
    if (isSuspended || currentSoundId !== 'cafe') return;
    
    const osc = ctx.createOscillator();
    const clinkGain = ctx.createGain();
    
    osc.type = 'sine';
    // Very high resonant frequency
    osc.frequency.setValueAtTime(3200 + Math.random() * 2000, ctx.currentTime);
    
    clinkGain.gain.setValueAtTime(0, ctx.currentTime);
    clinkGain.gain.linearRampToValueAtTime(0.008 * Math.random(), ctx.currentTime + 0.003);
    clinkGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2); // Decay tail
    
    osc.connect(clinkGain);
    clinkGain.connect(masterGain);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  };
  
  // Clinks happen every 4 to 12 seconds
  const timer = setInterval(() => {
    if (Math.random() > 0.5) {
      triggerClink();
    }
  }, 4000);
  
  store.intervals.push(timer);
};

// Suspend/Resume on visibility changes (respect browser autoplay constraints)
export const suspendAmbientEngine = () => {
  isSuspended = true;
  if (audioCtx && audioCtx.state === 'running') {
    audioCtx.suspend();
  }
};

export const resumeAmbientEngine = () => {
  isSuspended = false;
  if (audioCtx && audioCtx.state === 'suspended' && currentSoundId !== 'none') {
    audioCtx.resume();
  }
};

// Listen to visibility change tab-focused events
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      suspendAmbientEngine();
    } else {
      resumeAmbientEngine();
    }
  });
}

// Pre-decoded real acoustic audio buffers
let preloadedForwardBuffer = null;
let preloadedBackwardBuffer = null;

// Safe URL resolver for sound assets across Website, Dev Server, and Chrome Extension
export const getSoundUrl = (fileName) => {
  if (typeof chrome !== 'undefined' && chrome.runtime?.getURL && typeof window !== 'undefined' && window.location.protocol === 'chrome-extension:') {
    return chrome.runtime.getURL(`sounds/${fileName}`);
  }
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    const base = import.meta.env?.BASE_URL || '/';
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return new URL(`sounds/${fileName}`, new URL(cleanBase, origin).href).href;
  }
  return `/sounds/${fileName}`;
};

// Preload real page flip sound files into memory for 0ms latency playback
export const preloadPageFlipAudio = async () => {
  if (typeof window === 'undefined') return;
  try {
    const ctx = getAudioContext();
    
    const loadBuffer = async (fileName) => {
      const url = getSoundUrl(fileName);
      try {
        const res = await fetch(url);
        if (res.ok) {
          const arrayBuf = await res.arrayBuffer();
          return await ctx.decodeAudioData(arrayBuf);
        }
      } catch (e) {
        // ignore and fallback
      }
      return null;
    };

    if (!preloadedForwardBuffer) {
      preloadedForwardBuffer = await loadBuffer('page-flip-forward.wav') || 
                               await loadBuffer('page-flip-sound.m4a');
    }

    if (!preloadedBackwardBuffer) {
      preloadedBackwardBuffer = await loadBuffer('page-flip-backward.wav') || 
                                await loadBuffer('page-flip-sound.m4a') || 
                                preloadedForwardBuffer;
    }
  } catch (err) {
    console.warn('Page flip audio preloader notice (using fallback engine):', err);
  }
};

// Eagerly preload audio files on app boot
if (typeof window !== 'undefined') {
  setTimeout(preloadPageFlipAudio, 100);
}

let lastFlipTime = 0;

// Realistic Paper Page Flip Sound Effect (Supports real audio buffer + procedural fallback)
export const playPageFlipSound = (isMuted = false, volume = 0.85, direction = 'forward') => {
  if (isMuted) return;
  
  const nowMs = Date.now();
  // Throttle so sound plays strictly ONCE per page flip (prevent duplicate triggers within 180ms)
  if (nowMs - lastFlipTime < 180) {
    return;
  }
  lastFlipTime = nowMs;

  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    
    // 1. Primary: Play high-fidelity real acoustic audio buffer
    const targetBuffer = direction === 'backward' 
      ? (preloadedBackwardBuffer || preloadedForwardBuffer)
      : (preloadedForwardBuffer || preloadedBackwardBuffer);

    if (targetBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = targetBuffer;
      
      // Subtle natural pitch fluctuation (+/- 3%) so each turn feels organic
      const naturalRate = 0.97 + Math.random() * 0.06;
      source.playbackRate.setValueAtTime(naturalRate, ctx.currentTime);
      
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      
      source.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      source.start(0);
      return;
    }

    // 2. Fallback: Procedural multi-layer acoustic synthesis if audio buffer still loading
    const now = ctx.currentTime;
    const pitchOffset = (Math.random() - 0.5) * 120;
    const duration = direction === 'backward' ? 0.32 : 0.36;

    // Layer 1: Crisp Paper Friction
    if (whiteNoiseBuffer) {
      const rustle = ctx.createBufferSource();
      rustle.buffer = whiteNoiseBuffer;
      
      const rustleFilter = ctx.createBiquadFilter();
      rustleFilter.type = 'bandpass';
      rustleFilter.Q.setValueAtTime(2.8, now);
      rustleFilter.frequency.setValueAtTime(2400 + pitchOffset, now);
      rustleFilter.frequency.exponentialRampToValueAtTime(700, now + duration);
      
      const rustleGain = ctx.createGain();
      rustleGain.gain.setValueAtTime(0.001, now);
      rustleGain.gain.linearRampToValueAtTime(0.20 * volume, now + 0.04);
      rustleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      rustle.connect(rustleFilter);
      rustleFilter.connect(rustleGain);
      rustleGain.connect(ctx.destination);
      
      rustle.start(now);
      rustle.stop(now + duration + 0.05);
    }

    // Layer 2: Air Swish
    if (pinkNoiseBuffer) {
      const swish = ctx.createBufferSource();
      swish.buffer = pinkNoiseBuffer;
      
      const swishFilter = ctx.createBiquadFilter();
      swishFilter.type = 'lowpass';
      swishFilter.frequency.setValueAtTime(1400 + pitchOffset, now);
      swishFilter.frequency.exponentialRampToValueAtTime(320, now + duration);
      
      const swishGain = ctx.createGain();
      swishGain.gain.setValueAtTime(0.001, now);
      swishGain.gain.linearRampToValueAtTime(0.24 * volume, now + 0.06);
      swishGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      
      swish.connect(swishFilter);
      swishFilter.connect(swishGain);
      swishGain.connect(ctx.destination);
      
      swish.start(now);
      swish.stop(now + duration + 0.05);
    }

    // Layer 3: Landing Settle Tap
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    const snapFilter = ctx.createBiquadFilter();
    
    snapOsc.type = 'triangle';
    snapOsc.frequency.setValueAtTime(115 + (Math.random() * 20), now + 0.12);
    snapOsc.frequency.exponentialRampToValueAtTime(45, now + 0.26);
    
    snapFilter.type = 'lowpass';
    snapFilter.frequency.setValueAtTime(240, now + 0.12);
    
    snapGain.gain.setValueAtTime(0, now);
    snapGain.gain.setValueAtTime(0, now + 0.11);
    snapGain.gain.linearRampToValueAtTime(0.14 * volume, now + 0.13);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    
    snapOsc.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(ctx.destination);
    
    snapOsc.start(now + 0.11);
    snapOsc.stop(now + 0.28);

  } catch (e) {
    console.error('Failed to play page flip sound:', e);
  }
};
