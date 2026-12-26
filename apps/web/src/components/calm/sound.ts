/**
 * Every sound is made here with Web Audio, so there are no files to load and it
 * works offline. Numbers are from the design (motion/breathing.js).
 */
export const SOUNDS = ['off', 'rain', 'sea', 'night', 'tanpura', 'music'] as const;
export type SoundKind = (typeof SOUNDS)[number];

type Buffer = 'pink' | 'drops' | 'crickets' | 'tanpura' | 'pad';
type Envelope = (t: number, d: number) => number;

const TAU = 2 * Math.PI;

function render(ctx: AudioContext, name: Buffer): AudioBuffer {
  const sr = name === 'pink' || name === 'drops' ? 32000 : name === 'pad' ? 11025 : 22050;
  const sec = { pink: 9, drops: 7, crickets: 11, tanpura: 6.4, pad: 28 }[name];
  const n = Math.floor(sec * sr);
  const buf = ctx.createBuffer(2, n, sr);
  const left = buf.getChannelData(0);
  const right = buf.getChannelData(1);

  /** A looping sine tone with an envelope, panned. */
  const tone = (start: number, dur: number, f: number, amp: number, pan: number, env: Envelope) => {
    const st = Math.floor(start * sr);
    const m = Math.floor(dur * sr);
    const w = (TAU * f) / sr;
    const k = 2 * Math.cos(w);
    let y1 = Math.sin(-w);
    let y2 = Math.sin(-2 * w);
    let e = 0;
    let de = 0;
    for (let i = 0; i < m; i++) {
      if (i % 8 === 0) {
        e = env(i / sr, dur);
        de = (env(Math.min(dur, (i + 8) / sr), dur) - e) / 8;
      }
      const y = k * y1 - y2;
      y2 = y1;
      y1 = y;
      const v = y * amp * e;
      const j = (st + i) % n;
      e += de;
      left[j]! += v * (1 - pan);
      right[j]! += v * pan;
    }
  };

  if (name === 'pink') {
    for (const d of [left, right]) {
      const x = Math.floor(sr * 0.8);
      const raw = new Float32Array(n + x);
      let a = 0;
      let b = 0;
      let c = 0;
      for (let i = 0; i < n + x; i++) {
        const w = Math.random() * 2 - 1;
        a = 0.99765 * a + w * 0.099046;
        b = 0.963 * b + w * 0.2965164;
        c = 0.57 * c + w * 1.0526913;
        raw[i] = a + b + c + w * 0.1848;
      }
      for (let i = 0; i < n; i++) {
        const q = i < x ? i / x : 1;
        d[i] = raw[i]! * Math.sqrt(q) + (i < x ? raw[n + i]! * Math.sqrt(1 - q) : 0);
      }
    }
  }
  if (name === 'drops') {
    for (let i = 0; i < 260; i++) {
      const f = 700 + Math.random() * 2600;
      const amp = 0.1 + Math.random() * Math.random() * 0.7;
      tone(Math.random() * sec, 0.06, f, amp, Math.random(), (t) => Math.min(1, t * 900) * Math.exp(-t * 90));
    }
  }
  if (name === 'crickets') {
    for (const [f, pan, gap, off] of [
      [3900, 0.28, 0.9, 0],
      [4300, 0.78, 1.27, 0.4],
      [3500, 0.5, 1.83, 0.9],
    ] as const) {
      const r = Math.floor(sec / gap);
      for (let i = 0; i < r; i++)
        for (let j = 0; j < 4; j++)
          tone(off + (i * sec) / r + j * 0.05, 0.04, f, 0.3 + (i % 3) * 0.08, pan, (t, d) =>
            Math.pow(Math.sin((Math.PI * t) / d), 2),
          );
    }
  }
  if (name === 'tanpura') {
    for (const [start, f, pan] of [
      [0, 103.83, 0.45],
      [1.5, 138.59, 0.6],
      [2.9, 138.79, 0.4],
      [4.3, 69.3, 0.52],
    ] as const) {
      for (let h = 1; h <= 18; h++)
        tone(start, 6.2, f * h * (1 + h * h * 0.00002), 0.5 / Math.pow(h, 0.75), pan, (t, d) =>
          (1 - Math.exp(-t * (h < 4 ? 60 : 9 / (1 + h * 0.12)))) *
          Math.exp(-t * (0.38 + h * 0.035)) *
          (0.75 + 0.25 * Math.sin(t * (1.6 + h * 0.37))) *
          Math.min(1, (d - t) * 2),
        );
    }
  }
  if (name === 'pad') {
    const swell: Envelope = (t, d) => Math.pow(Math.sin(Math.PI * Math.min(1, t / d)), 1.4);
    const bell: Envelope = (t, d) => Math.min(1, t * 40) * Math.exp(-t * 1.5) * Math.min(1, (d - t) * 3);
    [
      [138.59, 207.65, 277.18, 349.23],
      [116.54, 174.61, 277.18, 349.23],
      [92.5, 185, 233.08, 349.23],
      [103.83, 207.65, 233.08, 311.13],
    ].forEach((notes, c) =>
      notes.forEach((f, i) => {
        for (const [m, a] of [
          [1, 1],
          [2.003, 0.28],
          [3.001, 0.09],
        ] as const)
          for (const z of [-1, 1])
            tone(c * 7, 10, f * m * (1 + z * 0.0013), 0.22 * a, 0.5 + z * (0.18 + i * 0.06), swell);
      }),
    );
    (
      [
        [1.6, 554.37],
        [4.4, 415.3],
        [8.8, 466.16],
        [12, 698.46],
        [15.6, 554.37],
        [19.2, 466.16],
        [22.6, 415.3],
        [25.4, 622.25],
      ] as const
    ).forEach(([start, f], i) => {
      for (const [m, a] of [
        [1, 0.2],
        [2, 0.05],
        [3.01, 0.02],
      ] as const)
        [0, 0.42, 0.84].forEach((echo, q) =>
          tone(start + echo, 3.6, f * m, a * Math.pow(0.42, q), i % 2 ? 0.3 + q * 0.2 : 0.7 - q * 0.2, bell),
        );
    });
  }

  let sum = 0;
  for (const d of [left, right]) for (let i = 0; i < n; i++) sum += d[i]! * d[i]!;
  const aim = { pink: 0.16, drops: 0.05, crickets: 0.05, tanpura: 0.13, pad: 0.13 }[name] / Math.sqrt(sum / (2 * n) || 1);
  for (const d of [left, right]) for (let i = 0; i < n; i++) d[i]! *= aim;
  return buf;
}

export interface Sound {
  play(kind: SoundKind): void;
  /** Volume 0 to 100. 0 fades out and rests the audio. Fades take about half a second. */
  level(volume: number): void;
  /** The sea rises and falls with the breath. */
  breathe(level: number): void;
}

/** `ctx` must be made (or resumed) inside a tap. */
export function createSound(ctx: AudioContext): Sound {
  const main = ctx.createGain();
  main.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  main.connect(limiter);
  limiter.connect(ctx.destination);

  const cache = new Map<Buffer, AudioBuffer>();
  let voice: { gain: GainNode; sources: AudioBufferSourceNode[] } | null = null;
  let sea: ((b: number) => void) | null = null;
  let rest: ReturnType<typeof setTimeout> | undefined;

  const make = (kind: Exclude<SoundKind, 'off'>) => {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(1, ctx.currentTime, 0.4);
    gain.connect(main);
    const sources: AudioBufferSourceNode[] = [];
    const layer = (name: Buffer, amp: number, type?: BiquadFilterType, freq = 0) => {
      const source = ctx.createBufferSource();
      let buffer = cache.get(name);
      if (!buffer) cache.set(name, (buffer = render(ctx, name)));
      source.buffer = buffer;
      source.loop = true;
      const a = ctx.createGain();
      a.gain.value = amp;
      const f = ctx.createBiquadFilter();
      if (type) {
        f.type = type;
        f.frequency.value = freq;
        source.connect(f);
        f.connect(a);
      } else source.connect(a);
      a.connect(gain);
      source.start();
      sources.push(source);
      return { a, f };
    };
    if (kind === 'rain') {
      layer('pink', 0.5, 'highpass', 900);
      layer('pink', 0.5, 'lowpass', 420);
      layer('drops', 0.55);
    }
    if (kind === 'sea') {
      const wave = layer('pink', 0.25, 'lowpass', 500);
      const foam = layer('pink', 0.02, 'highpass', 1800);
      layer('pink', 0.22, 'lowpass', 160);
      sea = (b) => {
        const now = ctx.currentTime;
        wave.a.gain.setTargetAtTime(0.18 + b * 0.95, now, 0.25);
        wave.f.frequency.setTargetAtTime(320 + b * 900, now, 0.25);
        foam.a.gain.setTargetAtTime(0.02 + b * b * 0.3, now, 0.3);
      };
    }
    if (kind === 'night') {
      layer('crickets', 0.32);
      layer('pink', 0.4, 'lowpass', 260);
    }
    if (kind === 'tanpura') layer('tanpura', 0.9);
    if (kind === 'music') layer('pad', 0.95, 'lowpass', 2400);
    return { gain, sources };
  };

  return {
    play(kind) {
      sea = null;
      if (voice) {
        const old = voice;
        old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => {
          old.sources.forEach((s) => s.stop());
          old.gain.disconnect();
        }, 1600);
        voice = null;
      }
      if (kind !== 'off') voice = make(kind);
    },
    level(volume) {
      clearTimeout(rest);
      const v = volume / 100;
      if (v > 0) void ctx.resume();
      else rest = setTimeout(() => void ctx.suspend().catch(() => {}), 1600);
      main.gain.setTargetAtTime(v * v * 1.6, ctx.currentTime, 0.15);
    },
    breathe(level) {
      sea?.(level);
    },
  };
}
