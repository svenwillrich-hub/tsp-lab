import a280 from "../instances/a280.tsp?raw";
import berlin52 from "../instances/berlin52.tsp?raw";
import ch150 from "../instances/ch150.tsp?raw";
import eil51 from "../instances/eil51.tsp?raw";
import kroA100 from "../instances/kroA100.tsp?raw";
import st70 from "../instances/st70.tsp?raw";
import { parseTsplib, type Problem } from "./problem";

/** TSPLIB instances with their proven optimal tour lengths. */
export const instances: Problem[] = [
  parseTsplib(eil51, 426),
  parseTsplib(berlin52, 7542),
  parseTsplib(st70, 675),
  parseTsplib(kroA100, 21282),
  parseTsplib(ch150, 6528),
  parseTsplib(a280, 2579),
];
