import type { ReactNode } from 'react';
import { ArtTile } from '@/components/art/art';
import type { ArtName } from '@/components/art/pictures';

/** An open note that is not a step: title, a few lines, sometimes a picture. */
export function NoteCard({
  title,
  art,
  children,
  actions,
}: {
  title?: string;
  art?: ArtName;
  children: ReactNode;
  /** Buttons, the full width of the card. */
  actions?: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-lg bg-accent-soft p-3">
      <div className="flex items-center gap-3">
        {art && <ArtTile name={art} size="note" />}
        <div className="flex min-w-0 flex-1 flex-col gap-1 px-1">
          {title && <h2 className="font-sans text-[17px] font-bold">{title}</h2>}
          {children}
        </div>
      </div>
      {actions}
    </section>
  );
}
