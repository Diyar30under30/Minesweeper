// Web Audio API sound engine — no external files needed
let ctx: AudioContext | null = null;
let enabled = true;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem('mindsweeper_sound');
  return stored === null ? true : stored === '1';
}

export function setSoundEnabled(val: boolean): void {
  enabled = val;
  if (typeof window !== 'undefined') {
    localStorage.setItem('mindsweeper_sound', val ? '1' : '0');
  }
}

function resumeCtx(): void {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume();
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.3,
  startDelay = 0,
): void {
  if (!enabled || !isSoundEnabled()) return;
  resumeCtx();
  const c = getCtx();
  if (!c) return;

  const osc = c.createOscillator();
  const gain = c.createGain();

  osc.connect(gain);
  gain.connect(c.destination);

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, c.currentTime + startDelay);

  gain.gain.setValueAtTime(0, c.currentTime + startDelay);
  gain.gain.linearRampToValueAtTime(volume, c.currentTime + startDelay + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startDelay + duration);

  osc.start(c.currentTime + startDelay);
  osc.stop(c.currentTime + startDelay + duration + 0.05);
}

export function playClick(): void {
  playTone(800, 0.04, 'square', 0.1);
}

export function playFlag(): void {
  playTone(440, 0.08, 'triangle', 0.2);
  playTone(660, 0.06, 'triangle', 0.15, 0.06);
}

export function playReveal(neighborCount: number): void {
  // Pitch rises with number of neighbors
  const freq = 200 + neighborCount * 80;
  playTone(freq, 0.05, 'sine', 0.15);
}

export function playExplosion(): void {
  if (!enabled || !isSoundEnabled()) return;
  resumeCtx();
  const c = getCtx();
  if (!c) return;

  // Noise burst for explosion
  const bufferSize = c.sampleRate * 0.4;
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.max(0, 1 - i / bufferSize);
  }

  const source = c.createBufferSource();
  source.buffer = buffer;

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.6, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.4);

  source.connect(gain);
  gain.connect(c.destination);
  source.start();
  source.stop(c.currentTime + 0.4);
}

export function playWin(): void {
  if (!enabled || !isSoundEnabled()) return;
  // Short ascending fanfare
  const notes = [261, 329, 392, 523]; // C E G C5
  notes.forEach((freq, i) => {
    playTone(freq, 0.18, 'sine', 0.25, i * 0.15);
  });
}

export function playCascade(): void {
  // Soft swoosh
  playTone(1200, 0.12, 'sine', 0.08);
  playTone(900, 0.12, 'sine', 0.06, 0.04);
}
