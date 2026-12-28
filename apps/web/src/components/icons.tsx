import type { SVGProps } from 'react';

/**
 * Shared line-icon set, matching the design concept's inline SVGs. All are
 * `stroke="currentColor"` so colour follows text; decorative by default
 * (aria-hidden) - pair with a text label for meaning, never colour/shape alone.
 */
export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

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

/** For icons that are more than one path. The markup is our own, never text from a user. */
const draw = (markup: string) =>
  function Icon(p: IconProps) {
    return <svg {...base(p)} dangerouslySetInnerHTML={{ __html: markup }} />;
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

/* v3 line icons, from the handoff (art/icons). Name lookup is in icon.tsx. */
export const IconAlert = /* @__PURE__ */ draw('<path d="M12 4 21 19.5H3z"/><path d="M12 10v4M12 16.8v.1"/>');
export const IconBackPain = /* @__PURE__ */ draw('<circle cx="12" cy="4.800" r="2.200"/><path d="M7 20.500v-9A2.500 2.500 0 0 1 9.500 9h5a2.500 2.500 0 0 1 2.500 2.500v9"/><path d="M10 13.500h4M9.600 16h4.800M10 18.500h4"/>');
export const IconBag = /* @__PURE__ */ draw('<rect x="5" y="8" width="14" height="12" rx="2"/><path d="M9 8V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V8M9 12v4M15 12v4"/>');
export const IconBody = /* @__PURE__ */ draw('<circle cx="12" cy="5" r="2.4"/><path d="M7.4 21c0-3 1.4-4.6 1.4-7.2C8.8 12 7.4 11.6 7.4 10c0-1 .8-1.6 1.8-1.6h5.6c1 0 1.8.6 1.8 1.6 0 1.6-1.4 2-1.4 3.8 0 2.6 1.4 4.2 1.4 7.2"/>');
export const IconBowl = /* @__PURE__ */ draw('<path d="M3.600 11h16.800a8.400 8.400 0 0 1-5 7.600V20H8.600v-1.400a8.400 8.400 0 0 1-5-7.600z"/><path d="M9 7.600c-1.200-1.200 1.200-2 0-3.400M14 7.600c-1.200-1.200 1.200-2 0-3.400"/>');
export const IconBrief = /* @__PURE__ */ draw('<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M9 8V5.5h6V8M4 12.6h16M12 11.4v2.4"/>');
export const IconBus = /* @__PURE__ */ draw('<rect x="5" y="4" width="14" height="13.500" rx="2.400"/><path d="M5 11.500h14M7.600 17.500V20M16.400 17.500V20M8.400 14.600v.1M15.600 14.600v.1"/>');
export const IconCalendar = /* @__PURE__ */ draw('<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M12 12.4c1.4 1.6 1.9 2.4 1.9 3.2a1.9 1.9 0 0 1-3.8 0c0-.8.5-1.6 1.9-3.2z"/>');
export const IconCar = /* @__PURE__ */ draw('<path d="M4 16v-3.600l2-5A2 2 0 0 1 7.800 6h8.400A2 2 0 0 1 18 7.400l2 5V16zM4.600 11.500h14.800"/><path d="M6 16v2.400M18 16v2.400M7.500 13.800v.1M16.500 13.800v.1"/>');
export const IconBars = /* @__PURE__ */ path('M4 20h16M7 20v-6M12 20V6M17 20v-9');
export const IconChatalert = /* @__PURE__ */ draw('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M12 8v3.4M12 13.4v.1"/>');
export const IconCheck = /* @__PURE__ */ draw('<rect x="5" y="4.6" width="14" height="16" rx="2"/><path d="M9.4 4.6V3h5.2v1.6M8.6 12.6l2.4 2.4 4.6-5"/>');
export const IconClock = /* @__PURE__ */ draw('<circle cx="12" cy="12" r="8.6"/><path d="M12 7v5l3.4 2"/>');
export const IconCloud = /* @__PURE__ */ draw('<path d="M7 17.6a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.8 1.2 3.5 3.5 0 0 1-.4 6.8z"/><path d="M9 20.6h6"/>');
export const IconCup = /* @__PURE__ */ draw('<path d="M5 9h11v6a4.500 4.500 0 0 1-4.500 4.500h-2A4.500 4.500 0 0 1 5 15zM16 10.500h1.500a2.400 2.400 0 0 1 0 5H16"/><path d="M8.500 6c-1-1 1-1.600 0-2.800M12.500 6c-1-1 1-1.600 0-2.800"/>');
export const IconCycle = /* @__PURE__ */ draw('<path d="M19.8 9.6A8.4 8.4 0 0 0 4 9.8M4.2 14.4A8.4 8.4 0 0 0 20 14.2"/><path d="M20.6 5v4.8h-4.8M3.4 19v-4.8h4.8"/>');
export const IconExt = /* @__PURE__ */ path('M13 5h6v6M19 5l-8.500 8.500M10 6.500H5V19h12.500v-5');
export const IconFaint = /* @__PURE__ */ path('M12 12a1.6 1.6 0 1 1 1.6 1.6A4 4 0 1 1 16 9.4M13.6 13.6A6.6 6.6 0 0 0 19 7.4M8 9.8A6.4 6.4 0 0 0 13.6 20 7.6 7.6 0 0 0 21 12.6');
export const IconFever = /* @__PURE__ */ draw('<path d="M9.5 13.6V5.5a2.5 2.5 0 0 1 5 0v8.1a4.4 4.4 0 1 1-5 0z"/><path d="M12 9v7.4M17.8 6h2.4M17.8 9.5h2.4"/><circle cx="12" cy="17" r="1.2"/>');
export const IconFinger = /* @__PURE__ */ path('M6 16.500c.8-1.600 1-3 1-4.500a5 5 0 0 1 10 0c0 1.500 0 3-.4 4.800M9.600 19c1-2 1.400-4.400 1.400-7a1.200 1.200 0 0 1 2.400 0c0 3-.4 5.600-1.300 8M4.600 9.600A8 8 0 0 1 17.400 6');
export const IconFirst = /* @__PURE__ */ path('M12 21v-8M12 13c-4.6 0-6.6-2.4-6.6-6.4C9.6 6.6 12 8.8 12 13zM12 10.6c0-3.6 2-5.8 6.2-5.8 0 3.8-1.8 6-6.2 6');
export const IconFlask = /* @__PURE__ */ path('M9.500 4h5M10.500 4v5L5.600 17.600A1.800 1.800 0 0 0 7.200 20h9.600a1.800 1.800 0 0 0 1.600-2.400L13.500 9V4M8 15h8');
export const IconGirl = /* @__PURE__ */ draw('<circle cx="12" cy="9" r="4.6"/><path d="M7.4 9c-2 2-2.2 4.4-2 7M16.6 9c2 2 2.2 4.4 2 7M7.6 8.4c3 0 4.4-1.4 5-3 .8 1.6 2 2.6 4 3M8.6 20.6c0-2.4 1.2-4 3.4-4s3.4 1.6 3.4 4"/>');
export const IconGlobe = /* @__PURE__ */ draw('<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.6 2.6 3.6 5.4 3.6 8.6s-1 6-3.6 8.6C9.4 18 8.4 15.2 8.4 12s1-6 3.6-8.6z"/>');
export const IconHand = /* @__PURE__ */ path('M7 12V7.4a1.4 1.4 0 0 1 2.8 0V11M9.8 10.6V5a1.4 1.4 0 0 1 2.8 0v5.6M12.6 10.8V6a1.4 1.4 0 0 1 2.8 0v6M15.4 11V8.4a1.4 1.4 0 0 1 2.8 0V14c0 4-2.4 6.6-6 6.6-3 0-4.4-1.6-5.6-3.8L4.4 13a1.4 1.4 0 0 1 2.2-1.6L8 13.2');
export const IconHeat = /* @__PURE__ */ draw('<path d="M9.4 7V4.4h5.2V7M8 7h8a2.4 2.4 0 0 1 2.4 2.4v8.2A2.4 2.4 0 0 1 16 20H8a2.4 2.4 0 0 1-2.4-2.4V9.4A2.4 2.4 0 0 1 8 7z"/><path d="M9 11v5M12 11v5M15 11v5"/>');
export const IconImage = /* @__PURE__ */ draw('<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17.5 4.6-4 3 2.4 3.6-3.6 3.8 3.6"/>');
export const IconImagefake = /* @__PURE__ */ draw('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M12 5v14M8 9.5v.1M16 9.5v.1M8 14.5c1 .8 2.4 1 4 1M12 13.6c1.6 0 3 .2 4 1"/>');
export const IconImagelock = /* @__PURE__ */ draw('<path d="M20 10V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h5M4.6 16.6l4.2-3.8 2.4 1.8"/><circle cx="9" cy="9.6" r="1.4"/><rect x="14" y="15" width="7" height="5.4" rx="1"/><path d="M15.6 15v-1.6a1.9 1.9 0 0 1 3.8 0V15"/>');
export const IconKey = /* @__PURE__ */ draw('<circle cx="8" cy="12" r="4"/><path d="M12 12h8.500M17 12v3M20 12v2.400"/>');
export const IconLate = /* @__PURE__ */ draw('<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M10.4 13.6a1.7 1.7 0 1 1 2.4 1.5c-.6.3-.8.6-.8 1.1M12 17.9v.1"/>');
export const IconLetter = /* @__PURE__ */ path('M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 15.5h4');
export const IconMinus = /* @__PURE__ */ path('M5 12h14');
export const IconMood = /* @__PURE__ */ draw('<circle cx="12" cy="12" r="8.6"/><path d="M8.8 10v.1M15.2 10v.1M8.6 15.6c1.2-1.2 2.2-1.6 3.4-1.6s2.2.4 3.4 1.6"/>');
export const IconMoon = /* @__PURE__ */ path('M19.6 14.4A8.2 8.2 0 0 1 9.6 4.4a8.2 8.2 0 1 0 10 10z');
export const IconNo = /* @__PURE__ */ draw('<circle cx="12" cy="12" r="8.600"/><path d="M6 6l12 12"/>');
export const IconNopad = /* @__PURE__ */ draw('<path d="M12 3.4A3.6 3.6 0 0 1 15.6 7v10a3.6 3.6 0 0 1-7.2 0V7A3.6 3.6 0 0 1 12 3.4z" stroke-dasharray="2.4 2.6"/><path d="M4 4.6 20 19.4"/>');
export const IconNotHelped = /* @__PURE__ */ draw('<rect x="3.2" y="9" width="12.6" height="6.6" rx="3.3" transform="rotate(-35 9.5 12.3)"/><path d="m8 9.6 3.6 5.2M16.5 15.5l4 4M20.5 15.5l-4 4"/>');
export const IconOptions = /* @__PURE__ */ draw('<path d="M12 21v-7M12 14c0-4-6-3-6-8M12 14c0-4 6-3 6-8"/><path d="M3.6 8 6 5.4 8.4 8M15.6 8 18 5.4 20.4 8"/>');
export const IconPeople = /* @__PURE__ */ draw('<circle cx="8.5" cy="8.4" r="3"/><path d="M3 19.5c0-3.6 2.4-5.6 5.5-5.6s5.5 2 5.5 5.6"/><path d="M15 5.8a3 3 0 0 1 0 5.4M17 14.6c2.4.6 4 2.3 4 4.9"/>');
export const IconPill = /* @__PURE__ */ draw('<rect x="4" y="5" width="16" height="14" rx="2.400"/><path d="M8 9.400v.1M12 9.400v.1M16 9.400v.1M8 14.500v.1M12 14.500v.1M16 14.500v.1" stroke-width="2.600"/>');
export const IconPlay = /* @__PURE__ */ path('M19 12a7 7 0 1 1-2.200-5.100M19 4v4.500h-4.500');
export const IconPlus = /* @__PURE__ */ path('M12 5v14M5 12h14');
export const IconPregnant = /* @__PURE__ */ draw('<circle cx="11" cy="4.6" r="2.2"/><path d="M9.6 9.2c-1.4 3-1.6 6.4-1.6 11.4M12 9.2c.6 1.4 4.6 2 4.6 5.2 0 2.2-1.8 3-3.4 3v3.2"/>');
export const IconProducts = /* @__PURE__ */ draw('<path d="M10 3.4a3.6 3.6 0 0 1 3.6 3.6v10a3.6 3.6 0 0 1-7.2 0V7A3.6 3.6 0 0 1 10 3.4zM6.4 10H4v4h2.4M13.6 10H16v4h-2.4M10 7.4v9.2"/><path d="M19.6 5v14"/>');
export const IconRash = /* @__PURE__ */ draw('<path d="M5 12a7 7 0 1 1 14 0c0 4-3 8-7 8s-7-4-7-8z"/><path d="M9 10v.1M13 8.600v.1M15.400 12v.1M10.500 14v.1M13.500 16v.1"/>');
export const IconRefused = /* @__PURE__ */ draw('<path d="M6 3h8l4 4v6"/><path d="M6 3v18h6M14 3v4h4M9 12h5M9 15.5h3"/><path d="m15.5 16.5 5 5M20.5 16.5l-5 5"/>');
export const IconRing = /* @__PURE__ */ draw('<path d="M8 11.500 6 7l2-2.500h8L18 7l-2 4.500"/><circle cx="12" cy="15" r="5"/>');
export const IconRoute = /* @__PURE__ */ draw('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>');
export const IconRuler = /* @__PURE__ */ draw('<rect x="3" y="8.4" width="18" height="7.2" rx="1.6"/><path d="M7 8.4v3M11 8.4v4M15 8.4v3M18.4 8.4v2"/>');
export const IconRun = /* @__PURE__ */ draw('<circle cx="14.5" cy="4.8" r="2"/><path d="M6.5 11.4 10 8.4l4 1.6-2.4 4.6 3.4 2.2-1 4.2M11.4 15.4 9 18.2l-4 .4M14.4 11l2 2 3-.6"/>');
export const IconRupee = /* @__PURE__ */ draw('<circle cx="12" cy="12" r="8.6"/><path d="M8.8 8h6.4M8.8 10.8h6.4M8.8 8h2c3.4 0 3.4 5.4 0 5.4h-2l4.6 3.8"/>');
export const IconScale = /* @__PURE__ */ draw('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 10.500a5.400 5.400 0 0 1 8 0l-2 2h-4zM12 9.500v2"/>');
export const IconScreen = /* @__PURE__ */ draw('<rect x="6.4" y="3" width="11.2" height="18" rx="2.2"/><path d="M11 18h2"/>');
export const IconSpoon = /* @__PURE__ */ draw('<ellipse cx="7.600" cy="7.600" rx="3.200" ry="4.200" transform="rotate(-45 7.600 7.600)"/><path d="m10.400 10.400 9.400 9.400"/>');
export const IconSteps = /* @__PURE__ */ draw('<path d="M4 19h5v-5h5V9h6"/><path d="m17 5.8 3.2 3.2-3.2 3.2"/>');
export const IconSteth = /* @__PURE__ */ draw('<path d="M6.4 4H5v5a4.4 4.4 0 0 0 8.8 0V4h-1.4M9.4 13.4v2.4a4.6 4.6 0 0 0 9.2 0v-2"/><circle cx="18.6" cy="11.8" r="2"/>');
export const IconStreet = /* @__PURE__ */ path('M7 20 9.500 4M17 20 14.500 4M12 5v2.500M12 11v2.500M12 17v2.500');
export const IconSudden = /* @__PURE__ */ path('M13 3 5.5 13.5H11L10 21l8-11h-5.6z');
export const IconSun = /* @__PURE__ */ draw('<circle cx="12" cy="12" r="3.600"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600 18 18M18 6l-1.400 1.400M7.400 16.600 6 18"/>');
export const IconSyringe = /* @__PURE__ */ path('m14 4 6 6M17 7l-8.6 8.6L5.6 18.4 4 20M8.4 15.6 6 13.2 13.6 5.6l4.8 4.8-7.6 7.6zM10.4 9l2.2 2.2');
export const IconTable = /* @__PURE__ */ draw('<rect x="4" y="5" width="16" height="14" rx="1.6"/><path d="M4 9.6h16M4 14.2h16M10 5v14"/>');
export const IconTick = /* @__PURE__ */ path('m5 12.500 4.600 4.600L19 7.500');
export const IconWash = /* @__PURE__ */ draw('<path d="M4 11h9.4l2.6 2.8c1 1.2 2.4 1.2 4 1.2M4 15.4h6.4M4 19.4h13c1.4 0 3-1.6 3-3.4"/><path d="M12.5 3c1.5 1.8 2 2.6 2 3.4a2 2 0 0 1-4 0c0-.8.5-1.6 2-3.4z"/>');
export const IconWave = /* @__PURE__ */ path('M3 13c2 0 2-5 4-5s2 9 4.4 9S14 6 16 6s2 7 5 7');
