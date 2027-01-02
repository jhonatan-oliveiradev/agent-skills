export type Ripple = Readonly<{ x: number; y: number; born: number }>;

/** Whole pixels only: a fractional offset would blur the one-pixel engraving. */
export function stepParallax(position: number, depth: number) {
  return Math.round(-position * depth) || 0;
}

/** A ring on the water as horizontal ink strokes [x, y, width], thinning out over its 1.9s life. */
export function inkRipple(ripple: Ripple, now: number): [number, number, number][] {
  const life = (now - ripple.born) / 1900;
  if (life < 0 || life >= 1) return [];
  const strokes: [number, number, number][] = [];
  for (const delay of [0, .16]) {
    const age = life - delay;
    if (age <= 0) continue;
    const radius = 10 + 92 * (1 - (1 - age) ** 2);
    const height = radius * .24;
    for (let row = -Math.floor(height); row <= height; row += 2) {
      const reach = radius * Math.sqrt(1 - (row / (height + 1)) ** 2);
      const width = Math.round((4 + 15 * Math.abs(row / height)) * (1 - life));
      if (width < 1) continue;
      strokes.push([Math.round(ripple.x - reach), Math.round(ripple.y + row), width], [Math.round(ripple.x + reach - width), Math.round(ripple.y + row), width]);
    }
  }
  return strokes;
}

type Stroke = [number, number, number];
export type WaterOccluder = Readonly<{ x: number; y: number; rows: readonly (readonly number[])[] }>;

function landInterval(layer: WaterOccluder, y: number): [number, number] | undefined {
  const row = layer.rows[Math.floor(y - layer.y)];
  if (!row || row.length !== 2) return undefined;
  return [layer.x + row[0], layer.x + row[1]];
}

export function isWaterPoint(x: number, y: number, width: number, height: number, layers: readonly WaterOccluder[]): boolean {
  return x >= 0 && x < width && y >= 0 && y < height && !layers.some(layer => {
    const interval = landInterval(layer, y);
    return interval && x >= interval[0] && x < interval[1];
  });
}

/** Preserve only strokes in actual water, subtracting the moving plate silhouettes. */
export function clipWaterStrokes(strokes: readonly Stroke[], width: number, height: number, layers: readonly WaterOccluder[]): Stroke[] {
  const output: Stroke[] = [];
  for (const [x, y, length] of strokes) {
    if (y < 0 || y >= height) continue;
    const start = Math.max(0, x);
    const end = Math.min(width, x + length);
    if (start >= end) continue;
    let segments: [number, number][] = [[start, end]];
    for (const layer of layers) {
      const interval = landInterval(layer, y);
      if (!interval) continue;
      segments = segments.flatMap(([a,b]) => {
        if (interval[0] >= b || interval[1] <= a) return [[a,b]];
        const remainder: [number, number][] = [];
        if (a < interval[0]) remainder.push([a, interval[0]]);
        if (b > interval[1]) remainder.push([interval[1], b]);
        return remainder;
      });
    }
    for (const [a,b] of segments) output.push([a,y,b-a]);
  }
  return output;
}
