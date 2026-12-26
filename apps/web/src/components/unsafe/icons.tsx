/** Line icons from the "I feel unsafe" drawings. */
const PATHS = {
  share: 'M11 21s-6-5.4-6-10.4A6 6 0 0 1 17 10M13 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0M14 17h7M18 13.5l3.5 3.5-3.5 3.5',
  safe: 'M4.5 10.5L12 4l7.5 6.5V18a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2zM9 13.5l2.2 2.2 4-4.2',
  call: 'M6.5 4h3l1.5 4-2 1.4a11 11 0 0 0 5.6 5.6l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4zM20.5 3.5L15 9M15 5v4h4',
  alarm: 'M5 9.5v5h3.5L13 18.5v-13L8.5 9.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
} as const;

export function UnsafeIcon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg
      aria-hidden
      focusable={false}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? 'h-[30px] w-[30px] flex-none lg:h-9 lg:w-9'}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
