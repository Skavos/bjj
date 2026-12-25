/**
 * The training just entered. Its seam is drawn once on each of the two cloths: right after saving on „Heute“,
 * and in its place the first time „Trainings“ is opened.
 */
const fresh: Record<'heute' | 'trainings', string | undefined> = { heute: undefined, trainings: undefined };
export const markSewn = (id: string): void => void (fresh.heute = fresh.trainings = id);
export const takeSewn = (where: 'heute' | 'trainings'): string | undefined => {
  const id = fresh[where];
  // Cleared a moment later: React may call an initialiser twice.
  window.setTimeout(() => (fresh[where] = undefined), 0);
  return id;
};
