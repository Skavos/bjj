import type { SpotId } from './spots';

/** Local calendar day, `YYYY-MM-DD`. */
export type Day = string;

/** Did the focus come up? `no` is no failure: often the round simply went elsewhere. */
export type Reached = 'no' | 'tried' | 'worked';

export interface Training {
  id: string;
  day: Day;
  createdAt: number;
  focusId?: string;
  reached?: Reached;
  /** Where it got stuck. */
  stuck: SpotId[];
  /** What was shown in class. */
  shown?: string;
  /** Idea or question to take along to the next training. */
  next?: string;
}

export interface Focus {
  id: string;
  spot: SpotId;
  startedAt: number;
  startDay: Day;
  endDay?: Day;
  /** Number of trainings when „Behalten“ was tapped: asked again a few trainings later. */
  keptAt?: number;
}

/** „Wenn …, dann …“, belongs to a position, not to a focus: it stays when the focus moves on. */
export interface Answer {
  id: string;
  spot: SpotId;
  when: string;
  then: string;
  createdAt: number;
}

export interface Draft extends Omit<Training, 'createdAt'> {
  /** Set while an existing training is being changed. */
  editing?: true;
}

export type BeltColor = 'white' | 'blue' | 'purple' | 'brown' | 'black';
export interface Belt {
  color: BeltColor;
  /** 0 to 4 */
  stripes: number;
  /** Got this color, for white: started training. */
  from?: Day;
  /** Got the last stripe. */
  since?: Day;
}

export interface Settings {
  id: 'main';
  lastBackupAt?: number;
  /** The reminder was dismissed: quiet until then. */
  backupQuietUntil?: number;
  /** Half-finished entry, survives Android closing the app. */
  draft?: Draft;
  belt?: Belt;
}

export interface Data {
  trainings: Training[];
  focuses: Focus[];
  answers: Answer[];
  settings: Settings[];
}
export type Table = keyof Data;
export const TABLES: readonly Table[] = ['trainings', 'focuses', 'answers', 'settings'];
