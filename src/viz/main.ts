// Browser visualizer. Run `npm run viz`, then pick a day.
// URL params are kept in sync: ?year=2026&day=00&part=1&sample
// Keys: space = play/pause, → = single step.
import p5 from "p5";
import { isGenerator, type Day } from "../lib/types.ts";

/** Minimum time between generator advances while playing. */
const STEP_INTERVAL_MS = 0;

const days = import.meta.glob<Day>("../days/*/*/index.ts", { import: "default" });
const inputs = import.meta.glob<string>("../days/*/*/*.txt", { query: "?raw", import: "default" });

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const yearSel = $<HTMLSelectElement>("year");
const daySel = $<HTMLSelectElement>("day");
const partSel = $<HTMLSelectElement>("part");
const sampleBox = $<HTMLInputElement>("sample");
const playBtn = $<HTMLButtonElement>("play");
const stepBtn = $<HTMLButtonElement>("step");
const speedInput = $<HTMLInputElement>("speed");
const status = $("status");
const answerEl = $("answer");

// "2024" -> ["01", "02", ...]
const daysByYear = new Map<string, string[]>();
for (const path of Object.keys(days).sort()) {
  const [, year, id] = path.match(/days\/(\d+)\/day(\d+)/)!;
  daysByYear.set(year, [...(daysByYear.get(year) ?? []), id]);
}
const years = [...daysByYear.keys()].sort().reverse();
for (const y of years) yearSel.add(new Option(y, y));

function fillDays(preferred?: string | null) {
  const ids = daysByYear.get(yearSel.value) ?? [];
  daySel.replaceChildren(...ids.map((id) => new Option(`Day ${id}`, id)));
  daySel.value = preferred && ids.includes(preferred) ? preferred : ids.at(-1) ?? "";
}

const params = new URLSearchParams(location.search);
yearSel.value = params.get("year") ?? years[0] ?? "";
fillDays(params.get("day"));
partSel.value = params.get("part") ?? "1";
sampleBox.checked = params.has("sample");

let sketch: p5 | undefined;
let playing = true;
let stepOnce = false;

async function start() {
  sketch?.remove();
  answerEl.textContent = "";
  status.textContent = "";
  const year = yearSel.value;
  const id = daySel.value;
  const url = new URLSearchParams({ year, day: id, part: partSel.value });
  if (sampleBox.checked) url.set("sample", "");
  history.replaceState(null, "", `?${url}`.replace("sample=", "sample"));

  const day = await days[`../days/${year}/day${id}/index.ts`]();
  const file = sampleBox.checked ? "sample.txt" : "input.txt";
  const loadInput = inputs[`../days/${year}/day${id}/${file}`];
  if (!loadInput) return void (status.textContent = `Missing ${file} for ${year} day ${id}`);
  const input = await loadInput();

  const solver = partSel.value === "2" ? day.part2 : day.part1;
  if (!solver) return void (status.textContent = `No part ${partSel.value} yet`);
  const result = solver(input);

  if (!isGenerator(result) || !day.visual) {
    status.textContent = "No visualization for this day";
    answerEl.textContent = `Answer: ${isGenerator(result) ? drain(result) : result}`;
    return;
  }

  const vis = day.visual;
  speedInput.value = String(vis.stepsPerFrame ?? 1);
  let frames = 0;
  let state: unknown;
  // While playing, don't advance the generator before this time (p.millis()).
  let holdUntil = 0;

  sketch = new p5((p: p5) => {
    p.setup = () => {
      const { width, height } = vis.size?.(input) ?? { width: 800, height: 800 };
      p.createCanvas(width, height);
      p.frameRate(30);
      vis.setup?.(p, input);
    };

    // Must stay synchronous: p5 doesn't await draw(), so pauses are done by
    // skipping generator advances until holdUntil instead of sleeping.
    p.draw = () => {
      if ((playing && p.millis() >= holdUntil) || stepOnce || state === undefined) {
        const n = stepOnce ? 1 : Math.max(1, Number(speedInput.value) || 1);
        stepOnce = false;
        let hold = 0;
        for (let i = 0; i < n; i++) {
          const step = result.next();
          if (step.done) {
            answerEl.textContent = `Answer: ${step.value}`;
            status.textContent = `Done in ${frames} steps`;
            p.noLoop();
            break;
          }
          state = step.value;
          frames++;
          // Stop the batch on a state that wants a hold, so it actually gets shown.
          hold = vis.holdMs?.(state) ?? 0;
          if (hold > 0) break;
        }
        holdUntil = p.millis() + Math.max(STEP_INTERVAL_MS, hold);
        if (!answerEl.textContent) status.textContent = `Step ${frames}`;
      }
      if (state !== undefined) vis.draw(p, state);
    };
  }, $("sketch"));
}

function drain(gen: Generator) {
  let s = gen.next();
  while (!s.done) s = gen.next();
  return s.value;
}

function togglePlay() {
  playing = !playing;
  playBtn.textContent = playing ? "Pause" : "Play";
}

playBtn.onclick = togglePlay;
stepBtn.onclick = () => { stepOnce = true; };
yearSel.onchange = () => { fillDays(); start(); };
daySel.onchange = partSel.onchange = sampleBox.onchange = start;
window.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLInputElement && e.target.type === "number") return;
  if (e.code === "Space") { e.preventDefault(); togglePlay(); }
  if (e.code === "ArrowRight") stepOnce = true;
});

start();
