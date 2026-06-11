/**
 * Sound effect synthesizer.
 * All sounds are generated procedurally with the Web Audio API — no audio
 * assets are loaded. Each recipe lives in the SYNTHS table below; tuning
 * constants are inline so they can be iterated on in one place.
 */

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

const MASTER_VOLUME = 0.5;
const MUTE_KEY = 'hidden-lion:muted';

// ---------------------------------------------------------------------------
// Audio context + master gain (lazy singletons, SSR-safe)
// ---------------------------------------------------------------------------

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : MASTER_VOLUME;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Shared 1s white-noise buffer; darker noises are derived via filters. */
function getNoiseBuffer(c: AudioContext): AudioBuffer {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

// ---------------------------------------------------------------------------
// Mute state (persisted, subscribable for useSyncExternalStore)
// ---------------------------------------------------------------------------

let muted = readMuted();
const muteListeners = new Set<() => void>();

function readMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(m: boolean): void {
  muted = m;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MUTE_KEY, m ? '1' : '0');
    } catch {
      // private mode — mute still works for this session
    }
  }
  if (master && ctx) {
    master.gain.setTargetAtTime(m ? 0 : MASTER_VOLUME, ctx.currentTime, 0.02);
  }
  muteListeners.forEach((cb) => cb());
}

export function toggleMute(): boolean {
  setMuted(!muted);
  return muted;
}

export function subscribeMute(cb: () => void): () => void {
  muteListeners.add(cb);
  return () => muteListeners.delete(cb);
}

// ---------------------------------------------------------------------------
// Autoplay unlock — browsers only allow audio after a user gesture
// ---------------------------------------------------------------------------

let unlockInstalled = false;

export function initAudioUnlock(): void {
  if (typeof window === 'undefined' || unlockInstalled) return;
  unlockInstalled = true;
  const unlock = () => {
    const c = ensureCtx();
    if (c && c.state === 'running') {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    }
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
}

// ---------------------------------------------------------------------------
// Synthesis helpers
// ---------------------------------------------------------------------------

/** Gain node with attack→peak then exponential decay to silence. */
function env(c: AudioContext, out: AudioNode, t0: number, peak: number, attack: number, duration: number): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  g.connect(out);
  return g;
}

function noiseSource(c: AudioContext, loop = false): AudioBufferSourceNode {
  const src = c.createBufferSource();
  src.buffer = getNoiseBuffer(c);
  src.loop = loop;
  return src;
}

function osc(c: AudioContext, type: OscillatorType, freq: number, detune = 0): OscillatorNode {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  return o;
}

/** One synthesized note with exponential decay (used by chimes/stingers). */
function note(c: AudioContext, out: AudioNode, type: OscillatorType, freq: number, t0: number, dur: number, peak: number): OscillatorNode {
  const o = osc(c, type, freq);
  o.connect(env(c, out, t0, peak, 0.01, dur));
  o.start(t0);
  o.stop(t0 + dur + 0.05);
  return o;
}

/** Short burst of filtered noise (snare hits, clicks, swishes). */
function noiseBurst(
  c: AudioContext,
  out: AudioNode,
  t0: number,
  dur: number,
  peak: number,
  filterType: BiquadFilterType,
  freqStart: number,
  freqEnd?: number,
  q = 1,
): void {
  const src = noiseSource(c);
  const f = c.createBiquadFilter();
  f.type = filterType;
  f.Q.value = q;
  f.frequency.setValueAtTime(freqStart, t0);
  if (freqEnd !== undefined) f.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  src.connect(f);
  f.connect(env(c, out, t0, peak, 0.005, dur));
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

// ---------------------------------------------------------------------------
// The 11 recipes. One-shots return void; loops return a stop function.
// ---------------------------------------------------------------------------

type SynthFn = (c: AudioContext, out: GainNode) => (() => void) | void;

const SYNTHS: Record<SoundName, SynthFn> = {
  /** Paper swish — bandpassed noise sweeping down. */
  'card-flip': (c, out) => {
    noiseBurst(c, out, c.currentTime, 0.12, 0.7, 'bandpass', 3500, 1500, 1.2);
  },

  /** Card sliding on felt — lowpass noise sweep. */
  'card-slide': (c, out) => {
    noiseBurst(c, out, c.currentTime, 0.3, 0.4, 'lowpass', 1500, 350);
  },

  /** Rubber-stamp thump — pitch-dropping triangle + click. */
  'vote-stamp': (c, out) => {
    const t0 = c.currentTime;
    const o = osc(c, 'triangle', 160);
    o.frequency.exponentialRampToValueAtTime(50, t0 + 0.12);
    o.connect(env(c, out, t0, 0.9, 0.005, 0.18));
    o.start(t0);
    o.stop(t0 + 0.25);
    noiseBurst(c, out, t0, 0.015, 0.3, 'highpass', 2000);
  },

  /** Tension riser — detuned saws under an opening lowpass. */
  'dramatic-reveal': (c, out) => {
    const t0 = c.currentTime;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(200, t0);
    f.frequency.exponentialRampToValueAtTime(2000, t0 + 1.0);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.35, t0 + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
    f.connect(g);
    g.connect(out);
    for (const [freq, det] of [[73.42, -6], [73.42, 6], [110, -6], [110, 6]] as const) {
      const o = osc(c, 'sawtooth', freq, det);
      o.connect(f);
      o.start(t0);
      o.stop(t0 + 1.3);
    }
  },

  /** Ascending triangle arpeggio with faint octave partials. */
  'success-chime': (c, out) => {
    const t0 = c.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      note(c, out, 'triangle', freq, t0 + i * 0.12, 0.35, 0.4);
      note(c, out, 'sine', freq * 2, t0 + i * 0.12, 0.25, 0.08);
    });
  },

  /** Game-show buzzer — AM square with a downward bend. */
  'failure-buzz': (c, out) => {
    const t0 = c.currentTime;
    const o = osc(c, 'square', 110);
    o.frequency.linearRampToValueAtTime(90, t0 + 0.45);
    const am = c.createGain();
    const lfo = osc(c, 'square', 9);
    const lfoDepth = c.createGain();
    lfoDepth.gain.value = 0.5;
    lfo.connect(lfoDepth);
    lfoDepth.connect(am.gain);
    am.gain.value = 0.5;
    o.connect(am);
    am.connect(env(c, out, t0, 0.3, 0.01, 0.45));
    o.start(t0);
    lfo.start(t0);
    o.stop(t0 + 0.5);
    lfo.stop(t0 + 0.5);
  },

  /** Room-tone wind loop — LFO-wobbled lowpass noise. Returns stop fn. */
  'night-ambience': (c, out) => {
    const t0 = c.currentTime;
    const src = noiseSource(c, true);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 280;
    f.Q.value = 0.7;
    const lfo = osc(c, 'sine', 0.1);
    const lfoDepth = c.createGain();
    lfoDepth.gain.value = 80;
    lfo.connect(lfoDepth);
    lfoDepth.connect(f.frequency);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.06, t0 + 1.0);
    src.connect(f);
    f.connect(g);
    g.connect(out);
    src.start(t0);
    lfo.start(t0);
    return () => {
      const t = c.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0.0001, t + 0.5);
      src.stop(t + 0.6);
      lfo.stop(t + 0.6);
    };
  },

  /** Accelerating snare roll then a final boom. */
  'execution-drum': (c, out) => {
    const t0 = c.currentTime;
    for (const dt of [0, 0.28, 0.5, 0.66, 0.78]) {
      noiseBurst(c, out, t0 + dt, 0.08, 0.5, 'bandpass', 1800, undefined, 1);
    }
    const boomAt = t0 + 0.9;
    const o = osc(c, 'sine', 100);
    o.frequency.exponentialRampToValueAtTime(35, boomAt + 0.4);
    o.connect(env(c, out, boomAt, 0.9, 0.01, 0.5));
    o.start(boomAt);
    o.stop(boomAt + 0.6);
    noiseBurst(c, out, boomAt, 0.3, 0.3, 'lowpass', 400, 100);
  },

  /** Triumphant ascending major arpeggio, last note held with vibrato. */
  'revolution-win': (c, out) => {
    const t0 = c.currentTime;
    const notes = [220, 277.18, 329.63, 440, 554.37];
    notes.forEach((freq, i) => {
      const at = t0 + i * 0.14;
      const last = i === notes.length - 1;
      const dur = last ? 0.8 : 0.4;
      note(c, out, 'sawtooth', freq, at, dur, last ? 0.3 : 0.2);
      const tri = note(c, out, 'triangle', freq, at, dur, last ? 0.35 : 0.25);
      if (last) {
        const vib = osc(c, 'sine', 5.5);
        const vibDepth = c.createGain();
        vibDepth.gain.value = 4;
        vib.connect(vibDepth);
        vibDepth.connect(tri.frequency);
        vib.start(at + 0.2);
        vib.stop(at + dur);
      }
    });
  },

  /** Ominous minor swell with a sub-octave drop at the tail. */
  'regime-win': (c, out) => {
    const t0 = c.currentTime;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(2500, t0);
    f.frequency.exponentialRampToValueAtTime(300, t0 + 1.5);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.3, t0 + 0.6);
    g.gain.setValueAtTime(0.3, t0 + 1.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
    f.connect(g);
    g.connect(out);
    for (const freq of [146.83, 174.61, 220]) {
      const o = osc(c, 'sawtooth', freq);
      o.connect(f);
      o.start(t0);
      o.stop(t0 + 1.9);
    }
    const sub = osc(c, 'sine', 73.42);
    sub.frequency.exponentialRampToValueAtTime(36.71, t0 + 1.6);
    sub.connect(env(c, out, t0 + 0.8, 0.5, 0.05, 1.0));
    sub.start(t0 + 0.8);
    sub.stop(t0 + 1.9);
  },

  /** Clock loop — alternating tick/tock blips every half second. */
  'tick-tock': (c, out) => {
    let beat = 0;
    let nextAt = c.currentTime + 0.05;
    const schedule = () => {
      // small lookahead window keeps timing tight without drift
      while (nextAt < c.currentTime + 0.6) {
        const tick = beat % 2 === 0;
        note(c, out, 'sine', tick ? 1200 : 900, nextAt, 0.06, 0.25);
        noiseBurst(c, out, nextAt, 0.02, 0.1, 'highpass', 4000);
        nextAt += 0.5;
        beat++;
      }
    };
    schedule();
    const timer = window.setInterval(schedule, 400);
    return () => window.clearInterval(timer);
  },
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

const activeLoops = new Map<SoundName, () => void>();

/** Play a sound effect. One-shots fire and forget; loops replace any running instance. */
export function playSound(name: SoundName, volume?: number): void {
  const c = ensureCtx();
  if (!c || !master) return;
  try {
    let out = master;
    if (volume !== undefined) {
      const g = c.createGain();
      g.gain.value = volume;
      g.connect(master);
      out = g;
    }
    activeLoops.get(name)?.();
    activeLoops.delete(name);
    const stop = SYNTHS[name](c, out);
    if (stop) activeLoops.set(name, stop);
  } catch (e) {
    console.warn(`Failed to play sound "${name}":`, e);
  }
}

/** Stop a looping sound (night-ambience, tick-tock); no-op for one-shots. */
export function stopSound(name: SoundName): void {
  try {
    activeLoops.get(name)?.();
    activeLoops.delete(name);
  } catch (e) {
    console.warn(`Failed to stop sound "${name}":`, e);
  }
}
