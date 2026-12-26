import type { Fact, Source } from '../types-facts';
import * as body from './body';
import * as crime from './crime';
import * as legal from './legal';
import * as official from './official';
import * as periods from './periods';
import * as safety from './safety';
import * as unsafe from './unsafe';
import * as work from './work';

const ALL = [periods, body, safety, work, legal, crime, unsafe, official];

function merge<V>(maps: Record<string, V>[]): Record<string, V> {
  const out: Record<string, V> = {};
  for (const map of maps) {
    for (const [id, value] of Object.entries(map)) {
      if (id in out) throw new Error(`Two facts or sources share the id "${id}"`);
      out[id] = value;
    }
  }
  return out;
}

export const FACTS = merge<Fact>(ALL.map((m) => m.facts));
export const SOURCES = merge<Source>(ALL.map((m) => m.sources));
