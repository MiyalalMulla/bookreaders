import React from 'react';
import { useReader } from '../../stores/readerStore';
import { Volume2, VolumeX, CloudRain, Waves, Flame, Coffee, TreePine } from 'lucide-react';

export default function AmbientSound() {
  const {
    ambientSound,
    setAmbientSound,
    ambientVolume,
    setAmbientVolume,
    isAmbientPlaying,
    setIsAmbientPlaying
  } = useReader();

  const getSoundIcon = (id) => {
    switch (id) {
      case 'rain':
        return <CloudRain className="h-4.5 w-4.5 text-blue-450" />;
      case 'waterfall':
        return <Waves className="h-4.5 w-4.5 text-cyan-500" />;
      case 'ocean':
        return <Waves className="h-4.5 w-4.5 text-sky-550" />;
      case 'forest':
        return <TreePine className="h-4.5 w-4.5 text-emerald-500" />;
      case 'fireplace':
        return <Flame className="h-4.5 w-4.5 text-orange-500" />;
      case 'cafe':
        return <Coffee className="h-4.5 w-4.5 text-amber-700" />;
      default:
        return <VolumeX className="h-4.5 w-4.5 text-zinc-550" />;
    }
  };

  const sounds = [
    { id: 'rain', name: 'Rain Shower' },
    { id: 'waterfall', name: 'Waterfall' },
    { id: 'ocean', name: 'Ocean Waves' },
    { id: 'forest', name: 'Forest Birds' },
    { id: 'fireplace', name: 'Cozy Fire' },
    { id: 'cafe', name: 'Cafe Murmur' },
  ];

  return (
    <div className="space-y-4 text-sm">
      {/* 1. Play/Pause toggle and Master Ambient Volume */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsAmbientPlaying(!isAmbientPlaying)}
          className={`p-2.5 rounded-xl border flex items-center justify-center transition duration-200 ${
            isAmbientPlaying
              ? 'bg-amber-500 text-white border-amber-500 shadow-md'
              : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300'
          }`}
          title={isAmbientPlaying ? "Mute ambient sound" : "Play ambient sound"}
        >
          {isAmbientPlaying ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </button>
        
        <div className="flex-1 space-y-1">
          <div className="flex justify-between items-center text-xs text-zinc-500">
            <span>Ambient Volume</span>
            <span className="font-mono font-bold">{Math.round(ambientVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={ambientVolume}
            onChange={(e) => setAmbientVolume(Number(e.target.value))}
            disabled={!isAmbientPlaying}
            className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-40"
          />
        </div>
      </div>

      {/* 2. Sound Preset Selection Grid */}
      <div className="grid grid-cols-2 gap-2">
        {sounds.map((sound) => {
          const isSelected = ambientSound === sound.id;
          return (
            <button
              key={sound.id}
              onClick={() => {
                setAmbientSound(sound.id);
                if (!isAmbientPlaying) {
                  setIsAmbientPlaying(true);
                }
              }}
              className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left flex items-center gap-2 transition duration-200 ${
                isSelected && isAmbientPlaying
                  ? 'border-amber-500 bg-amber-50/15 ring-2 ring-amber-500/20'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-350 dark:hover:border-zinc-700 bg-white/5'
              }`}
            >
              {getSoundIcon(sound.id)}
              <span>{sound.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
