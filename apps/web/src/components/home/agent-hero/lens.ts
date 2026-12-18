const threshold = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Ordered dither breaks up the edge without flicker or a visible cursor ring. */
export function lensAlpha(dx: number, dy: number, x: number, y: number, radius: number): number {
  if (radius <= 0) return 0;
  const distance = Math.hypot(dx, dy) / radius;
  if (distance < 0.63) return 255;
  if (distance >= 1) return 0;
  const i = (Math.floor(x / 2) & 3) + 4 * (Math.floor(y / 2) & 3);
  return (1 - distance) / 0.37 > (threshold[i] + 0.5) / 16 ? 255 : 0;
}
