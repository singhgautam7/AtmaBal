import { describe, expect, it } from 'vitest';
import { checkComplaint } from '@/lib/complaint-text';

describe('checkComplaint', () => {
  it('counts Hindi by character, not by byte', () => {
    const r = checkComplaint('  मेरी शिकायत  ', 11);
    expect(r).toMatchObject({ length: 11, enough: true, found: [], cleaned: 'मेरी शिकायत' });
  });

  it('lists each rejected symbol once and removes it', () => {
    const r = checkComplaint('He wrote "pay $5" to me@x! Don’t!', 200);
    expect(r.found).toEqual(['"', '$', '@', '!', '’']);
    expect(r.cleaned).toBe('He wrote pay 5 to me at x. Dont.');
    expect(r.enough).toBe(false);
  });

  it('leaves ordinary punctuation alone', () => {
    const text = 'On 3/4, at 9:15 (night) - he said: stop? Yes.\nSecond line & more_';
    expect(checkComplaint(text, 1).cleaned).toBe(text);
  });
});
