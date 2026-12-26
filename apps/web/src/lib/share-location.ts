/** The message she sends from her own apps. The site sends nothing itself. */

/** iPhone wants `sms:&body=`, Android and others `sms:?body=`. */
export function smsHref(body: string, ios: boolean): string {
  return `sms:${ios ? '&' : '?'}body=${encodeURIComponent(body)}`;
}

export function whatsappHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildMessage(
  t: (key: string, values?: Record<string, string>) => string,
  { place, link, accuracy, time }: { place?: string; link?: string; accuracy?: string; time: string },
): string {
  const lines = [t('message.start')];
  if (place) lines.push(t('message.place', { place }));
  if (link && accuracy) lines.push(t('message.link', { link }), accuracy);
  lines.push(t('message.time', { time }), t('message.onePoint'));
  return lines.join('\n');
}
