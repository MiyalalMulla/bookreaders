import React from 'react';
import { useReader } from '../../stores/readerStore';
import { lightingPresets } from '../../themes/lightingPresets';
import { Sparkles, Sun, Moon, Flame, AlertCircle } from 'lucide-react';

export default function LightingEffects() {
  const {
    lightingEffect,
    setLightingEffect,
    lightingIntensity,
    setLightingIntensity
  } = useReader();

  const getPresetIcon = (id) => {
    switch (id) {
      case 'warm_lamp':
        return <Sun className="h-4 w-4 text-amber-500" />;
      case 'daylight':
        return <Sun className="h-4 w-4 text-zinc-400" />;
      case 'candlelight':
        return <Flame className="h-4 w-4 text-amber-600 animate-pulse" />;
      case 'moonlight':
        return <Moon className="h-4 w-4 text-sky-400" />;
      case 'fireplace':
        return <Flame className="h-4 w-4 text-orange-500 animate-pulse" />;
      default:
        return <AlertCircle className="h-4 w-4 text-zinc-500" />;
    }
  };

  return (
    <div className="space-y-5 text-sm">
      {/* 1. Selection Grid */}
      <div>
        <h4 className="font-semibold text-xs text-zinc-400 dark:text-zinc-550 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          Lighting Preset
        </h4>
        
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(lightingPresets).map(([key, value]) => {
            const isSelected = lightingEffect === key;
            return (
              <button
                key={key}
                onClick={() => setLightingEffect(key)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left flex items-center gap-2 transition duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                  isSelected
                    ? 'border-amber-500 text-amber-700 dark:text-amber-400 bg-amber-500/10'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 bg-white/5 hover:border-zinc-350 dark:hover:border-zinc-700'
                }`}
              >
                <div 
                  className="w-4 h-4 rounded-full border border-black/10 dark:border-white/10 shrink-0"
                  style={{
                    background: key === 'none' 
                      ? 'linear-gradient(135deg, transparent 40%, #71717a 40%, #71717a 60%, transparent 60%), #e4e4e7'
                      : (key === 'readingLampGlow'
                          ? 'radial-gradient(circle, #ffc878 0%, #0d0b08 100%)'
                          : (key === 'warm_lamp'
                              ? 'radial-gradient(circle, #fde68a 0%, #fbbf24 100%)'
                              : (key === 'daylight'
                                  ? 'radial-gradient(circle, #ffffff 0%, #a1a1aa 100%)'
                                  : (key === 'candlelight'
                                      ? 'radial-gradient(circle, #fcd34d 0%, #d97706 100%)'
                                      : (key === 'moonlight'
                                          ? 'radial-gradient(circle, #93c5fd 0%, #1e3a8a 100%)'
                                          : 'radial-gradient(circle, #fb923c 0%, #c2410c 100%)' // fireplace
                                        )
                                    )
                                )
                            )
                        )
                  }}
                />
                <span>{value.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Intensity Slider */}
      {lightingEffect !== 'none' && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs text-zinc-500">
            <span>Intensity</span>
            <span className="font-mono font-bold text-zinc-700 dark:text-zinc-350">{lightingIntensity}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={lightingIntensity}
            onChange={(e) => setLightingIntensity(Number(e.target.value))}
            className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <p className="text-[10px] text-zinc-400 leading-normal">
            Adjust the atmospheric soft light strength. Keeps rendering subtle and distraction-free.
          </p>
        </div>
      )}
    </div>
  );
}
