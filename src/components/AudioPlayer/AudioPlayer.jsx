import React from 'react';
import { useReader } from '../../stores/readerStore';
import { Play, Pause, Square, SkipForward, SkipBack } from 'lucide-react';

export default function AudioPlayer() {
  const {
    isAudioPlaying,
    playAudiobook,
    pauseAudiobook,
    stopAudiobook,
    skipNextSentence,
    skipPrevSentence,
    audioSpeed,
    setAudioSpeed,
    selectedVoice,
    setSelectedVoice,
    availableVoices,
    sentences,
    currentSentenceIndex,
    selectNarratorSentence,
    
    // Ambient sound shortcuts for mixing in the player bar
    ambientSound,
    ambientVolume,
    setAmbientVolume,
    isAmbientPlaying,
    setIsAmbientPlaying
  } = useReader();

  const handleProgressChange = (e) => {
    const targetIdx = Number(e.target.value);
    selectNarratorSentence(targetIdx);
  };

  const getAmbientShortName = (id) => {
    switch (id) {
      case 'rain': return '🌧 Rain';
      case 'waterfall': return '🌊 Water';
      case 'ocean': return '🌊 Ocean';
      case 'forest': return '🌲 Birds';
      case 'fireplace': return '🔥 Fire';
      case 'cafe': return '☕ Cafe';
      default: return '🔇 Muted';
    }
  };

  return (
    <div className="audio-player-container border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#1a1a1e]/95 backdrop-blur-md p-4 flex flex-col items-center gap-3 w-full shadow-2xl">
      
      {/* 1. Audiobook navigation and Sentence progress bar */}
      <div className="flex flex-col md:flex-row items-center gap-4 w-full max-w-4xl">
        {/* Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={skipPrevSentence}
            disabled={sentences.length === 0}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400 disabled:opacity-40 transition cursor-pointer"
            title="Previous sentence"
          >
            <SkipBack className="h-5 w-5" />
          </button>
          
          <button
            onClick={isAudioPlaying ? pauseAudiobook : playAudiobook}
            disabled={sentences.length === 0}
            className="p-3 bg-amber-500 hover:bg-amber-600 text-white rounded-full shadow-md hover:scale-105 transition active:scale-95 cursor-pointer"
            title={isAudioPlaying ? "Pause" : "Play Narration"}
          >
            {isAudioPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
          </button>

          <button
            onClick={stopAudiobook}
            disabled={sentences.length === 0}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-650 dark:text-zinc-400 disabled:opacity-40 transition cursor-pointer"
            title="Stop narration"
          >
            <Square className="h-5 w-5 fill-current text-zinc-550" />
          </button>
          
          <button
            onClick={skipNextSentence}
            disabled={sentences.length === 0}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-[#f5891f] disabled:opacity-40 transition cursor-pointer"
            title="Next sentence"
          >
            <SkipForward className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Slider */}
        <div className="flex-1 flex items-center gap-3 w-full">
          <span className="text-[10px] font-mono font-bold text-zinc-400">
            {sentences.length > 0 ? currentSentenceIndex + 1 : 0}/{sentences.length}
          </span>
          <input
            type="range"
            min="0"
            max={sentences.length > 0 ? sentences.length - 1 : 0}
            value={currentSentenceIndex}
            onChange={handleProgressChange}
            disabled={sentences.length === 0}
            className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-40"
          />
        </div>
      </div>

      {/* 2. Audio control details & Integrated ambient sound mixer */}
      <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4 w-full max-w-4xl text-xs pt-1 border-t border-zinc-100 dark:border-zinc-850">
        
        {/* Speed */}
        <div className="flex items-center justify-center md:justify-start gap-2">
          <span className="text-zinc-400">Speed:</span>
          <select
            value={audioSpeed}
            onChange={(e) => setAudioSpeed(Number(e.target.value))}
            className="px-2 py-2 min-h-[40px] rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 cursor-pointer text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500"
          >
            <option value={0.5}>0.5x</option>
            <option value={0.75}>0.75x</option>
            <option value={1}>1.0x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
            <option value={1.75}>1.75x</option>
            <option value={2}>2.0x</option>
          </select>
        </div>

        {/* Voice selection */}
        <div className="flex items-center justify-center gap-2">
          <span className="text-zinc-400">Voice:</span>
          <select
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            className="px-2 py-2 min-h-[40px] rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 max-w-[180px] md:max-w-[200px] truncate cursor-pointer text-xs"
          >
            <option value="">Browser Default</option>
            {availableVoices.map((voice) => (
              <option key={voice.id} value={voice.id}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>

        {/* Integrated Ambient Sound Mixer */}
        <div className="flex items-center justify-center md:justify-end gap-2">
          {ambientSound !== 'none' ? (
            <button
              onClick={() => setIsAmbientPlaying(!isAmbientPlaying)}
              className={`font-semibold flex items-center gap-1 transition ${
                isAmbientPlaying ? 'text-amber-500' : 'text-zinc-400 hover:text-zinc-650'
              }`}
              title="Toggle Ambient Sound"
            >
              {getAmbientShortName(ambientSound)}
            </button>
          ) : (
            <span className="text-zinc-400">Ambient Sound: Off</span>
          )}
          
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={ambientVolume}
            onChange={(e) => {
              setAmbientVolume(Number(e.target.value));
              if (!isAmbientPlaying) setIsAmbientPlaying(true);
            }}
            disabled={ambientSound === 'none'}
            className="w-24 h-1 bg-zinc-200 dark:bg-zinc-800 rounded appearance-none cursor-pointer accent-amber-500 disabled:opacity-40"
            title="Ambient volume mixing level"
          />
        </div>

      </div>

    </div>
  );
}
