export function createAudio() {
  let context;
  let output;
  let muted = false;

  function cue(type, notes, duration, volume, { spacing = duration, attack = 0.005, decay = 0.01 } = {}) {
    if (muted || context?.state !== 'running') return;
    const now = context.currentTime;
    for (const [i, frequency] of notes.entries()) {
      const start = now + i * spacing;
      const end = start + duration;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(volume, start + attack);
      envelope.gain.setValueAtTime(volume, start + Math.max(attack, duration - decay));
      envelope.gain.linearRampToValueAtTime(0, end);
      oscillator.connect(envelope);
      envelope.connect(output);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(end);
    }
  }

  return {
    unlock() {
      if (!context) {
        const AudioContext = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioContext) return;
        context = new AudioContext();
        output = context.createGain();
        output.gain.value = muted ? 0 : 1;
        output.connect(context.destination);
      }
      if (context.state !== 'running') return context.resume().catch(() => {});
    },
    found() {
      cue('triangle', [660, 990], 0.09 + 0.24, 0.12, { spacing: 0.09, decay: 0.24 });
    },
    wrong() {
      cue('square', [140], 0.16, 0.10);
    },
    tick() {
      cue('sine', [1000], 0.02, 0.05);
    },
    hint() {
      cue('sine', [520], 0.3, 0.1, { attack: 0.2, decay: 0.1 });
    },
    clear() {
      cue('triangle', [523, 659, 784, 1046], 0.18, 0.1, { spacing: 0.1 });
    },
    setMuted(on) {
      muted = on;
      if (output) output.gain.value = muted ? 0 : 1;
    },
  };
}
