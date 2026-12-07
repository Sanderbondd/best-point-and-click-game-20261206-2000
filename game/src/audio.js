// Every sound in the game, synthesised with WebAudio — no audio files, no network.
// The context only starts on the player's first click, as browsers require.
let context = null;
let muted = false;
let padNodes = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (padNodes) padNodes.gain.gain.value = muted ? 0 : 0.035;
  return muted;
}

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') void context.resume();
    return context;
  }
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

/** Call once on the first pointer gesture: unlocks audio and starts the night pad. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (!ctx) return;
  startNightPad(ctx);
}

function startNightPad(ctx) {
  if (padNodes || muted) return;
  try {
    const gain = ctx.createGain();
    gain.gain.value = 0.035;
    gain.connect(ctx.destination);
    const oscillators = [];
    for (const [frequency, type] of [[110, 'sine'], [164.81, 'triangle'], [220, 'sine']]) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency;
      osc.connect(gain);
      osc.start();
      oscillators.push(osc);
    }
    // A slow swell, so the pad breathes instead of droning.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
    padNodes = { gain, oscillators, lfo };
  } catch {
    padNodes = null;
  }
}

function tone({ frequency, endFrequency = null, duration, type = 'sine', volume = 0.12, delay = 0 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  } catch {
    // A sound that fails to play is never worth stopping the game for.
  }
}

export function playClick() {
  tone({ frequency: 660, duration: 0.07, type: 'triangle', volume: 0.07 });
}

export function playStep() {
  tone({ frequency: 190, endFrequency: 140, duration: 0.06, type: 'sine', volume: 0.045 });
}

export function playPickup() {
  tone({ frequency: 523.25, duration: 0.12, type: 'triangle', volume: 0.1 });
  tone({ frequency: 783.99, duration: 0.18, type: 'triangle', volume: 0.09, delay: 0.07 });
}

export function playUnlock() {
  tone({ frequency: 392, duration: 0.1, type: 'square', volume: 0.05 });
  tone({ frequency: 587.33, duration: 0.16, type: 'square', volume: 0.05, delay: 0.09 });
}

export function playHoot() {
  // Bramble's two-note hoot, low and warm.
  tone({ frequency: 330, duration: 0.16, type: 'sine', volume: 0.12 });
  tone({ frequency: 262, duration: 0.28, type: 'sine', volume: 0.12, delay: 0.18 });
}

export function playWrong() {
  tone({ frequency: 220, endFrequency: 185, duration: 0.16, type: 'triangle', volume: 0.07 });
}

export function playGear() {
  tone({ frequency: 180, endFrequency: 320, duration: 0.22, type: 'sawtooth', volume: 0.05 });
  tone({ frequency: 880, duration: 0.3, type: 'triangle', volume: 0.08, delay: 0.16 });
}

/** The clock waking: a rising arpeggio, then one deep strike. */
export function playWinChime() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((frequency, i) => {
    tone({ frequency, duration: 0.5, type: 'triangle', volume: 0.11, delay: i * 0.14 });
  });
  tone({ frequency: 130.81, duration: 2.2, type: 'sine', volume: 0.16, delay: 0.75 });
  tone({ frequency: 196, duration: 1.8, type: 'sine', volume: 0.08, delay: 0.78 });
}
