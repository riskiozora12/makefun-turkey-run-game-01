// audio.js — small synthesized sounds for Gravy Run, WebAudio only.
// No audio files: every sound is an oscillator (or filtered noise) shaped by
// an envelope, so the game ships no assets and plays offline.

/** Make a sound player. Call unlock() from a user gesture once. */
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx === null) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /** A short tone: frequency slides from `from` to `to` over `dur` seconds. */
  function tone(from, to, dur, type, gain) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /** A burst of filtered noise, for whooshes and thuds. */
  function noise(dur, gain, freq) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  }

  return {
    /** Call from a click or key press so the browser allows sound. */
    unlock() {
      ensure();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** The turkey's gobble: two quick chirps. */
    gobble() {
      tone(520, 340, 0.09, 'square', 0.12);
      setTimeout(() => tone(620, 380, 0.09, 'square', 0.1), 90);
    },
    /** A corn pickup: a bright blip, rising with the combo. */
    pickup(combo) {
      const base = 660 + Math.min(combo, 8) * 40;
      tone(base, base * 1.5, 0.08, 'sine', 0.14);
    },
    /** A dash: a short whoosh. */
    dash() {
      noise(0.16, 0.2, 1800);
    },
    /** The farmer spots the turkey: a low warning. */
    spotted() {
      tone(180, 120, 0.25, 'sawtooth', 0.16);
    },
    /** Losing a life: a dull thud and a falling tone. */
    hurt() {
      noise(0.2, 0.25, 500);
      tone(300, 90, 0.35, 'sawtooth', 0.16);
    },
    /** Clearing a stage: a little rising arpeggio. */
    stageClear() {
      [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, f, 0.14, 'triangle', 0.16), i * 110));
    },
    /** Escaping: a happy fanfare. */
    win() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
        setTimeout(() => tone(f, f, 0.18, 'triangle', 0.18), i * 130),
      );
    },
    /** Caught: a descending line. */
    lose() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, f * 0.9, 0.22, 'sawtooth', 0.14), i * 160));
    },
  };
}
