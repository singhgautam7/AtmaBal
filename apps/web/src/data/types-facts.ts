/** Every fact shown to a user has a source someone opened, and a date. */
export interface Fact {
  /** As shown in text: "24 hours", "Section 173(1)", "14490". */
  value: string;
  sourceTitle: string;
  sourceUrl: string;
  /** ISO date the source was last opened. */
  checkedOn: string;
}
export interface Source {
  /** Citation title, not translated. */
  title: string;
  url: string;
  checkedOn: string;
}
