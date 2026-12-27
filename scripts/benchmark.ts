/** Compares all algorithms on TSPLIB: npm run benchmark [-- seconds seeds] */
import { algorithms } from "../src/algorithms";
import { instances } from "../src/instances";
import { gap, tourLength } from "../src/problem";
import { createRandom } from "../src/random";

const seconds = Number(process.argv[2] ?? 2);
const seeds = Number(process.argv[3] ?? 5);

console.log(`Average distance to the optimum over ${seeds} runs, at most ${seconds} s each\n`);
console.log(`| Algorithm | ${instances.map((p) => `${p.name}`).join(" | ")} |`);
console.log(`|---|${instances.map(() => "---:").join("|")}|`);
for (const algorithm of algorithms) {
  const cells = instances.map((p) => {
    let sum = 0;
    for (let seed = 1; seed <= seeds; seed++) {
      const run = algorithm.run(p, createRandom(seed));
      const deadline = performance.now() + seconds * 1000;
      let best = Infinity;
      let step = run.next();
      while (true) {
        // Construction heuristics hand out partial tours, those do not count.
        if (step.value.length === p.n) best = Math.min(best, tourLength(p, step.value));
        if (step.done || performance.now() > deadline) break;
        step = run.next();
      }
      sum += gap(p, best)!;
    }
    return `${(sum / seeds).toFixed(1)} %`;
  });
  console.log(`| ${algorithm.name} | ${cells.join(" | ")} |`);
}
