import type { Problem, Tour } from "../problem";

/**
 * An algorithm is a generator: every `yield` hands out the current tour. The browser draws it,
 * the benchmark ignores it, and neither needs its own version of the algorithm. The yielded
 * array may be reused, so copy it to keep it. The return value is the best tour found.
 */
export type Run = Generator<Tour, Tour, void>;

export interface Algorithm {
  id: string;
  name: string;
  idea: string;
  /** False for methods that keep improving until they are stopped. */
  terminates: boolean;
  run(problem: Problem, random: () => number): Run;
}
