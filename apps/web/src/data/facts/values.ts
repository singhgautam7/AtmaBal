import { HELPLINES } from '../helplines';
import { FACTS } from './index';

/**
 * Values that fill {placeholders} in every text file. Helpline numbers are
 * {tel_<id>}, for example {tel_emergency}.
 */
export const FACT_VALUES: Record<string, string> = {
  ...Object.fromEntries(Object.entries(FACTS).map(([id, f]) => [id, f.value])),
  ...Object.fromEntries(Object.values(HELPLINES).map((h) => [`tel_${h.id}`, h.number])),
};
