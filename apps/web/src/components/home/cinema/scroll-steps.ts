/** Which step a held scene shows at a given scroll progress (0 to 1). */
export function stepAt(progress: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}

/** Scroll offset at the middle of a step, so a keyboard or pointer choice lands on a resting frame. */
export function offsetForStep(index: number, count: number, start: number, end: number): number {
  return start + (end - start) * ((index + 0.5) / count);
}
