/** Small line pictures for the steps. No words inside, so every language can use them. */
const PICTURES = {
  share: 'M12 15V4M8.5 7.5 12 4l3.5 3.5M8 11H6v9h12v-9h-2',
  dots: 'M12 5.5h.01M12 12h.01M12 18.5h.01',
  lines: 'M5 7h14M5 12h14M5 17h14',
  plus: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 8.5v7M8.5 12h7',
  // The flame among other icons on the phone.
  grid: 'M4 4h6v6H4zM4 14h6v6H4zM14 14h6v6h-6zM17 3c2.2 2.6 1.5 5.4 0 7-1.5-1.6-2.2-4.4 0-7z',
} as const;

export type StepPicture = keyof typeof PICTURES;

export function Picture({ name }: { name: StepPicture }) {
  return (
    <svg
      aria-hidden
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'dots' ? 3 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PICTURES[name]} />
    </svg>
  );
}
