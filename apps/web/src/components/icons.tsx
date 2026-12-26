import type { SVGProps } from 'react';

/**
 * Shared line-icon set, matching the design concept's inline SVGs. All are
 * `stroke="currentColor"` so colour follows text; decorative by default
 * (aria-hidden) - pair with a text label for meaning, never colour/shape alone.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, strokeWidth = 1.7, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  };
}

export function IconChart(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M4 20V4M4 20h16" />
      <path d="M7 15l3.5-4 3 2.2L20 7" />
    </svg>
  );
}

export function IconRights(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 3v18M6 7h12" />
      <path d="M6 7l-2.6 5a2.6 2.6 0 0 0 5.2 0L6 7zM18 7l-2.6 5a2.6 2.6 0 0 0 5.2 0L18 7z" />
    </svg>
  );
}

export function IconHelp(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M6.5 4h3l1.5 4-2 1.4a11 11 0 0 0 5.6 5.6l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4z" />
    </svg>
  );
}

/** Phone / tap-to-call. */
export const IconPhone = IconHelp;

export function IconDoc(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
      <path d="M9 13h6M9 16h6" />
    </svg>
  );
}

export function IconShield(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export function IconChat(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M4 5h16v11H9l-4 4V5z" />
    </svg>
  );
}

export function IconCam(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <path d="M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
    </svg>
  );
}

export function IconChevronRight(p: IconProps) {
  return (
    <svg {...base({ size: 20, strokeWidth: 1.7, ...p })} data-flip>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function IconChevronDown(p: IconProps) {
  return (
    <svg {...base({ size: 20, strokeWidth: 1.8, ...p })}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function IconChevronLeft(p: IconProps) {
  return (
    <svg {...base({ size: 20, strokeWidth: 1.7, ...p })} data-flip>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function IconPin(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 21s6-5.4 6-10A6 6 0 0 0 6 8c0 4.6 6 10 6 10z" />
      <circle cx="12" cy="8" r="2" />
    </svg>
  );
}

export function IconInfo(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8.2v.1" />
    </svg>
  );
}

export function IconSearch(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function IconDownload(p: IconProps) {
  return (
    <svg {...base({ size: 18, strokeWidth: 1.6, ...p })}>
      <path d="M12 3v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />
    </svg>
  );
}

export function IconLock(p: IconProps) {
  return (
    <svg {...base({ size: 16, strokeWidth: 1.5, ...p })}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function IconExit(p: IconProps) {
  return (
    <svg {...base({ size: 12, strokeWidth: 1.6, ...p })} viewBox="0 0 12 12">
      <path d="M3 9L9 3M5 3h4v4" />
    </svg>
  );
}

/** Funnel - the mobile map filter control. */
export function IconFilter(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M3 5h18l-7 8v6l-4-2v-4z" />
    </svg>
  );
}

/** "Locate me" crosshair - clearer than a pin for the my-location action. */
export function IconLocate(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}

export function IconHeart(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M12 20s-7-4.7-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.3-7 10-7 10z" />
    </svg>
  );
}

export function IconMindfulness(p: IconProps) {
  return (
    <svg {...base({ size: 24, strokeWidth: 1.8, ...p })}>
      <path d="M12 3a7 7 0 0 0-7 7v4a3 3 0 0 0 3 3h1v-6H7v-1a5 5 0 0 1 10 0v1h-2v6h1a3 3 0 0 0 3-3v-4a7 7 0 0 0-7-7z" />
    </svg>
  );
}

/** A trend arrow: rotates up/down/flat. */
export function IconTrendArrow({ dir, ...p }: IconProps & { dir: 'up' | 'down' | 'flat' }) {
  const deg = dir === 'up' ? -32 : dir === 'down' ? 32 : 0;
  return (
    <svg
      {...base({ size: 15, strokeWidth: 2, ...p })}
      style={{ transform: `rotate(${deg}deg)`, ...(p.style ?? {}) }}
    >
      <path d="M4 12h13" />
      <path d="M13 7l5 5-5 5" />
    </svg>
  );
}

const path = (d: string, defaults?: IconProps) =>
  function Icon(p: IconProps) {
    return (
      <svg {...base({ ...defaults, ...p })}>
        <path d={d} />
      </svg>
    );
  };

export const IconMenu = path('M4 7h16M4 12h16M4 17h16', { strokeWidth: 2 });
export const IconClose = path('M6 6l12 12M18 6L6 18', { strokeWidth: 2 });
export const IconHome = path('M4.5 10.5L12 4l7.5 6.5V18a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z');
export const IconBook = path(
  'M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5v13',
);
export const IconWind = path('M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7');
export const IconDrop = path(
  'M12 3.5c3.4 4.2 5.8 7.2 5.8 10.4a5.8 5.8 0 0 1-11.6 0C6.2 10.7 8.6 7.7 12 3.5zM9.3 14.3a2.8 2.8 0 0 0 2.5 2.6',
);
export const IconShare = path('M12 15V4M8 7.5L12 3.5l4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6');

export function IconPrint(p: IconProps) {
  return (
    <svg {...base(p)}>
      <path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
      <path d="M7 14h10v6H7z" />
    </svg>
  );
}

export function IconCopy(p: IconProps) {
  return (
    <svg {...base(p)}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </svg>
  );
}

export function IconQuestion(p: IconProps) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.7 9.5a2.4 2.4 0 1 1 3.4 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.1" />
    </svg>
  );
}

export function DiyaMark({ size = 30 }: { size?: number }) {
  const inner = Math.round(size * 0.68);
  return (
    <span
      aria-hidden
      className="flex flex-none items-center justify-center rounded-sm bg-accent-soft"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 200 200" width={inner} height={inner}>
        <path d="M100 12 C134 68 122 108 100 128 C78 108 66 68 100 12 Z" className="fill-accent" />
        <path d="M100 52 C117 80 111 106 100 118 C89 106 83 80 100 52 Z" className="fill-cat-4" />
        <rect x="95" y="118" width="10" height="34" rx="5" className="fill-accent-deep" />
        <path d="M28 138 Q100 196 172 138 Q157 176 100 180 Q43 176 28 138 Z" className="fill-accent-deep" />
      </svg>
    </span>
  );
}
