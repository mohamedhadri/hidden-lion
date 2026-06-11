import { describe, it, expect } from 'vitest';
import { playSound, stopSound, isMuted, setMuted, toggleMute, subscribeMute } from '@/lib/sounds';

/**
 * The sound module must be SSR-safe: importing and calling it in an
 * environment with no window/AudioContext (Node, server render) must
 * never throw.
 */
describe('sounds module (no window)', () => {
  it('playSound is a no-op without AudioContext', () => {
    expect(() => playSound('card-flip')).not.toThrow();
    expect(() => playSound('night-ambience')).not.toThrow();
  });

  it('stopSound is a no-op without AudioContext', () => {
    expect(() => stopSound('night-ambience')).not.toThrow();
    expect(() => stopSound('card-flip')).not.toThrow();
  });

  it('mute state works without localStorage', () => {
    expect(isMuted()).toBe(false);
    expect(toggleMute()).toBe(true);
    expect(isMuted()).toBe(true);
    setMuted(false);
    expect(isMuted()).toBe(false);
  });

  it('mute subscription notifies and unsubscribes', () => {
    let calls = 0;
    const unsub = subscribeMute(() => calls++);
    setMuted(true);
    expect(calls).toBe(1);
    unsub();
    setMuted(false);
    expect(calls).toBe(1);
  });
});
