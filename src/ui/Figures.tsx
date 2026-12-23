import { memo } from 'react';
import type { SpotId } from '../core/spots';

/**
 * One drawing per row of positions, two people each. The strong one is always me, so the same
 * drawing shows both sides and nobody has to translate „unten“ or „Abwehr“ first.
 * viewBox 0 -2 96 58, the mat is at y = 52.
 */
interface Body {
  head: readonly [number, number];
  trunk: string;
  limbs: readonly string[];
}
type Pair = readonly [under: Body, over: Body, front: 0 | 1];

const PAIRS: Record<string, Pair> = {
  stand: [
    { head: [35, 9], trunk: 'M33 19L28 33', limbs: ['M28 33L35 42L32 52', 'M28 33L21 42L14 51', 'M33 20L43 25L53 20'] },
    { head: [61, 9], trunk: 'M63 19L68 33', limbs: ['M68 33L61 42L64 52', 'M68 33L75 42L82 51', 'M63 20L54 27L44 31'] },
    0,
  ],
  guard: [
    { head: [8, 44], trunk: 'M18 47L38 48', limbs: ['M38 47L52 27L72 31', 'M20 45L30 36L42 30'] },
    { head: [49, 10], trunk: 'M55 19L66 37', limbs: ['M66 38L60 50L80 51', 'M55 20L44 32L34 41'] },
    0,
  ],
  half: [
    { head: [8, 42], trunk: 'M18 45L40 48', limbs: ['M40 47L56 34L70 51', 'M40 48L56 51L78 50', 'M20 43L28 33L38 29'] },
    { head: [24, 21], trunk: 'M33 26L52 30', limbs: ['M52 31L66 40L88 48', 'M52 31L48 43L50 51', 'M33 28L26 38L16 36'] },
    1,
  ],
  side: [
    { head: [8, 45], trunk: 'M18 48L46 49', limbs: ['M46 49L62 35L70 51', 'M46 49L60 51L78 51'] },
    { head: [33, 16], trunk: 'M31 29L49 27', limbs: ['M29 30L22 40L24 50', 'M49 28L56 38L52 47'] },
    1,
  ],
  mount: [
    { head: [8, 45], trunk: 'M18 48L48 49', limbs: ['M48 49L64 34L72 51', 'M20 46L27 36L35 32'] },
    { head: [35, 8], trunk: 'M38 18L42 34', limbs: ['M42 35L30 43L48 45', 'M38 19L27 28L20 39'] },
    1,
  ],
  back: [
    { head: [32, 15], trunk: 'M36 25L41 44', limbs: ['M41 45L25 33L14 51', 'M36 26L27 34L34 41'] },
    { head: [55, 11], trunk: 'M59 21L65 43', limbs: ['M65 44L47 37L32 47', 'M59 22L49 31L35 28'] },
    1,
  ],
  turtle: [
    { head: [17, 43], trunk: 'M27 41L48 33', limbs: ['M48 33L56 41L44 51L62 51', 'M27 42L32 51L20 51'] },
    { head: [50, 9], trunk: 'M56 18L70 33', limbs: ['M70 34L68 50L86 51', 'M56 19L46 27L34 31'] },
    1,
  ],
  legs: [
    { head: [8, 34], trunk: 'M17 39L33 47', limbs: ['M33 47L50 37L68 41', 'M33 47L46 51L60 51', 'M17 40L16 51'] },
    { head: [88, 28], trunk: 'M80 34L66 47', limbs: ['M66 47L50 27L36 36', 'M80 35L72 45L62 36'] },
    1,
  ],
};

/** A rim in the colour of the ground keeps two bodies apart where they cross. */
function Person({ b, color }: { b: Body; color: string }) {
  const parts = [...b.limbs.map((d) => [d, 6] as const), [b.trunk, 10] as const];
  const [cx, cy] = b.head;
  return (
    <>
      <g stroke="var(--ground)">{parts.map(([d, w]) => <path key={d} d={d} strokeWidth={w + 4} />)}</g>
      <circle cx={cx} cy={cy} r={8} fill="var(--ground)" />
      <g stroke={color}>{parts.map(([d, w]) => <path key={d} d={d} strokeWidth={w} />)}</g>
      <circle cx={cx} cy={cy} r={6} fill={color} />
    </>
  );
}

/** Decoration for the ear: the name always stands next to it. */
export const Figure = memo(function Figure({ at, className = '' }: { at: SpotId; className?: string }) {
  const [row, side] = at.split('-');
  const [under, over, front] = PAIRS[row!]!;
  const both = [
    <Person key={0} b={under} color={side === 'o' ? 'var(--other)' : 'var(--me)'} />,
    <Person key={1} b={over} color={side === 'o' ? 'var(--me)' : 'var(--other)'} />,
  ];
  return (
    <svg aria-hidden viewBox="0 -2 96 58" className={`block ${className}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {front === 1 ? both : both.reverse()}
    </svg>
  );
});
