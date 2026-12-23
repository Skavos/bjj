import { useSyncExternalStore } from 'react';

/** Plain hash names (`#position-side-u`): GitHub Pages has no server-side routing. */
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
window.addEventListener('popstate', emit);

const depth = (): number => (history.state as { depth?: number } | null)?.depth ?? 0;

export function go(to: string, opts: { replace?: boolean } = {}): void {
  const url = `#${to}`;
  if (opts.replace) history.replaceState({ depth: depth() }, '', url);
  else history.pushState({ depth: depth() + 1 }, '', url);
  window.scrollTo(0, 0);
  emit();
}

/** Back within the app; opened from a shortcut there is no „before“, so go to the fallback. */
export function back(fallback = 'heute'): void {
  if (depth() > 0) history.back();
  else go(fallback, { replace: true });
}

export const useRoute = (): string =>
  useSyncExternalStore(
    (cb) => (listeners.add(cb), () => void listeners.delete(cb)),
    () => location.hash.slice(1) || 'heute',
  );
