const CSS = `@media print {
  @page { margin: 10mm; }
  main { max-width: none !important; padding: 0 !important; }
  .min-h-dvh { min-height: 0 !important; }
}`;

/** A print sheet fills one A4 page: smaller margins, no screen padding or height. */
export function SheetStyle() {
  return <style>{CSS}</style>;
}
