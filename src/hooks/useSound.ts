import { useEffect, useSyncExternalStore } from 'react';
import { playSound, stopSound, isMuted, toggleMute, subscribeMute, initAudioUnlock } from '@/lib/sounds';

/**
 * Hook for playing synthesized sound effects in game components.
 * Mute state is global and persisted; all returned functions are stable
 * module references.
 */
export function useSound() {
  useEffect(() => {
    initAudioUnlock();
  }, []);

  const muted = useSyncExternalStore(subscribeMute, isMuted, () => false);

  return { play: playSound, stop: stopSound, muted, toggleMute };
}
