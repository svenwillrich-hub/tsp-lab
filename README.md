# TSP Lab

[![CI](https://github.com/svenwillrich-hub/tsp-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/svenwillrich-hub/tsp-lab/actions/workflows/ci.yml)

Six algorithms race for the shortest round trip through the same cities, live in the browser. Built to show what separates a quick heuristic from a good one.

![Six panels with the same 100 cities, each with the tour of one algorithm](docs/screenshot.png)

## Results

Average distance to the proven optimum on [TSPLIB](http://comopt.ifi.uni-heidelberg.de/software/TSPLIB95/) instances, five runs with at most two seconds each:

| Algorithm | eil51 | berlin52 | st70 | kroA100 | ch150 | a280 |
|---|---:|---:|---:|---:|---:|---:|
| Nearest neighbour | 24.7 % | 22.0 % | 23.4 % | 28.3 % | 14.3 % | 22.4 % |
| Farthest insertion | 5.4 % | 10.4 % | 6.8 % | 7.0 % | 8.9 % | 13.6 % |
| 2-opt | 6.4 % | 7.8 % | 10.2 % | 5.9 % | 6.3 % | 7.6 % |
| 2-opt + Or-opt | 3.0 % | 4.7 % | 5.0 % | 1.6 % | 2.2 % | 3.7 % |
| Simulated annealing | 0.1 % | 0.0 % | 0.5 % | 0.3 % | 1.5 % | 2.9 % |
| Iterated local search | 0.0 % | 0.0 % | 0.1 % | 0.0 % | 0.2 % | 0.4 % |

Three things worth noticing:

- **Greedy is expensive.** Nearest neighbour ends up 14 to 28 % too long, because the last cities are far apart.
- **A second neighbourhood pays off.** Moving short chains (Or-opt) roughly halves what 2-opt leaves behind.
- **Kicks beat patience.** Iterated local search disturbs a good tour slightly and repairs it. Within two seconds it is at most 0.4 % above the optimum on every instance.

## Run it

Requires Node.js 22 or newer.

```bash
npm install
npm run dev         # open the lab
npm test
npm run benchmark   # reproduce the table, optional: -- <seconds> <runs>
```

## How it is built

- Every algorithm is a **generator** that hands out its current tour. The page draws it, the benchmark only measures it. There is one implementation for both.
- All randomness comes from a **seeded generator**, so each run can be repeated.
- An **exact solver** (Held-Karp dynamic programming) proves the optimum of small instances and serves as the reference in the tests.
- TypeScript without a UI framework and without runtime dependencies.

| Path | Content |
|---|---|
| `src/algorithms/` | Construction, local search, metaheuristics, exact solver |
| `src/problem.ts` | Distances and TSPLIB parser |
| `src/main.ts` | The race in the browser |

## Limits

Symmetric Euclidean instances with a few hundred cities. For serious sizes use Concorde or LKH. For several vehicles, time windows and batteries see [urban-evrp](https://github.com/svenwillrich-hub/urban-evrp).

## Author

Dr. Sven-Erik Willrich, [svenwillrich.de](https://svenwillrich.de/en/). MIT license.
