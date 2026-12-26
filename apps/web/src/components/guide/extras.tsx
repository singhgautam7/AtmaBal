import type { ComponentType } from 'react';
import { FirstPeriod, PhasesExample, Products, SizeFinder } from '@/components/periods/guide-extras';
import type { Guide } from '@/data/guides/types';
import type { PageI18n } from '@/i18n/server';

export interface ExtraProps {
  i18n: PageI18n;
  guide: Guide;
}

export interface Extra {
  /** Server component. Client parts inside it can useT the guide's ns and `ns`. */
  Component: ComponentType<ExtraProps>;
  /** Extra text files it needs. */
  ns?: string[];
}

/** Interactive parts of guides, by slug: { 'periods/size': { Component: PadSize } }. */
export const EXTRAS: Partial<Record<string, Extra>> = {
  'periods/first': { Component: FirstPeriod },
  'periods/phases': { Component: PhasesExample },
  'periods/products': { Component: Products },
  'periods/size': { Component: SizeFinder },
};
