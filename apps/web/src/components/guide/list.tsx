import type { T } from '@/i18n/translate';

/** Every item under a text path, as bullets or numbered steps. */
export function List({ t, path, numbered }: { t: T; path: string; numbered?: boolean }) {
  const keys = t.keys(path);
  if (numbered) {
    return (
      <ol className="flex flex-col gap-3 text-[17px]">
        {keys.map((k, i) => (
          <li key={k} className="flex gap-3">
            <span
              aria-hidden
              className="flex h-7 w-7 flex-none items-center justify-center rounded-pill bg-accent-fill text-[15px] font-bold text-on-fill"
            >
              {i + 1}
            </span>
            <span className="pt-0.5">{t(`${path}.${k}`)}</span>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="flex list-disc flex-col gap-1.5 ps-5 text-[17px]">
      {keys.map((k) => (
        <li key={k}>{t(`${path}.${k}`)}</li>
      ))}
    </ul>
  );
}
