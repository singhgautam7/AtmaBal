'use client';

import { useEffect, useId, useRef } from 'react';

export const PICTURES = ['flower', 'air', 'water'] as const;
export type Look = (typeof PICTURES)[number];

/** Outer, middle and inner ring of 8 petals. */
const PETALS = [
  { d: 'M0 -8 C19 -38 17 -74 0 -100 C-17 -74 -19 -38 0 -8z', opacity: 0.1 },
  { d: 'M0 -8 C17 -29 15 -56 0 -76 C-15 -56 -17 -29 0 -8z', opacity: 0.18 },
  { d: 'M0 -8 C14 -19 13 -37 0 -50 C-13 -37 -14 -19 0 -8z', opacity: 0.3 },
];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * The moving picture and the counting dots round it. It draws on every frame
 * only while `playing`. With `still` (reduced motion) it is drawn once.
 */
export function Picture({
  look,
  level,
  playing,
  still,
  dots,
  filled,
}: {
  look: Look;
  /** How open the breath is right now, 0 to 1. */
  level: () => number;
  playing: boolean;
  still: boolean;
  dots: number;
  filled: number;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const isFlower = look === 'flower';
  const isAir = look === 'air';
  const isWater = look === 'water';
  const clip = useId();
  const motion = useRef({ b: 0, time: 0, flow: 0 });

  useEffect(() => {
    const root = svg.current;
    if (!root) return;
    const all = (k: string) => root.querySelectorAll(`[data-k="${k}"]`);
    const parts = { halo: all('halo'), petal: all('petal'), orb: all('orb'), mote: all('mote'), wave: all('wave') };

    const draw = (dt: number) => {
      const m = motion.current;
      const was = m.b;
      m.b += (level() - m.b) * Math.min(1, dt * 14);
      if (playing) {
        m.time += dt;
        m.flow -= clamp((m.b - was) * 1.5, -0.02, 0.02);
      }
      const b = still ? 0.8 : m.b;
      const t = still ? 0 : m.time;

      parts.halo.forEach((n, i) => {
        n.setAttribute('r', (30 + b * (52 + i * 24) + Math.sin(t * 1.3 + i) * 1.2).toFixed(2));
        n.setAttribute('fill-opacity', (0.05 + b * 0.09).toFixed(3));
      });
      parts.petal.forEach((n, i) => {
        const k = Math.floor(i / 8);
        const a = (i % 8) * 45 + k * 22.5;
        const open = clamp(b * 1.24 - (2 - k) * 0.12, 0, 1);
        const sway = Math.sin(t * 0.9 + i * 0.8) * 1.4;
        const turn = a + (1 - open) * (k % 2 ? 24 : -24) + sway;
        n.setAttribute('transform', `rotate(${turn.toFixed(2)}) scale(${(0.34 + 0.66 * open).toFixed(3)} ${(0.36 + 0.64 * open).toFixed(3)})`);
      });
      const R = 24 + 38 * b;
      parts.orb.forEach((n, i) => n.setAttribute('r', (R - i * R * 0.3).toFixed(2)));
      parts.mote.forEach((n, i) => {
        const f = (((i * 0.75488 + m.flow) % 1) + 1) % 1;
        const r = R + 4 + (100 - R) * f;
        const a = i * 3.58 + f * 1.1 + t * 0.04;
        n.setAttribute('cx', (Math.cos(a) * r).toFixed(2));
        n.setAttribute('cy', (Math.sin(a) * r).toFixed(2));
        n.setAttribute('r', (1.6 + 2.6 * (1 - f)).toFixed(2));
        n.setAttribute('fill-opacity', (Math.sin(Math.PI * f) * 0.85).toFixed(3));
      });
      parts.wave.forEach((n, i) => {
        const y = 66 - 122 * b + i * 7;
        const A = 4.5 + 2.5 * Math.sin(t * 0.5 + i);
        let d = '';
        for (let x = -96; x <= 96; x += 8)
          d += `${d ? 'L' : 'M'}${x} ${(y + Math.sin(x / 26 + t * (1.1 - i * 0.3) + i * 2) * A).toFixed(1)}`;
        n.setAttribute('d', `${d}L96 100L-96 100Z`);
      });
    };

    draw(still ? 1 : 0);
    if (!playing || still) return;
    let frame = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // About 30 frames a second is enough, and kinder to a small phone.
      if (now - prev < 24) return;
      draw(Math.min(0.1, (now - prev) / 1000));
      prev = now;
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [look, level, playing, still]);

  return (
    <svg
      ref={svg}
      aria-hidden
      viewBox="-120 -120 240 240"
      className="block min-h-[180px] w-full max-w-[330px] flex-1 overflow-visible lg:max-w-[560px]"
    >
      {Array.from({ length: dots }, (_, i) => {
        const a = (i / dots) * 2 * Math.PI - Math.PI / 2;
        const on = i < filled;
        return (
          <circle
            key={i}
            cx={(Math.cos(a) * 113).toFixed(1)}
            cy={(Math.sin(a) * 113).toFixed(1)}
            r={on ? 5.5 : 3.5}
            className="fill-teal"
            fillOpacity={on ? 1 : 0.35}
          />
        );
      })}
      {!isWater && (
        <g className="fill-teal">
          <circle data-k="halo" r="62" />
          <circle data-k="halo" r="77" />
        </g>
      )}
      {isFlower && (
        <g>
          {PETALS.flatMap(({ d, opacity }) =>
            Array.from({ length: 8 }, (_, i) => (
              <path
                key={`${opacity}-${i}`}
                data-k="petal"
                d={d}
                className="fill-teal stroke-teal"
                fillOpacity={opacity}
                strokeWidth="1.4"
                vectorEffect="non-scaling-stroke"
              />
            )),
          )}
          <circle r="6" className="fill-accent" />
        </g>
      )}
      {isAir && (
        <g className="fill-teal">
          {Array.from({ length: 48 }, (_, i) => (
            <circle key={i} data-k="mote" />
          ))}
          <circle data-k="orb" fillOpacity="0.34" />
          <circle data-k="orb" fillOpacity="0.4" />
          <circle data-k="orb" fillOpacity="0.55" />
        </g>
      )}
      {isWater && (
        <g>
          <clipPath id={clip}>
            <circle r="92" />
          </clipPath>
          <circle r="92" className="fill-surface" fillOpacity="0.55" />
          <g clipPath={`url(#${clip})`} className="fill-teal">
            <path data-k="wave" fillOpacity="0.28" />
            <path data-k="wave" fillOpacity="0.34" />
            <path data-k="wave" fillOpacity="0.45" />
          </g>
          <circle r="92" fill="none" className="stroke-teal" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

/** Small drawings for the picture choice. */
export function PictureThumb({ look }: { look: Look }) {
  const isFlower = look === 'flower';
  const isAir = look === 'air';
  const isWater = look === 'water';
  return (
    <svg aria-hidden viewBox="-25 -25 50 50" className="h-[52px] w-[52px] fill-teal">
      {isFlower && (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 45})`}
              d="M0 -2 C5 -9 5 -17 0 -23 C-5 -17 -5 -9 0 -2z"
              fillOpacity="0.2"
              className="stroke-teal"
              strokeWidth="1.3"
            />
          ))}
          <circle r="2.5" className="fill-accent" />
        </>
      )}
      {isAir && (
        <>
          <circle r="12" fillOpacity="0.35" />
          <circle r="6" fillOpacity="0.7" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = i * 2.4;
            const r = 15 + ((i * 3.7) % 9);
            return <circle key={i} cx={(Math.cos(a) * r).toFixed(1)} cy={(Math.sin(a) * r).toFixed(1)} r="1.6" />;
          })}
        </>
      )}
      {isWater && (
        <>
          <path d="M-20 3 C-12 -3 -6 8 2 3 S14 -2 20 2 A20 20 0 0 1 -20 3z" fillOpacity="0.55" />
          <circle r="21" fill="none" className="stroke-teal" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}
