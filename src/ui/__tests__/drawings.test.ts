import { expect, it } from 'vitest';
import { SPOT_IDS } from '../../core/spots';
import { DRAWINGS } from '../drawings';

it('jede Position hat eine Zeichnung mit zwei Menschen, die ganz im Bild sind', () => {
  for (const id of SPOT_IDS) {
    const both = DRAWINGS[id.split('-')[0]!]!;
    for (const [body, shade] of [both.u, both.o]) {
      expect(shade).toMatch(/^M/);
      const starts = [...body.matchAll(/M(-?\d+) (-?\d+)/g)];
      expect(starts.length).toBeGreaterThan(0);
      for (const [, x, y] of starts) {
        expect(+x!).toBeGreaterThanOrEqual(0);
        expect(+x!).toBeLessThanOrEqual(1000);
        expect(+y!).toBeGreaterThanOrEqual(0);
        expect(+y!).toBeLessThanOrEqual(600);
      }
    }
  }
});
