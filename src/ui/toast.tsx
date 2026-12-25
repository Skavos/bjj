import { useEffect, useSyncExternalStore } from 'react';
import { store, type Op } from '../db/store';

interface Toast {
  id: number;
  text: string;
  undo?: () => unknown;
}
let current: Toast | null = null;
let n = 0;
const subs = new Set<() => void>();
const set = (t: Toast | null) => {
  current = t;
  subs.forEach((s) => s());
};
export const toast = (text: string, undo?: () => unknown): void => set({ id: ++n, text, ...(undo ? { undo } : {}) });

/** Do it, say it, offer to take it back. False = not saved, and the page stays as it is. */
export async function act(ops: readonly Op[], text?: string): Promise<boolean> {
  try {
    const undo = await store.apply(ops);
    if (text) toast(text, () => act(undo));
    return true;
  } catch (e) {
    console.warn(e);
    toast('Nicht gespeichert. Ist der Speicher voll?');
    return false;
  }
}

/** A page to fill in must not be covered by news from the page before. */
export const hush = (): void => set(null);

export function ToastHost() {
  const t = useSyncExternalStore((cb) => (subs.add(cb), () => void subs.delete(cb)), () => current);
  useEffect(() => {
    if (!t) return;
    const id = window.setTimeout(() => set(null), t.undo ? 7000 : 4000);
    return () => window.clearTimeout(id);
  }, [t]);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(148px+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-lg justify-center px-4">
      {t && (
        <div key={t.id} className="toast-in flex min-h-12 max-w-full flex-wrap items-center gap-x-2 rounded-[3px] bg-ink py-1 pl-4 pr-2 text-[0.9375rem] text-bg">
          <span className="py-2 pr-2">{t.text}</span>
          {t.undo && (
            <button className="pointer-events-auto min-h-11 shrink-0 px-3 font-bold underline underline-offset-4" onClick={() => { set(null); void t.undo?.(); }}>
              Rückgängig
            </button>
          )}
        </div>
      )}
    </div>
  );
}
