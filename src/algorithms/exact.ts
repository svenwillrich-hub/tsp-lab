import type { Problem, Tour } from "../problem";

/**
 * Held-Karp: dynamic programming over subsets, O(n² · 2ⁿ). Proves the optimum for small
 * problems and serves as the reference in the tests.
 */
export function heldKarp({ n, dist }: Problem): Tour {
  if (n > 16) throw new Error("Held-Karp is limited to 16 cities here");
  if (n < 3) return Array.from({ length: n }, (_, i) => i);
  const m = n - 1; // city n-1 is the fixed start
  const size = 1 << m;
  const cost = new Float64Array(size * m).fill(Infinity);
  const parent = new Int8Array(size * m).fill(-1);
  for (let c = 0; c < m; c++) cost[(1 << c) * m + c] = dist[m * n + c];
  for (let set = 1; set < size; set++) {
    for (let last = 0; last < m; last++) {
      const here = cost[set * m + last];
      if (here === Infinity) continue;
      for (let next = 0; next < m; next++) {
        if (set & (1 << next)) continue;
        const key = (set | (1 << next)) * m + next;
        const total = here + dist[last * n + next];
        if (total < cost[key]) {
          cost[key] = total;
          parent[key] = last;
        }
      }
    }
  }
  let set = size - 1;
  let last = 0;
  for (let c = 1; c < m; c++) {
    if (cost[set * m + c] + dist[c * n + m] < cost[set * m + last] + dist[last * n + m]) last = c;
  }
  const tour: Tour = [m];
  while (last >= 0) {
    tour.push(last);
    const previous = parent[set * m + last];
    set ^= 1 << last;
    last = previous;
  }
  return tour;
}
