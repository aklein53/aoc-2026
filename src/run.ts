// Usage: npm run solve -- <day> [part] [--sample] [--year YYYY]
//   npm run solve -- 0                  2026 day 0, part 1, input.txt
//   npm run solve -- 3 2 --sample
//   npm run solve -- 7 --year 2024
import { readFile } from "node:fs/promises";
import { parseArgs, resolveYear } from "./lib/args.ts";
import { solve, type Day } from "./lib/types.ts";

try {
  process.loadEnvFile(new URL("../.env", import.meta.url));
} catch {
  // no .env file
}

const { positional, flags } = parseArgs(process.argv.slice(2));
const sample = flags.sample === true;
const year = resolveYear(flags);
const [dayArg, partArg = "1"] = positional;

if (dayArg === undefined) {
  console.error("Usage: npm run solve -- <day> [part] [--sample] [--year YYYY]");
  process.exit(1);
}

const day = dayArg.padStart(2, "0");
const dir = new URL(`./days/${year}/day${day}/`, import.meta.url);
const mod: Day = (await import(new URL("index.ts", dir).href)).default;
const input = await readFile(new URL(sample ? "sample.txt" : "input.txt", dir), "utf8");

const solver = partArg === "2" ? mod.part2 : mod.part1;
if (!solver) {
  console.error(`${year} day ${day} has no part ${partArg} yet.`);
  process.exit(1);
}

const start = performance.now();
const answer = solve(solver(input));
const ms = (performance.now() - start).toFixed(1);
console.log(`${year} day ${day} part ${partArg}${sample ? " (sample)" : ""}: ${answer}  [${ms} ms]`);
