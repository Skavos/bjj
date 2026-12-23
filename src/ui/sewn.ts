/** Set when a training was just entered, so that „Trainings“ draws its seam exactly once. */
let fresh = false;
export const markSewn = (): void => void (fresh = true);
export const takeSewn = (): boolean => {
  const f = fresh;
  // Cleared a moment later: React may call an initialiser twice.
  window.setTimeout(() => (fresh = false), 0);
  return f;
};
