import { memo } from 'react';
import type { SpotId } from '../core/spots';
import { DRAWINGS } from './drawings';

/**
 * One drawing per row of positions, two people each. The strong one is always me, so the same
 * drawing shows both sides and nobody has to translate „unten“ or „Abwehr“ first.
 * Decoration for the ear: the name always stands next to it.
 */
export const Figure = memo(function Figure({ at, className = '' }: { at: SpotId; className?: string }) {
  const [row, side = 'u'] = at.split('-');
  const both = DRAWINGS[row!]!;
  return (
    <svg aria-hidden viewBox="0 0 1000 600" className={`block ${className}`}>
      {(['u', 'o'] as const).map((who) => {
        const [body, shade] = both[who];
        const color = who === side ? 'me' : 'other';
        return (
          <g key={who}>
            <path d={body} fill={`var(--${color})`} />
            <path d={shade} fill={`var(--${color}-2)`} />
          </g>
        );
      })}
    </svg>
  );
});
