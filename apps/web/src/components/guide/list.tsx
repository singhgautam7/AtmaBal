import { Icon, type IconName } from '@/components/icon';
import type { T } from '@/i18n/translate';

/**
 * Every item under a text path, as numbered steps, icon rows or bullets.
 * `icons` takes a guide's icons and `at` the path they are named by.
 */
export function List({
  t,
  path,
  numbered,
  icons,
  at,
  iconClass = 'text-accent-deep',
  size = 24,
}: {
  t: T;
  path: string;
  numbered?: boolean;
  icons?: Partial<Record<string, IconName>>;
  at?: string;
  iconClass?: string;
  size?: number;
}) {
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
  if (keys.some((k) => icons?.[`${at}.${k}`])) {
    return (
      <ul role="list" className="flex flex-col gap-3">
        {keys.map((k) => (
          <li key={k} className="flex items-start gap-3">
            <Icon name={icons?.[`${at}.${k}`] ?? 'chev'} size={size} className={`flex-none ${iconClass}`} />
            <span className="min-w-0">{t(`${path}.${k}`)}</span>
          </li>
        ))}
      </ul>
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
