# Advent of Code 2026

TypeScript solutions with optional p5.js visualizations.

## Setup

```sh
npm install
```

## Daily workflow

```sh
npm run new -- 1                 # scaffold src/days/2026/day01/ (downloads input if AOC_SESSION is set)
npm run solve -- 1 --sample      # part 1 against sample.txt
npm run solve -- 1               # part 1 against input.txt
npm run solve -- 1 2             # part 2
npm run viz                      # open the visualizer in the browser
```

To auto-download inputs, copy `.env.example` to `.env` and paste in the `session` cookie from adventofcode.com. `.env` is gitignored.

`input.txt` and `sample.txt` are gitignored, because Advent of Code asks people not to publish puzzle inputs.

## Past years

Days live in `src/days/<year>/dayNN/`. The year defaults to 2026; pass `--year` to use another one:

```sh
npm run new -- 1 --year 2024
npm run solve -- 1 2 --year 2024
```

To work on one year for a while, set `AOC_YEAR=2024` in `.env` instead. The visualizer has a year picker.

## Writing a day

Each `src/days/<year>/dayNN/index.ts` default-exports a `Day`:

```ts
export default {
  part1(input) { return 42; },          // plain function: just returns the answer
  *part2(input) {                        // generator: yields state, returns the answer
    for (...) yield state;
    return answer;
  },
  visual: {                              // optional, only used by `npm run viz`
    size: (input) => ({ width: 800, height: 600 }),
    draw: (p, state) => { /* p5 drawing */ },
    stepsPerFrame: 10,
  },
} satisfies Day<State>;
```

Generators run to completion in the terminal and step one frame at a time in the browser. `src/days/2026/day00` is a worked example (BFS flood fill).

Visualizer controls: **space** to play/pause, **→** to single-step, plus the steps/frame box. The day, part and sample settings are kept in the URL (`?year=2026&day=00&part=2&sample`).

Helpers for parsing grids and numbers are in `src/lib/grid.ts`.
