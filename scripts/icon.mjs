// Draws public/icon.svg: the mount from src/ui/drawings.ts, me on top. Then: npm run icons
import { writeFileSync } from 'node:fs';
import { DRAWINGS } from '../src/ui/drawings.ts';
const person = ([body, shade], a, b) => `<path d="${body}" fill="${a}"/><path d="${shade}" fill="${b}"/>`;
const { u, o } = DRAWINGS.mount;
writeFileSync('public/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#1d3279"/><g transform="translate(256 256) scale(.42) translate(-500 -300)">${person(u, '#8699e2', '#6176c6')}${person(o, '#ffffff', '#c3cdf0')}</g></svg>\n`);
