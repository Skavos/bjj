import { spot } from './spots';
import type { Answer } from './types';

/** „Wenn, dann“ as cards for Recall (Erstellen, Einfügen). Learning them is Recall's job, not repeated here. */
export const recallCards = (answers: readonly Answer[]): string =>
  JSON.stringify(answers.map((a) => ({ front: `${spot(a.spot).name}: Was tust du, wenn ${a.when}?`, back: a.then, topic: spot(a.spot).name.split(',')[0] })), null, 1);
