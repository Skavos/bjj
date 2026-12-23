// Draws public/icon.svg: the mount from src/ui/Figures.tsx, me on top.
import { writeFileSync } from 'node:fs';
const cloth = '#1d3279';
const person = ({ head: [x, y], trunk, limbs }, color) => {
  const parts = [...limbs.map((d) => [d, 6]), [trunk, 10]];
  const lines = (c, more) => parts.map(([d, w]) => `<path d="${d}" stroke="${c}" stroke-width="${w + more}"/>`).join('');
  return `${lines(cloth, 4)}<circle cx="${x}" cy="${y}" r="8" fill="${cloth}"/>${lines(color, 0)}<circle cx="${x}" cy="${y}" r="6" fill="${color}"/>`;
};
const under = { head: [8, 45], trunk: 'M18 48L48 49', limbs: ['M48 49L64 34L72 51', 'M20 46L27 36L35 32'] };
const over = { head: [35, 8], trunk: 'M38 18L42 34', limbs: ['M42 35L30 43L48 45', 'M38 19L27 28L20 39'] };
writeFileSync('public/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${cloth}"/><g transform="translate(72 118) scale(4.75)" fill="none" stroke-linecap="round" stroke-linejoin="round">${person(under, '#7f93dd')}${person(over, '#ffffff')}</g></svg>\n`);
