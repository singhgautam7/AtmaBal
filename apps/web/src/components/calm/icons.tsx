import type { ReactNode } from 'react';

function Icon({ size = 20, width = 1.8, children }: { size?: number; width?: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
    >
      {children}
    </svg>
  );
}

export const IconPlay = () => (
  <Icon width={2.2}>
    <path d="M8 5.5v13l10.5-6.5z" />
  </Icon>
);
export const IconPause = () => (
  <Icon width={2.6}>
    <path d="M9 6v12M15 6v12" />
  </Icon>
);
export const IconSound = () => (
  <Icon size={21}>
    <path d="M5 9.5v5h3.5L13 18.5v-13L8.5 9.5zM16.5 9a4 4 0 0 1 0 6" />
  </Icon>
);
export const IconVibrate = () => (
  <Icon size={21}>
    <rect x="8" y="4" width="8" height="16" rx="2" />
    <path d="M4.5 9v6M19.5 9v6" />
  </Icon>
);
