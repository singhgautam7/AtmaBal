import { expect, test } from 'vitest';
import { pageI18n } from '@/i18n/server';
import { accuracyWords } from '@/lib/location';
import { locationShareUrl } from '@/lib/maps';
import { buildMessage, smsHref, whatsappHref } from '@/lib/share-location';

const t = pageI18n('en', ['unsafe']).t('unsafe');
const body = 'I am at: A & B\nTime: 9?';

test('SMS link differs on iPhone', () => {
  expect(smsHref('a b', false)).toBe('sms:?body=a%20b');
  expect(smsHref('a b', true)).toBe('sms:&body=a%20b');
});

test('WhatsApp link keeps the whole message', () => {
  expect(whatsappHref(body).startsWith('https://wa.me/?text=')).toBe(true);
  expect(new URL(whatsappHref(body)).searchParams.get('text')).toBe(body);
});

test('accuracy is said in plain buckets', () => {
  expect(accuracyWords(3)).toEqual({ key: 'good', n: 10 });
  expect(accuracyWords(31)).toEqual({ key: 'good', n: 30 });
  expect(accuracyWords(200)).toEqual({ key: 'good', n: 200 });
  expect(accuracyWords(420)).toEqual({ key: 'rough', n: 400 });
  expect(accuracyWords(2600)).toEqual({ key: 'veryRough', n: 3 });
  expect(t('accuracy.rough', { n: 400 })).toContain('may be off');
});

test('message holds the point, the time and says it is not live', () => {
  const link = locationShareUrl({ lat: 12.9716, lng: 77.5946 });
  const text = buildMessage(t, { link, accuracy: t('accuracy.good', { n: 30 }), time: '26 Dec, 9:05 pm' });
  expect(text).toContain(link);
  expect(text).toContain('26 Dec, 9:05 pm');
  expect(text).toContain('Within about 30 metres');
  expect(text).toContain('not live tracking');
  expect(text).not.toContain('I am at');
});

test('a typed place works without a position, braces and all', () => {
  const text = buildMessage(t, { place: 'Bus stop {near} the park', time: '9 pm' });
  expect(text).toContain('I am at: Bus stop {near} the park');
  expect(text).not.toContain('http');
});
