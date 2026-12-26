'use client';

/**
 * MapLibre with free OpenFreeMap tiles, loaded only on this page. The map is an
 * extra: the list beside it has everything, so any failure here just says so.
 */
import { useEffect, useRef, useState } from 'react';
import type { LayerSpecification, Map as MapLibre, Marker, StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useT } from '@/i18n/client';
import { spot, type Located, type Point } from '@/lib/places';

/** Above this many pins, nearby ones are grouped. */
const CLUSTER_OVER = 40;

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Verified: solid teal pin with a tick. Community: dashed ring with two people. */
function pinImage(verified: boolean): ImageData {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  c.lineWidth = 4;
  if (verified) {
    c.fillStyle = token('--teal');
    c.strokeStyle = token('--surface');
    c.beginPath();
    c.arc(32, 26, 22, Math.PI * 0.8, Math.PI * 0.2);
    c.lineTo(32, 62);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(22, 26);
    c.lineTo(29, 33);
    c.lineTo(43, 19);
    c.stroke();
  } else {
    c.fillStyle = token('--surface');
    c.strokeStyle = token('--ink-soft');
    c.beginPath();
    c.arc(32, 32, 22, 0, Math.PI * 2);
    c.fill();
    c.setLineDash([8, 6]);
    c.stroke();
    c.setLineDash([]);
    c.beginPath();
    c.arc(32, 27, 6, 0, Math.PI * 2);
    c.moveTo(22, 44);
    c.arc(32, 44, 10, Math.PI, 0);
    c.stroke();
  }
  return c.getImageData(0, 0, size, size);
}

function addImages(map: MapLibre) {
  for (const [id, verified] of [['verified', true], ['community', false]] as const) {
    if (map.hasImage(id)) map.removeImage(id);
    map.addImage(id, pinImage(verified), { pixelRatio: 1.4 });
  }
}

/** Colours of one base layer, from the --map-* tokens of the current theme. */
function colours({ id, type }: LayerSpecification): Record<string, string> {
  const colour = (name: string) => token(`--map-${name}`);
  if (type === 'background') return { 'background-color': colour('land') };
  if (type === 'fill') {
    if (id === 'building') return { 'fill-color': colour('land'), 'fill-outline-color': colour('street') };
    return { 'fill-color': colour(/water/.test(id) ? 'water' : /park|wood|grass|green|landcover/.test(id) ? 'park' : 'land') };
  }
  if (type === 'line') {
    const name = /water/.test(id)
      ? 'water'
      : /casing|boundary/.test(id)
        ? 'road-edge'
        : /motorway|trunk|primary|secondary|major/.test(id)
          ? 'road'
          : 'street';
    return { 'line-color': colour(name) };
  }
  // Road number signs keep their own colours.
  if (type === 'symbol' && !/shield/.test(id)) return { 'text-color': colour('label'), 'text-halo-color': colour('land') };
  return {};
}

/** The style in our colours before its first frame, so a dark page never flashes white. */
const tinted = (style: StyleSpecification): StyleSpecification => ({
  ...style,
  layers: style.layers.map((l) => ({ ...l, paint: { ...l.paint, ...colours(l) } }) as LayerSpecification),
});

/** The same colours again, after the theme changes. */
function tint(map: MapLibre) {
  for (const layer of map.getStyle().layers) {
    if (layer.id.startsWith('places')) continue;
    for (const [name, value] of Object.entries(colours(layer))) map.setPaintProperty(layer.id, name as never, value as never);
  }
}

function drawPlaces(map: MapLibre, places: Located[], selected: string | null) {
  const features = places.flatMap((p) => {
    const at = spot(p);
    return at
      ? [
          {
            type: 'Feature' as const,
            properties: { id: p.id, status: p.status },
            geometry: { type: 'Point' as const, coordinates: [at.lng, at.lat] },
          },
        ]
      : [];
  });
  for (const id of ['places-count', 'places-cluster', 'places-selected', 'places']) {
    if (map.getLayer(id)) map.removeLayer(id);
  }
  if (map.getSource('places')) map.removeSource('places');
  map.addSource('places', {
    type: 'geojson',
    data: { type: 'FeatureCollection', features },
    cluster: features.length > CLUSTER_OVER,
    clusterRadius: 50,
    clusterMaxZoom: 14,
  });
  map.addLayer({
    id: 'places-selected',
    type: 'circle',
    source: 'places',
    filter: ['==', ['get', 'id'], selected ?? ''],
    paint: { 'circle-radius': 30, 'circle-color': token('--accent'), 'circle-opacity': 0.3 },
  });
  map.addLayer({
    id: 'places',
    type: 'symbol',
    source: 'places',
    filter: ['!', ['has', 'point_count']],
    layout: { 'icon-image': ['get', 'status'], 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 10, 0.7, 13, 1] },
  });
  map.addLayer({
    id: 'places-cluster',
    type: 'circle',
    source: 'places',
    filter: ['has', 'point_count'],
    paint: {
      'circle-radius': 20,
      'circle-color': token('--surface'),
      'circle-stroke-width': 2,
      'circle-stroke-color': token('--ink-soft'),
    },
  });
  map.addLayer({
    id: 'places-count',
    type: 'symbol',
    source: 'places',
    filter: ['has', 'point_count'],
    layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Regular'], 'text-size': 14 },
    paint: { 'text-color': token('--ink') },
  });
}

/** Keeps the point of interest clear of the sheet or side panel. */
const padding = (sheet: number) =>
  window.matchMedia('(min-width: 64rem)').matches
    ? { left: 440, top: 180, right: 40, bottom: 40 }
    : { left: 0, top: 70, right: 0, bottom: Math.min(sheet, 436) };

export function MapCanvas({
  places,
  center,
  me,
  selected,
  sheet,
  onSelect,
}: {
  places: Located[];
  center: Point;
  me: Point | null;
  selected: string | null;
  sheet: number;
  onSelect: (id: string) => void;
}) {
  const t = useT('map');
  const holder = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibre | null>(null);
  const [failed, setFailed] = useState(false);
  /** Goes up when the theme changes, so the pins are drawn again. */
  const [look, setLook] = useState(0);
  const marker = useRef<Marker | null>(null);
  const gl = useRef<typeof import('maplibre-gl') | null>(null);
  const select = useRef(onSelect);
  const chosen = useRef(selected);
  const height = useRef(sheet);
  select.current = onSelect;
  chosen.current = selected;
  height.current = sheet;

  useEffect(() => {
    let gone = false;
    let made: MapLibre | undefined;
    let themes: MutationObserver | undefined;
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    let repaint = () => {};
    (async () => {
      const lib = await import('maplibre-gl');
      if (gone || !holder.current) return;
      gl.current = lib;
      const next = new lib.Map({
        container: holder.current,
        center: [center.lng, center.lat],
        zoom: 11,
        attributionControl: false,
      });
      next.setStyle('https://tiles.openfreemap.org/styles/positron', { transformStyle: (_, style) => tinted(style) });
      made = next;
      let loaded = false;
      // Single tile errors are normal; only a map that never loads has failed.
      next.on('error', () => !loaded && setFailed(true));
      next.on('load', () => {
        loaded = true;
        setFailed(false);
        addImages(next);
        tint(next);
        setMap(next);
      });
      next.on('click', 'places', (e) => {
        const id = e.features?.[0]?.properties.id;
        if (typeof id === 'string') select.current(id);
      });
      next.on('click', 'places-cluster', (e) =>
        next.easeTo({ center: e.lngLat, zoom: next.getZoom() + 2 }),
      );
      repaint = () => {
        if (!loaded) return;
        addImages(next);
        tint(next);
        setLook((n) => n + 1);
      };
      dark.addEventListener('change', repaint);
      themes = new MutationObserver(repaint);
      themes.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    })().catch(() => !gone && setFailed(true));
    return () => {
      gone = true;
      themes?.disconnect();
      dark.removeEventListener('change', repaint);
      made?.remove();
    };
    // The first centre only; later changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (map) drawPlaces(map, places, chosen.current);
  }, [map, places, look]);

  useEffect(() => {
    map?.easeTo({ center: [center.lng, center.lat], zoom: 11, padding: padding(height.current) });
  }, [map, center]);

  useEffect(() => {
    if (!map || !gl.current || !me) return;
    const dot = document.createElement('div');
    dot.className = 'h-[18px] w-[18px] rounded-full border-[3px] border-surface bg-accent shadow-pop';
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', t('map.you'));
    marker.current?.remove();
    marker.current = new gl.current.Marker({ element: dot }).setLngLat([me.lng, me.lat]).addTo(map);
    map.easeTo({ center: [me.lng, me.lat], zoom: 13, padding: padding(height.current) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, me]);

  useEffect(() => {
    if (!map || !map.getLayer('places-selected')) return;
    map.setFilter('places-selected', ['==', ['get', 'id'], selected ?? '']);
    const at = places.find((p) => p.id === selected);
    const point = at && spot(at);
    if (point) {
      map.easeTo({ center: [point.lng, point.lat], zoom: Math.max(14, map.getZoom()), padding: padding(height.current) });
    }
  }, [map, selected, places]);

  return (
    <>
      <div
        ref={holder}
        role="region"
        aria-label={t('map.label')}
        // MapLibre sets position: relative on its box, so it is sized, not placed.
        className="h-full w-full bg-map-land"
      />
      {failed && (
        <p role="status" className="absolute inset-x-4 top-20 rounded-lg bg-surface p-3 text-center shadow-card lg:left-[440px] lg:top-52">
          {t('map.failed')}
        </p>
      )}
      <p
        style={{ '--sheet': `${sheet}px` } as React.CSSProperties}
        className="absolute bottom-[calc(min(var(--sheet),100%-8px)+2px)] left-2 z-10 max-w-[calc(100%-90px)] rounded-sm bg-surface px-1.5 text-[12px] leading-snug text-ink-soft lg:bottom-1 lg:left-[440px]"
      >
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
          {t('map.osm')}
        </a>{' '}
        ·{' '}
        <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer" className="underline">
          {t('map.tiles')}
        </a>
      </p>
    </>
  );
}
