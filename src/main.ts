import { algorithms, type Run } from "./algorithms";
import { instances } from "./instances";
import { createProblem, gap, tourLength, type Point, type Problem, type Tour } from "./problem";
import { createRandom } from "./random";

const OWN = "own";
const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const select = element<HTMLSelectElement>("instance");
const speed = element<HTMLInputElement>("speed");
const toggle = element<HTMLButtonElement>("toggle");
const race = element("race");
const hint = element("hint");

interface Lane {
  panel: HTMLElement;
  canvas: HTMLCanvasElement;
  run?: Run;
  tour: Tour;
  best: Tour;
  bestLength: number;
}

let problem: Problem = instances[1];
let ownPoints: Point[] = [];
let running = true;
let seed = 1;

const lanes: Lane[] = algorithms.map((algorithm) => {
  const panel = document.createElement("article");
  panel.className = "panel";
  panel.innerHTML = `<h2>${algorithm.name}<span class="gap"></span></h2><p>${algorithm.idea}</p><canvas></canvas><span class="length"></span>`;
  race.append(panel);
  const canvas = panel.querySelector("canvas")!;
  canvas.addEventListener("click", (event) => addCity(canvas, event));
  return { panel, canvas, tour: [], best: [], bestLength: Infinity };
});

select.append(
  ...instances.map((p) => new Option(`${p.name} (${p.n} cities, optimum ${p.optimum})`, p.name)),
  new Option("Place your own", OWN),
);
select.value = problem.name;

function start(): void {
  const own = select.value === OWN;
  problem = own ? createProblem("Your cities", ownPoints) : instances.find((p) => p.name === select.value)!;
  race.classList.toggle("own", own);
  hint.textContent = own ? "Click into any map to add a city." : "";
  lanes.forEach((lane, i) => {
    lane.run = problem.n >= 3 ? algorithms[i].run(problem, createRandom(seed)) : undefined;
    lane.tour = [];
    lane.best = [];
    lane.bestLength = Infinity;
  });
}

function addCity(canvas: HTMLCanvasElement, event: MouseEvent): void {
  if (select.value !== OWN) return;
  const box = canvas.getBoundingClientRect();
  ownPoints = [
    ...ownPoints,
    { x: ((event.clientX - box.left) / box.width) * 400, y: (1 - (event.clientY - box.top) / box.height) * 300 },
  ];
  start();
}

/** Steps per frame, from one step every few frames up to as many as fit into 6 ms. */
function advance(lane: Lane, frame: number): void {
  const level = Number(speed.value);
  if (level < 3 && frame % (4 - level) !== 0) return;
  const steps = 2 ** Math.max(0, level - 3);
  const deadline = performance.now() + 6;
  for (let s = 0; s < steps && lane.run && performance.now() < deadline; s++) {
    const { value, done } = lane.run.next();
    lane.tour = value;
    if (value.length === problem.n) {
      const length = tourLength(problem, value);
      if (length < lane.bestLength - 1e-9) [lane.best, lane.bestLength] = [[...value], length];
    }
    if (done) lane.run = undefined;
  }
}

function draw(lane: Lane, leads: boolean): void {
  const { canvas } = lane;
  const ratio = window.devicePixelRatio || 1;
  const [w, h] = [canvas.clientWidth, canvas.clientHeight];
  if (canvas.width !== Math.round(w * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const context = canvas.getContext("2d")!;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, w, h);

  const own = select.value === OWN;
  const xs = own ? [0, 400] : problem.points.map((p) => p.x);
  const ys = own ? [0, 300] : problem.points.map((p) => p.y);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const [spanX, spanY] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  const pad = own ? 0 : 10;
  const scale = Math.min((w - 2 * pad) / spanX, (h - 2 * pad) / spanY);
  const [dx, dy] = [(w - spanX * scale) / 2, (h - spanY * scale) / 2];
  const place = (c: number): [number, number] => [
    dx + (problem.points[c].x - x0) * scale,
    h - dy - (problem.points[c].y - y0) * scale,
  ];

  const style = getComputedStyle(document.documentElement);
  // Unfinished tours are drawn as they grow, afterwards the best tour stays visible.
  const tour = lane.best.length ? lane.best : lane.tour;
  if (tour.length > 1) {
    context.beginPath();
    tour.forEach((c, i) => (i ? context.lineTo(...place(c)) : context.moveTo(...place(c))));
    if (tour.length === problem.n) context.closePath();
    context.strokeStyle = style.getPropertyValue(leads ? "--lead" : "--route");
    context.lineWidth = 1.8;
    context.lineJoin = "round";
    context.stroke();
  }
  context.fillStyle = style.getPropertyValue("--ink");
  for (let c = 0; c < problem.n; c++) {
    context.beginPath();
    context.arc(...place(c), problem.n > 150 ? 1.6 : 2.6, 0, 7);
    context.fill();
  }

  const distance = gap(problem, lane.bestLength);
  const finite = Number.isFinite(lane.bestLength);
  lane.panel.querySelector(".length")!.textContent = finite ? `Length ${Math.round(lane.bestLength)}` : "Length –";
  lane.panel.querySelector(".gap")!.textContent =
    !finite || distance === undefined ? "" : distance < 0.005 ? "optimal" : `+${distance.toFixed(1)} %`;
  lane.panel.classList.toggle("lead", leads);
}

let frame = 0;
function loop(): void {
  frame++;
  if (running) lanes.forEach((lane) => advance(lane, frame));
  const best = Math.min(...lanes.map((lane) => lane.bestLength));
  lanes.forEach((lane) => draw(lane, Number.isFinite(best) && lane.bestLength <= best + 1e-9));
  requestAnimationFrame(loop);
}

select.addEventListener("change", start);
element("restart").addEventListener("click", () => {
  seed++;
  if (select.value === OWN) ownPoints = [];
  start();
});
toggle.addEventListener("click", () => {
  running = !running;
  toggle.textContent = running ? "Pause" : "Continue";
});

start();
loop();
