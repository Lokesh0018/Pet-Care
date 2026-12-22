/**
 * The section divider's curve in its 1440×120 viewBox: start, then two cubic Béziers (control,
 * control, end), left to right. SectionWave draws it; the paw trail reads it to tell which colour a
 * print lands on.
 */
export const WAVE_CURVE = [
  [0, 80],
  [240, 130], [420, 20], [720, 60],
  [1020, 100], [1200, 30], [1440, 70],
] as const;

const p = (i: number) => WAVE_CURVE[i].join(',');
/** SVG path data for the curve, left to right */
export const WAVE_FORWARD = `M${p(0)} C${p(1)} ${p(2)} ${p(3)} C${p(4)} ${p(5)} ${p(6)}`;
/** The same curve right to left, continuing a path that is already at its right end */
export const WAVE_BACKWARD = `C${p(5)} ${p(4)} ${p(3)} C${p(2)} ${p(1)} ${p(0)}`;

let table: number[] | null = null;

/** Height of the curve (viewBox units, 0–120) at viewBox x (0–1440) */
export function waveY(vx: number) {
  if (!table) {
    const pts: [number, number][] = [];
    for (let s = 0; s < 2; s++) {
      const [a, b, c, d] = [WAVE_CURVE[s * 3], WAVE_CURVE[s * 3 + 1], WAVE_CURVE[s * 3 + 2], WAVE_CURVE[s * 3 + 3]];
      for (let j = 0; j <= 200; j++) {
        const t = j / 200;
        const u = 1 - t;
        const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
        pts.push([w[0] * a[0] + w[1] * b[0] + w[2] * c[0] + w[3] * d[0], w[0] * a[1] + w[1] * b[1] + w[2] * c[1] + w[3] * d[1]]);
      }
    }
    // x only ever grows along this curve, so a forward scan resamples it every 10 units
    table = [];
    let k = 1;
    for (let i = 0; i <= 144; i++) {
      const x = i * 10;
      while (k < pts.length - 1 && pts[k][0] < x) k++;
      const [x0, y0] = pts[k - 1];
      const [x1, y1] = pts[k];
      table.push(x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
    }
  }
  const f = Math.min(144, Math.max(0, vx / 10));
  const i = Math.min(143, Math.floor(f));
  return table[i] + (table[i + 1] - table[i]) * (f - i);
}
