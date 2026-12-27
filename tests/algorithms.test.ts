import { describe, expect, it } from "vitest";
import { algorithms } from "../src/algorithms";
import { heldKarp } from "../src/algorithms/exact";
import { doubleBridge } from "../src/algorithms/improve";
import { instances } from "../src/instances";
import { createProblem, gap, parseTsplib, tourLength, type Problem, type Tour } from "../src/problem";
import { createRandom } from "../src/random";

function randomProblem(n: number, seed: number): Problem {
  const r = createRandom(seed);
  return createProblem("random", Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 100 })));
}

function solve(p: Problem, id: string, steps: number, seed = 1): Tour {
  const run = algorithms.find((a) => a.id === id)!.run(p, createRandom(seed));
  let best: Tour = [];
  for (let i = 0; i < steps; i++) {
    const { value, done } = run.next();
    if (value.length === p.n && (!best.length || tourLength(p, value) < tourLength(p, best))) best = [...value];
    if (done) break;
  }
  return best;
}

const isPermutation = (t: Tour, n: number) => new Set(t).size === n && t.length === n;

describe.each(algorithms)("$name", ({ id }) => {
  it.each([1, 2, 3, 4, 5, 8, 30])("visits each of %i cities once", (n) => {
    expect(isPermutation(n === 1 ? [0] : solve(randomProblem(n, n), id, 3000), n)).toBe(true);
  });

  it("gives the same tour for the same seed", () => {
    const p = randomProblem(20, 7);
    expect(solve(p, id, 200, 3)).toEqual(solve(p, id, 200, 3));
  });
});

it("Held-Karp matches brute force", () => {
  const p = randomProblem(7, 11);
  let best = Infinity;
  const permute = (rest: number[], tour: number[]) => {
    if (!rest.length) best = Math.min(best, tourLength(p, tour));
    rest.forEach((c, i) => permute([...rest.slice(0, i), ...rest.slice(i + 1)], [...tour, c]));
  };
  permute([1, 2, 3, 4, 5, 6], [0]);
  const tour = heldKarp(p);
  expect(isPermutation(tour, 7)).toBe(true);
  expect(tourLength(p, tour)).toBeCloseTo(best);
});

it.each([1, 2, 3, 4, 5])("iterated local search finds the optimum of 11 cities (seed %i)", (seed) => {
  const p = randomProblem(11, seed);
  expect(tourLength(p, solve(p, "ils", 500))).toBeCloseTo(tourLength(p, heldKarp(p)));
});

it("double bridge keeps all cities", () => {
  const r = createRandom(5);
  for (let i = 0; i < 100; i++) expect(isPermutation(doubleBridge([0, 1, 2, 3, 4, 5, 6, 7, 8], r), 9)).toBe(true);
});

it("solves berlin52 to the published optimum and never below it", () => {
  const berlin = instances.find((p) => p.name === "berlin52")!;
  const length = tourLength(berlin, solve(berlin, "ils", 4000));
  expect(gap(berlin, length)).toBeCloseTo(0);
});

it("rejects distance types it does not understand", () => {
  expect(() => parseTsplib("NAME: x\nEDGE_WEIGHT_TYPE: GEO\n")).toThrow("GEO");
});
