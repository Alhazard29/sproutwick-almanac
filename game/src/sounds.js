// Garden sounds made on the spot with WebAudio: no sound files, and silence if audio is unavailable.

let audio = null;
let awake = false;

function audioContext() {
  if (!awake) return null;
  if (audio) return audio;
  const Maker = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Maker) return null;
  try {
    audio = new Maker();
  } catch (error) {
    audio = null;
  }
  return audio;
}

function note(frequency, start, length, shape, volume, slideTo) {
  const context = audioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const begin = context.currentTime + start;
  oscillator.type = shape;
  oscillator.frequency.setValueAtTime(frequency, begin);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, begin + length);
  gain.gain.setValueAtTime(volume, begin);
  gain.gain.exponentialRampToValueAtTime(0.001, begin + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(begin);
  oscillator.stop(begin + length + 0.02);
}

export function wakeAudio() {
  awake = true;
  const context = audioContext();
  if (context && context.state === 'suspended') context.resume();
}

const SOUND_RECIPES = {
  plant: () => { note(330, 0, 0.09, 'triangle', 0.14, 220); note(440, 0.07, 0.1, 'triangle', 0.1); },
  water: () => { for (let i = 0; i < 5; i++) note(900 + i * 130, i * 0.045, 0.07, 'sine', 0.06, 500); },
  refill: () => { note(300, 0, 0.3, 'sine', 0.1, 700); },
  harvest: () => { note(523, 0, 0.09, 'triangle', 0.14); note(659, 0.08, 0.09, 'triangle', 0.14); note(784, 0.16, 0.14, 'triangle', 0.14); },
  compost: () => { note(140, 0, 0.16, 'sawtooth', 0.07, 90); },
  clear: () => { note(180, 0, 0.12, 'square', 0.05, 110); },
  snail: () => { note(700, 0, 0.1, 'sine', 0.1, 1100); },
  sell: () => { note(880, 0, 0.08, 'square', 0.06); note(1175, 0.07, 0.08, 'square', 0.06); note(1568, 0.14, 0.18, 'square', 0.06); },
  buy: () => { note(660, 0, 0.07, 'square', 0.05); note(880, 0.06, 0.09, 'square', 0.05); },
  nope: () => { note(160, 0, 0.14, 'square', 0.05, 120); },
  night: () => { note(392, 0, 0.3, 'sine', 0.1); note(330, 0.25, 0.3, 'sine', 0.1); note(262, 0.5, 0.5, 'sine', 0.1); },
  morning: () => { note(262, 0, 0.14, 'triangle', 0.1); note(392, 0.12, 0.14, 'triangle', 0.1); note(523, 0.24, 0.3, 'triangle', 0.1); },
  ribbon: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.14, 0.3, 'triangle', 0.12)); },
};

export function playSound(name) {
  const recipe = SOUND_RECIPES[name];
  if (recipe) recipe();
}
