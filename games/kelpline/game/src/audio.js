import { TIMING } from './config.js';

const voices = {
  tick: ['triangle', 950, 550, 0.045, 0.05],
  plop: ['sine', 330, 85, 0.19, 0.19],
  take: ['triangle', 210, 490, 0.14, 0.16],
  ratchet: ['square', 270, 120, 0.035, 0.045],
  break: ['sawtooth', 680, 70, 0.13, 0.09],
  breach: ['triangle', 125, 640, 0.24, 0.16],
  ui: ['sine', 440, 660, 0.11, 0.1],
};

const ambientContexts = new WeakSet();
let context = null;

export function unlockAudio(s) {
  try {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!s.audio && Audio) s.audio = new Audio();
    if (!s.audio) return;
    context = s.audio;
    if (context.state === 'suspended') void context.resume().catch(() => {});
    ambienceStart(s);
  } catch {
    // The game can run without sound when audio is unavailable.
  }
}

export function playCue(s, cue) {
  if (Object.hasOwn(voices, cue)) voice(s?.audio, ...voices[cue]);
}

export function ratchetSound(s) {
  playCue(s, 'ratchet');
}

export function tensionTone(level) {
  if (!Number.isFinite(level) || level <= 0) return;
  const pitch = TIMING.toneMin + (TIMING.toneMax - TIMING.toneMin) * Math.min(1, level);
  voice(context, 'sine', pitch, pitch, 0.07, 0.045);
}

export function ambienceStart(s) {
  try {
    const audio = s.audio;
    if (!audio || audio.state === 'closed' || ambientContexts.has(audio)) return;
    const buffer = audio.createBuffer(1, Math.round(audio.sampleRate * 3), audio.sampleRate);
    const samples = buffer.getChannelData(0);
    let noise = 1;
    for (let i = 0; i < samples.length; i++) {
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
      const lap = 0.48 - 0.32 * Math.cos(2 * Math.PI * i / samples.length);
      samples[i] = (noise / 0x80000000 - 1) * lap;
    }
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    gain.gain.value = 0.14;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start();
    ambientContexts.add(audio);
  } catch {
    // Ambience is optional if the browser cannot build the audio graph.
  }
}

function voice(audio, type, from, to, duration, volume) {
  try {
    if (audio?.state !== 'running') return;
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  } catch {
    // A cue may arrive as the audio device is closing.
  }
}
