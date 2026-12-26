import type { Guide } from './types';
import { bodyGuides } from './body';
import { calmGuides } from './calm';
import { helpingGuides } from './helping';
import { periodGuides } from './periods';
import { photosGuides } from './photos';
import { rightsGuides } from './rights';
import { travelGuides } from './travel';
import { under18Guides } from './under18';
import { workGuides } from './work';

export const GUIDES: Guide[] = [
  ...periodGuides,
  ...bodyGuides,
  ...calmGuides,
  ...photosGuides,
  ...helpingGuides,
  ...travelGuides,
  ...workGuides,
  ...under18Guides,
  ...rightsGuides,
];

const bySlug = new Map(GUIDES.map((g) => [g.slug, g]));

export function getGuide(slug: string): Guide | undefined {
  return bySlug.get(slug);
}

/** Title and one-line description of any page, guide or not. */
export function pageCardKeys(route: string): { ns: string; title: string; card: string } {
  const g = getGuide(route);
  return g
    ? { ns: g.ns, title: `guides.${g.key}.title`, card: `guides.${g.key}.card` }
    : { ns: 'meta', title: `pages.${route}.title`, card: `pages.${route}.card` };
}

/** Text files a list of links needs, so a page never mixes languages. */
export function namespacesFor(routes: readonly string[]): string[] {
  return [...new Set(routes.map((r) => pageCardKeys(r).ns))];
}
