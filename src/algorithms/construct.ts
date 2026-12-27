import type { Problem, Tour } from "../problem";
import type { Run } from "./types";

export function* nearestNeighbour(p: Problem, random: () => number): Run {
  const tour: Tour = [Math.floor(random() * p.n)];
  const open = new Set(Array.from({ length: p.n }, (_, i) => i));
  open.delete(tour[0]);
  while (open.size > 0) {
    const last = tour[tour.length - 1];
    let next = -1;
    for (const c of open) if (next < 0 || p.dist[last * p.n + c] < p.dist[last * p.n + next]) next = c;
    tour.push(next);
    open.delete(next);
    yield tour;
  }
  return tour;
}

/** Always add the city that is farthest from the tour, at its cheapest position. */
export function* farthestInsertion(p: Problem, random: () => number): Run {
  const { n, dist } = p;
  const tour: Tour = [Math.floor(random() * n)];
  const toTour = Float64Array.from({ length: n }, (_, c) => dist[tour[0] * n + c]);
  const open = new Set(Array.from({ length: n }, (_, i) => i));
  open.delete(tour[0]);
  while (open.size > 0) {
    let city = -1;
    for (const c of open) if (city < 0 || toTour[c] > toTour[city]) city = c;
    let bestCost = Infinity;
    let bestAt = 0;
    for (let i = 0; i < tour.length; i++) {
      const a = tour[i];
      const b = tour[(i + 1) % tour.length];
      const cost = dist[a * n + city] + dist[city * n + b] - dist[a * n + b];
      if (cost < bestCost) [bestCost, bestAt] = [cost, i + 1];
    }
    tour.splice(bestAt, 0, city);
    open.delete(city);
    for (const c of open) toTour[c] = Math.min(toTour[c], dist[city * n + c]);
    yield tour;
  }
  return tour;
}
