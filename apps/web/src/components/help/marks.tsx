const PROPS = {
  width: 14,
  height: 14,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export const TickIcon = () => (
  <svg {...PROPS}>
    <path d="M5 13l4 4L19 7" />
  </svg>
);

export const CommunityIcon = () => (
  <svg {...PROPS}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 20c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5M16 5.5a3.5 3.5 0 010 6M18 15c2 .7 3 2.5 3 5" />
  </svg>
);
