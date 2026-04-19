/**
 * Sound effect manifest and player.
 * Uses Howler.js for cross-browser audio support.
 * Sounds are loaded lazily on first use.
 */

import { Howl } from 'howler';

export type SoundName =
  | 'card-flip'
  | 'card-slide'
  | 'vote-stamp'
  | 'dramatic-reveal'
  | 'success-chime'
  | 'failure-buzz'
  | 'night-ambience'
  | 'execution-drum'
  | 'revolution-win'
  | 'regime-win'
  | 'tick-tock';

const SOUND_PATHS: Record<SoundName, string> = {
  'card-flip': '/sounds/card-flip.mp3',
  'card-slide': '/sounds/card-slide.mp3',
  'vote-stamp': '/sounds/vote-stamp.mp3',
  'dramatic-reveal': '/sounds/dramatic-reveal.mp3',
  'success-chime': '/sounds/success-chime.mp3',
  'failure-buzz': '/sounds/failure-buzz.mp3',
  'night-ambience': '/sounds/night-ambience.mp3',
  'execution-drum': '/sounds/execution-drum.mp3',
  'revolution-win': '/sounds/revolution-win.mp3',
  'regime-win': '/sounds/regime-win.mp3',
  'tick-tock': '/sounds/tick-tock.mp3',
};

const soundCache: Partial<Record<SoundName, Howl>> = {};

/** Get or create a Howl instance for a sound */
function getSound(name: SoundName): Howl {
  if (!soundCache[name]) {
    soundCache[name] = new Howl({
      src: [SOUND_PATHS[name]],
      volume: 0.5,
      preload: false,
    });
  }
  return soundCache[name]!;
}

/** Play a sound effect */
export function playSound(name: SoundName, volume?: number): void {
  try {
    const sound = getSound(name);
    if (volume !== undefined) sound.volume(volume);
    sound.play();
  } catch (e) {
    console.warn(`Failed to play sound "${name}":`, e);
  }
}

/** Stop a playing sound */
export function stopSound(name: SoundName): void {
  try {
    soundCache[name]?.stop();
  } catch (e) {
    console.warn(`Failed to stop sound "${name}":`, e);
  }
}

/** Preload specific sounds for smoother playback */
export function preloadSounds(names: SoundName[]): void {
  for (const name of names) {
    getSound(name).load();
  }
}

/** Clear all cached Howl instances to free memory */
export function clearSoundCache(): void {
  for (const name of Object.keys(soundCache) as SoundName[]) {
    try {
      soundCache[name]?.unload();
    } catch {
      // ignore cleanup errors
    }
    delete soundCache[name];
  }
}
