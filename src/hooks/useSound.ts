import { useCallback, useEffect, useState } from 'react';
import { playSound, stopSound, clearSoundCache } from '@/lib/sounds';
import type { SoundName } from '@/lib/sounds';

/**
 * Hook for playing sound effects in game components.
 * Provides togglable enabled state and play/stop functions.
 */
export function useSound() {
  const [enabled, setEnabled] = useState(true);

  const play = useCallback((name: SoundName, volume?: number) => {
    if (enabled) {
      playSound(name, volume);
    }
  }, [enabled]);

  const stop = useCallback((name: SoundName) => {
    stopSound(name);
  }, []);

  const toggleMute = useCallback(() => {
    setEnabled(prev => !prev);
  }, []);

  useEffect(() => {
    return () => {
      clearSoundCache();
    };
  }, []);

  return { play, stop, toggleMute, enabled };
}
