// The sounds of the kitchen, made in the browser with the Web Audio API: no files, nothing loaded.
// A short chop, a sizzle for the heat, a bell when a dish goes out and a low knock when something goes wrong.

let ctx = null;

/** The audio context, made on the first sound (a browser needs a gesture before it makes one). */
function context() {
  if (ctx === null) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** A short burst of filtered noise: a chop, a sizzle, a knock. */
function noise(duration, gain, frequency) {
  const ac = context();
  if (!ac) return;
  const frames = Math.floor(ac.sampleRate * duration);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = 1.1;
  const level = ac.createGain();
  level.gain.value = gain;
  source.connect(filter).connect(level).connect(ac.destination);
  source.start();
}

/** A tone: the bell of the pass, the buzz of a mistake. */
function tone(frequency, duration, gain, type = 'sine', slideTo = null) {
  const ac = context();
  if (!ac) return;
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.value = frequency;
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + duration);
  const level = ac.createGain();
  level.gain.setValueAtTime(gain, ac.currentTime);
  level.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
  osc.connect(level).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration);
}

/** The sound for a named event. */
export function sfx(name) {
  switch (name) {
    case 'chop':
      noise(0.12, 0.28, 1800);
      break;
    case 'sizzle':
      noise(0.35, 0.14, 3200);
      break;
    case 'serve':
      tone(880, 0.5, 0.2, 'sine', 1320);
      break;
    case 'bell':
      tone(660, 0.35, 0.16, 'triangle');
      break;
    case 'bad':
      tone(190, 0.28, 0.22, 'sawtooth', 110);
      break;
    case 'done':
      tone(523, 0.4, 0.18, 'triangle', 1046);
      break;
    default:
      break;
  }
}
