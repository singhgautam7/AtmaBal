/** Draws a plain card on a canvas and downloads it. Loaded only when asked for. */
export interface ImageCard {
  title: string;
  answer: string;
  list: string[];
  site: string;
}

export function saveImage({ title, answer, list, site }: ImageCard): void {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(name).trim();
  const family = getComputedStyle(document.body).fontFamily;
  const width = 1080;
  const pad = 80;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const wrap = (text: string, max: number) => {
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > max) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return [...lines, line];
  };

  // First pass measures the height, second pass draws.
  const paint = (draw: boolean) => {
    let y = pad;
    const block = (text: string, size: number, weight: number, color: string, indent = 0, bullet = false) => {
      ctx.font = `${weight} ${size}px ${family}`;
      ctx.fillStyle = color;
      wrap(text, width - pad * 2 - indent).forEach((line, i) => {
        y += size * 1.4;
        if (!draw) return;
        if (bullet && i === 0) ctx.fillText('•', pad, y);
        ctx.fillText(line, pad + indent, y);
      });
    };
    block(title, 60, 700, token('--ink'));
    y += 24;
    block(answer, 38, 400, token('--ink'));
    y += 24;
    for (const item of list) block(item, 34, 400, token('--ink'), 40, true);
    y += 40;
    block(site, 30, 600, token('--accent-deep'));
    return y + pad;
  };

  canvas.width = width;
  canvas.height = paint(false);
  ctx.fillStyle = token('--paper');
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paint(true);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'card.png'; // neutral file name on a shared phone
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}
