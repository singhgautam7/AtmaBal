/** Shape of data/<city>/places.json, made by pipeline/. One static file per type. */
export const PLACE_TYPES = ['women', 'police', 'osc', 'hospital', 'washroom', 'pharmacy'] as const;
export type PlaceType = (typeof PLACE_TYPES)[number];

export interface Place {
  /** From OpenStreetMap ("osm-n123") or an official list ("off-..."). */
  id: string;
  type: PlaceType;
  name: string;
  addr: string;
  phone: string;
  /** null = official, but its exact spot is not known: list it, no pin or directions. */
  lat: number | null;
  lng: number | null;
  hours: string;
  /** 'verified' = confirmed from an official source. 'community' = OpenStreetMap. */
  status: 'verified' | 'community';
  source: string;
  sourceUrl: string;
  lastChecked: string;
  /** Traffic police station: cannot take most complaints. */
  traffic?: boolean;
  /** Hospital tagged as having emergency care. Absent = not known, never "no". */
  emergency?: true;
}

export interface CityPlaces {
  city: string;
  coverage: 'verified' | 'basic';
  lastUpdated: string;
  places: Place[];
}
