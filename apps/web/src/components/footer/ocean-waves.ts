export const OCEAN_DEFAULT_WIDTH = 1400;
export const OCEAN_HEIGHT = 400;
const STEPS = 84;

export const oceanBands = [
  { level: 54, amplitude: 34, speed: .23, phase: .4, fill: "#153eb8", dot: "#a4bcf1", radius: 1.17, pitch: 5.65 },
  { level: 125, amplitude: 25, speed: -.31, phase: 1.72, fill: "#2051c8", dot: "#ecf1ff", radius: 1.72, pitch: 5.25 },
  { level: 207, amplitude: 26, speed: .39, phase: 3.86, fill: "#4e70cf", dot: "#f7f8f3", radius: 1.9, pitch: 5.4 },
  { level: 286, amplitude: 25, speed: -.42, phase: 4.68, fill: "#a7bbe4", dot: "#fcfbef", radius: 1.75, pitch: 5.6 },
  { level: 365, amplitude: 25, speed: .46, phase: 6.12, fill: "#f0f4f3", dot: "#7193d4", radius: .64, pitch: 5.5 },
] as const;

export function waveHeight(layer: number, x: number, time: number, width = OCEAN_DEFAULT_WIDTH) {
  const { level, amplitude, speed, phase } = oceanBands[layer];
  const u = (x / width) * Math.PI * 2;
  const t = time * speed;
  // Long swell carries two short cross-waves; crests never travel in lockstep.
  const swell = .6 * Math.sin(u * 2.16 - t + phase)
      + .28 * Math.cos(u * 4.7 + t * 1.13 - phase)
      + .12 * Math.sin(u * 9.15 - t * 1.57 + phase * 2.1);
  return level + amplitude * swell;
}

export function oceanPath(layer: number, time: number, width = OCEAN_DEFAULT_WIDTH) {
  const positions = Array.from({ length: STEPS + 1 }, (_, i) =>
    waveHeight(layer, (i * width) / STEPS, time, width),
  );
  let path = `M0 ${positions[0].toFixed(1)}`;
  for (let i = 1; i <= STEPS; i++) {
    const mid = ((i - .5) * width) / STEPS;
    const x = (i * width) / STEPS;
    const end = (positions[i] + (positions[i + 1] ?? positions[i])) / 2;
    path += `Q${mid.toFixed(1)} ${positions[i - 1].toFixed(1)} ${x.toFixed(1)} ${end.toFixed(1)}`;
  }
  return `${path}L${width} ${OCEAN_HEIGHT}L0 ${OCEAN_HEIGHT}Z`;
}
