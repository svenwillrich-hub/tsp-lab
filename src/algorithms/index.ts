import { farthestInsertion, nearestNeighbour } from "./construct";
import { iteratedLocalSearch, simulatedAnnealing, twoOpt, twoOptOrOpt } from "./improve";
import type { Algorithm } from "./types";

export type { Algorithm, Run } from "./types";

export const algorithms: Algorithm[] = [
  {
    id: "nn",
    name: "Nearest neighbour",
    idea: "Always go to the closest open city. Fast, but the last legs get long.",
    terminates: true,
    run: nearestNeighbour,
  },
  {
    id: "fi",
    name: "Farthest insertion",
    idea: "Sketch the outline first, then fill in the cities between.",
    terminates: true,
    run: farthestInsertion,
  },
  {
    id: "2opt",
    name: "2-opt",
    idea: "Remove crossings until there are none left.",
    terminates: true,
    run: twoOpt,
  },
  {
    id: "oropt",
    name: "2-opt + Or-opt",
    idea: "Also move short chains of cities to a better place.",
    terminates: true,
    run: twoOptOrOpt,
  },
  {
    id: "sa",
    name: "Simulated annealing",
    idea: "Accept detours early on, become strict as it cools down.",
    terminates: false,
    run: simulatedAnnealing,
  },
  {
    id: "ils",
    name: "Iterated local search",
    idea: "Improve, kick the tour, improve again, keep the better one.",
    terminates: false,
    run: iteratedLocalSearch,
  },
];
