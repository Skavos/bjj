import Dexie, { type Table as DexieTable } from 'dexie';
import { useSyncExternalStore } from 'react';
import { DB_NAME } from '../config';
import { TABLES, type Data, type Settings, type Table } from '../core/types';

class AppDB extends Dexie {
  constructor(name: string) {
    // „Saved“ means: on the storage, not just on its way there.
    super(name, { chromeTransactionDurability: 'strict' });
    // Schema changes: add a new version(), never edit an old one, never drop data. Klarheit's backup takes new tables along by itself.
    this.version(1).stores({ trainings: 'id, day', focuses: 'id', answers: 'id, spot', settings: 'id' });
  }
}

const STORES: string[] = [...TABLES];

type Row<T extends Table> = Data[T][number];
/** One change. Every action is a list of these, and `apply` returns the list that takes it back. */
export type Op = { [T in Table]: { t: T; put: Row<T> } | { t: T; del: string } }[Table];

export interface State extends Data {
  ready: boolean;
  /** The browser does not let the app save (private window). */
  unsaved: boolean;
}

const empty = (): Data => ({ trainings: [], focuses: [], answers: [], settings: [] });

/** Everything in memory (a few hundred small rows a year), every change first on the storage, then on the screen. */
export class Store {
  private db: AppDB;
  private state: State = { ...empty(), ready: false, unsaved: false };
  private subs = new Set<() => void>();
  private queue: Promise<unknown> = Promise.resolve();

  constructor(name = DB_NAME) {
    this.db = new AppDB(name);
  }

  get = (): State => this.state;
  subscribe = (cb: () => void): (() => void) => {
    this.subs.add(cb);
    return () => void this.subs.delete(cb);
  };
  private set(s: Partial<State>) {
    this.state = { ...this.state, ...s };
    this.subs.forEach((f) => f());
  }

  /** One after the other, so that a quick double tap never works on old data. */
  private next<T>(job: () => Promise<T>): Promise<T> {
    const run = this.queue.then(job, job);
    this.queue = run.catch(() => undefined);
    return run;
  }

  /** Typed by hand: Dexie's own type for the transaction scope is too deep for the compiler. */
  private inOne<T>(mode: 'r' | 'rw', job: () => Promise<T>): Promise<T> {
    const db = this.db as unknown as { transaction(m: string, stores: string[], job: () => Promise<T>): Promise<T> };
    return db.transaction(mode, STORES, job);
  }

  private table = (t: Table) => this.db.table(t) as DexieTable<{ id: string }, string>;

  load = (): Promise<void> =>
    this.next(async () => {
      try {
        const rows = await this.inOne('r', () => Promise.all(TABLES.map((t) => this.table(t).toArray())));
        this.set({ ...(Object.fromEntries(TABLES.map((t, i) => [t, rows[i]])) as unknown as Data), ready: true, unsaved: false });
      } catch (e) {
        console.warn(e);
        // Never replace what is on the screen with nothing.
        this.set({ ready: true, unsaved: true });
      }
    });

  apply = (ops: readonly Op[]): Promise<Op[]> =>
    this.next(async () => {
      const next: Data = { trainings: this.state.trainings, focuses: this.state.focuses, answers: this.state.answers, settings: this.state.settings };
      const back: Op[] = [];
      for (const op of ops) {
        const rows = next[op.t] as { id: string }[];
        const id = 'put' in op ? op.put.id : op.del;
        const old = rows.find((r) => r.id === id);
        back.unshift((old ? { t: op.t, put: old } : { t: op.t, del: id }) as Op);
        const rest = rows.filter((r) => r.id !== id);
        (next as unknown as Record<Table, { id: string }[]>)[op.t] = 'put' in op ? [...rest, op.put] : rest;
      }
      if (!this.state.unsaved) {
        await this.inOne('rw', async () => {
          for (const op of ops) await ('put' in op ? this.table(op.t).put(op.put) : this.table(op.t).delete(op.del));
        });
      }
      this.set(next);
      return back;
    });

  /** Loading a backup: all or nothing. Returns what was there, to take it back. */
  replace = (data: Data): Promise<Data> =>
    this.next(async () => {
      const { trainings, focuses, answers, settings } = this.state;
      if (!this.state.unsaved) {
        await this.inOne('rw', async () => {
          for (const t of TABLES) {
            await this.table(t).clear();
            await this.table(t).bulkPut(data[t]);
          }
        });
      }
      this.set({ ...data });
      return { trainings, focuses, answers, settings };
    });
}

export const store = new Store();
export const useData = (): State => useSyncExternalStore(store.subscribe, store.get);
export const settingsOf = (d: Data): Settings => d.settings[0] ?? { id: 'main' };
