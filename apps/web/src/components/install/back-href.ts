/** Pages one tap away on the bar, which need no back arrow. */
const TOP = ['', 'map', 'guides', 'calm'];

/** Where the back arrow goes: the parent page. `page` is the route without language. */
export function parentHref(locale: string, page: string): string | undefined {
  if (TOP.includes(page)) return undefined;
  const parent = page.split('/').slice(0, -1).join('/');
  return `/${locale}/${parent ? `${parent}/` : ''}`;
}
