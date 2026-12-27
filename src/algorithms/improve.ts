import { tourLength, type Problem, type Tour } from "../problem";
import { nearestNeighbour } from "./construct";
import type { Run } from "./types";

const EPS = 1e-9;

export function reverse(tour: Tour, i: number, j: number): void {
  while (i < j) {
    [tour[i], tour[j]] = [tour[j], tour[i]];
    i++;
    j--;
  }
}

/** Length change if the section i..j is reversed. */
function reversalDelta({ dist, n }: Problem, t: Tour, i: number, j: number): number {
  const a = t[(i - 1 + n) % n];
  const d = t[(j + 1) % n];
  if (a === t[j]) return 0;
  return dist[a * n + t[j]] + dist[t[i] * n + d] - dist[a * n + t[i]] - dist[t[j] * n + d];
}

/** Uncross the tour until no reversal helps. Changes `tour` in place. */
export function* twoOptPass(p: Problem, tour: Tour): Run {
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < p.n - 1; i++) {
      for (let j = i + 1; j < p.n; j++) {
        if (reversalDelta(p, tour, i, j) < -EPS) {
          reverse(tour, i, j);
          improved = true;
          yield tour;
        }
      }
    }
  }
  return tour;
}

/** Move chains of up to three cities to a better place. Returns true if anything improved. */
export function* orOptPass(p: Problem, tour: Tour): Generator<Tour, boolean, void> {
  const { dist, n } = p;
  const at = (i: number) => tour[((i % n) + n) % n];
  let any = false;
  for (let len = 1; len <= Math.min(3, n - 3); len++) {
    for (let i = 0; i < n; i++) {
      const [before, first, last, after] = [at(i - 1), at(i), at(i + len - 1), at(i + len)];
      const saved = dist[before * n + first] + dist[last * n + after] - dist[before * n + after];
      let best = -EPS;
      let target = -1;
      let flip = false;
      for (let k = i + len; k < i + n - 1; k++) {
        const [a, b] = [at(k), at(k + 1)];
        const base = -dist[a * n + b] - saved;
        const straight = base + dist[a * n + first] + dist[last * n + b];
        const flipped = base + dist[a * n + last] + dist[first * n + b];
        if (straight < best) [best, target, flip] = [straight, k, false];
        if (flipped < best) [best, target, flip] = [flipped, k, true];
      }
      if (target < 0) continue;
      const chain = Array.from({ length: len }, (_, c) => at(i + c));
      const rest = Array.from({ length: n - len }, (_, c) => at(i + len + c));
      if (flip) chain.reverse();
      rest.splice(target - (i + len) + 1, 0, ...chain);
      for (let c = 0; c < n; c++) tour[c] = rest[c];
      any = true;
      yield tour;
    }
  }
  return any;
}

function* localSearch(p: Problem, tour: Tour): Run {
  do {
    yield* twoOptPass(p, tour);
  } while (yield* orOptPass(p, tour));
  return tour;
}

export function* twoOpt(p: Problem, random: () => number): Run {
  return yield* twoOptPass(p, [...(yield* nearestNeighbour(p, random))]);
}

export function* twoOptOrOpt(p: Problem, random: () => number): Run {
  return yield* localSearch(p, [...(yield* nearestNeighbour(p, random))]);
}

/** Cut the tour into four parts and swap the middle ones. 2-opt cannot undo this in one step. */
export function doubleBridge(tour: Tour, random: () => number): Tour {
  const [a, b, c] = Array.from({ length: 3 }, () => 1 + Math.floor(random() * (tour.length - 1))).sort(
    (x, y) => x - y,
  );
  return [...tour.slice(0, a), ...tour.slice(b, c), ...tour.slice(a, b), ...tour.slice(c)];
}

/** Local search, a kick, local search again. Keeps the better tour. Runs until stopped. */
export function* iteratedLocalSearch(p: Problem, random: () => number): Run {
  let best = [...(yield* twoOptOrOpt(p, random))];
  if (p.n < 8) return best;
  let bestLength = tourLength(p, best);
  while (true) {
    const candidate = doubleBridge(best, random);
    const search = localSearch(p, candidate);
    while (!search.next().done);
    const length = tourLength(p, candidate);
    if (length < bestLength - EPS) [best, bestLength] = [candidate, length];
    yield best;
  }
}

/** Accept worse tours with a probability that falls over time. Reheats when frozen. */
export function* simulatedAnnealing(p: Problem, random: () => number): Run {
  const { n } = p;
  const tour = [...(yield* nearestNeighbour(p, random))];
  if (n < 5) return tour;
  let best = [...tour];
  let length = tourLength(p, tour);
  let bestLength = length;
  const start = (length / n) * 0.6;
  let temperature = start;
  const movesPerStep = n * 40;
  while (true) {
    for (let m = 0; m < movesPerStep; m++) {
      let i = Math.floor(random() * n);
      let j = Math.floor(random() * n);
      if (i === j) continue;
      if (i > j) [i, j] = [j, i];
      const delta = reversalDelta(p, tour, i, j);
      if (delta < 0 || random() < Math.exp(-delta / temperature)) {
        reverse(tour, i, j);
        length += delta;
        if (length < bestLength - EPS) {
          best = [...tour];
          bestLength = length;
        }
      }
    }
    temperature *= 0.985;
    if (temperature < start * 1e-3) {
      temperature = start * 0.3;
      for (let c = 0; c < n; c++) tour[c] = best[c];
      length = bestLength;
    }
    yield tour;
  }
}
