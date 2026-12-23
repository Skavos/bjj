import { describe, expect, it } from 'vitest';
import css from '../tokens.css?raw';

const blocks = [...css.matchAll(/\{([^{}]*)\}/g)].map((m) => Object.fromEntries([...m[1]!.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((x) => [x[1]!, x[2]!])));
const [light, darkAuto, dark] = blocks as Record<string, string>[];

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

describe.each([['hell', light!], ['dunkel', dark!]])('Kontrast %s', (_, t) => {
  const pairs = (min: number, list: [string, string][]) => it.each(list)(`%s auf %s ≥ ${min}`, (a, b) => expect(ratio(t[a]!, t[b]!)).toBeGreaterThanOrEqual(min));
  pairs(7, [['ink', 'bg'], ['ink', 'tile'], ['muted', 'bg'], ['bg', 'ink'], ['on-cloth', 'cloth'], ['on-focus', 'focus']]);
  pairs(4.5, [['on-cloth-2', 'cloth']]);
  // Shapes: both people must be seen, and which one is me without any colour vision.
  pairs(3, [['me', 'tile'], ['me-2', 'tile'], ['me-2', 'bg'], ['on-cloth-3', 'cloth'], ['me', 'bg'], ['other', 'tile'], ['other', 'bg'], ['other-cloth', 'cloth'], ['focus', 'cloth'], ['line-strong', 'bg']]);
  pairs(2.3, [['me', 'other'], ['on-cloth', 'other-cloth'], ['other-2', 'tile'], ['other-2', 'bg'], ['other-cloth-2', 'cloth']]);
  // Even my side in the shade is no lighter than the other one in the light, and the other way round in the dark.
  pairs(1.8, [['me-2', 'other'], ['on-cloth-3', 'other-cloth']]);
});
it('beide dunklen Blöcke sind gleich', () => expect(darkAuto).toEqual(dark));
