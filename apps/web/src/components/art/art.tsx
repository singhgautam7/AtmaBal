import { cn } from '@/lib/cn';
import { PICTURES, type ArtName } from './pictures';

/** Clocks and bodies read the same way in every script. Everything else turns in right to left. */
const NOT_MIRRORED = new Set<ArtName>([
  'change-often',
  'front-to-back',
  'gentle-massage',
  'keep-outside',
  'pad-in-place',
  'period-pants',
  'stretch',
  'track-later',
  'wait-a-while',
  'dial-cup',
  'dial-pad',
  'dial-pants',
  'dial-tampon',
]);

const CALM = new Set<ArtName>(['rest-breathe', 'slow-breath', 'dark-room', 'phone-away', 'topic-calm']);

const picture = (name: ArtName) => {
  const p: string | { box: string; body: string } = PICTURES[name];
  // `box` is the width and height of the ones that are not 96 square.
  const { box, body } = typeof p === 'string' ? { box: '96 96', body: p } : p;
  return { box: `0 0 ${box}`, body };
};

/** One picture, inline so it follows the theme. Decoration unless `alt` is given. */
export function Art({
  name,
  className,
  alt,
  cover,
}: {
  name: ArtName;
  className?: string;
  alt?: string;
  /** Fill a box of another shape, cutting the edges. */
  cover?: boolean;
}) {
  const { box, body } = picture(name);
  return (
    <svg
      viewBox={box}
      preserveAspectRatio={cover ? 'xMidYMid slice' : undefined}
      className={cn(!NOT_MIRRORED.has(name) && 'mir', className)}
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      focusable="false"
      // Our own committed pictures, never text from a user.
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

const SIZES = {
  step: 'size-[84px] rounded-[16px] lg:size-[112px] lg:rounded-[21px]',
  note: 'size-[72px] rounded-[14px]',
  path: 'size-[72px] rounded-[14px] lg:size-24 lg:rounded-[18px]',
  choice: 'size-20 rounded-[15px] lg:size-24 lg:rounded-[18px]',
} as const;

/** A picture on its ground. `data-play` marks the ones that move, for <PlayOnce>. */
export function ArtTile({ name, size, className }: { name: ArtName; size: keyof typeof SIZES; className?: string }) {
  return (
    <span
      data-play={picture(name).body.includes('class="mo') || undefined}
      className={cn(
        'block flex-none overflow-hidden',
        CALM.has(name) ? 'bg-art-ground-calm' : 'bg-art-ground',
        SIZES[size],
        className,
      )}
    >
      <Art name={name} className="block size-full" />
    </span>
  );
}
