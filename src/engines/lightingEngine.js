import { lightingPresets } from '../themes/lightingPresets';

/**
 * Returns the default recommended lighting preset ID for a given reading theme ID.
 */
export const getRecommendedLighting = (themeId) => {
  switch (themeId) {
    case 'paper':
      return 'daylight';
    case 'ivory':
      return 'warm_lamp';
    case 'sepia':
      return 'candlelight';
    case 'night':
      return 'moonlight';
    case 'amoled':
      return 'none';
    case 'readingLamp':
      return 'readingLampGlow';
    case 'custom':
      return 'warm_lamp';
    default:
      return 'warm_lamp';
  }
};

/**
 * Helper to fetch a preset details or return none as a fallback
 */
export const getLightingPreset = (presetId) => {
  return lightingPresets[presetId] || lightingPresets['none'];
};
