'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconPlay } from '@/components/icons';

/**
 * Plays the animation inside once, when half of its picture is in view
 * (styles/motion.css). Nothing is saved. `again` labels the "Play again" button.
 */
export function PlayOnce({ children, again }: { children: ReactNode; again?: string }) {
  const box = useRef<HTMLDivElement>(null);
  // The button does nothing without JavaScript, so it shows only once this runs.
  const [ready, setReady] = useState(false);

  const play = () => {
    const el = box.current!;
    el.classList.remove('play');
    void el.offsetWidth; // reflow, so the animation starts over
    el.classList.add('play');
  };

  useEffect(() => {
    setReady(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.5 },
    );
    io.observe(box.current!.querySelector('[data-play]') ?? box.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box}>
      {children}
      {again && (
        <button
          type="button"
          onClick={play}
          data-noprint
          className={`flex min-h-12 items-center gap-2 font-bold text-accent-deep motion-reduce:hidden ${ready ? '' : 'invisible'}`}
        >
          <IconPlay size={20} />
          {again}
        </button>
      )}
    </div>
  );
}
