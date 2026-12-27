export interface Point {
  x: number;
  y: number;
}

export type Tour = number[];

export interface Problem {
  name: string;
  points: Point[];
  /** Length of the proven optimal tour, if it is known. */
  optimum?: number;
  dist: Float64Array;
  n: number;
}

export function createProblem(name: string, points: Point[], optimum?: number, round = false): Problem {
  const n = points.length;
  const dist = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
      // TSPLIB defines EUC_2D distances as rounded integers. Published optima rely on it.
      dist[i * n + j] = round ? Math.round(d) : d;
    }
  }
  return { name, points, optimum, dist, n };
}

export function tourLength(p: Problem, tour: Tour): number {
  let sum = 0;
  for (let i = 0; i < tour.length; i++) {
    sum += p.dist[tour[i] * p.n + tour[(i + 1) % tour.length]];
  }
  return sum;
}

/** Distance to the optimum in percent, or undefined if no optimum is known. */
export function gap(p: Problem, length: number): number | undefined {
  return p.optimum === undefined ? undefined : (length / p.optimum - 1) * 100;
}

export function parseTsplib(text: string, optimum?: number): Problem {
  const header = (key: string) => text.match(new RegExp(`^${key}\\s*:\\s*(.+)$`, "m"))?.[1].trim();
  const type = header("EDGE_WEIGHT_TYPE");
  if (type !== "EUC_2D") throw new Error(`Unsupported EDGE_WEIGHT_TYPE: ${type}`);
  const body = text.split("NODE_COORD_SECTION")[1] ?? "";
  const points = body
    .split("\n")
    .map((line) => line.trim().split(/\s+/).map(Number))
    .filter((v) => v.length === 3 && v.every(Number.isFinite))
    .map(([, x, y]) => ({ x, y }));
  if (points.length !== Number(header("DIMENSION"))) {
    throw new Error(`Expected ${header("DIMENSION")} cities, found ${points.length}`);
  }
  return createProblem(header("NAME") ?? "unnamed", points, optimum, true);
}
