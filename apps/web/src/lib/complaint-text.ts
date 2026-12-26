/** Symbols the cyber crime portal says it does not accept (notice and form text). */
const REJECTED = /[#$@^*`'"‘’“”~|!<>]/g;

const SWAP: Record<string, string> = { '!': '.', '|': '.', '@': ' at ' };

export interface ComplaintCheck {
  /** Characters counted as code points, after trimming. */
  length: number;
  /** Each rejected symbol found, once. */
  found: string[];
  /** Her text without those symbols. Nothing else is changed. */
  cleaned: string;
  /** The cleaned text reaches the minimum. */
  enough: boolean;
}

export function checkComplaint(text: string, min: number): ComplaintCheck {
  const cleaned = text.replace(REJECTED, (s) => SWAP[s] ?? '').trim();
  const length = [...cleaned].length;
  return { length, found: [...new Set(text.match(REJECTED) ?? [])], cleaned, enough: length >= min };
}
