// Usage: npm run new -- <day> [--year YYYY]
// Creates src/days/<year>/dayNN/ with a solver stub and empty sample.txt.
// If AOC_SESSION is set (your adventofcode.com session cookie), also downloads input.txt.
// AOC_SESSION (and AOC_YEAR) can live in a gitignored .env file at the repo root.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs, resolveYear } from "../src/lib/args.ts";

try {
  process.loadEnvFile(new URL("../.env", import.meta.url));
} catch {
  // no .env file; fall back to the shell environment
}

const { positional, flags } = parseArgs(process.argv.slice(2));
const year = resolveYear(flags);
const n = Number(positional[0]);
if (!Number.isInteger(n) || n < 1 || n > 25) {
  console.error("Usage: npm run new -- <day 1-25> [--year YYYY]");
  process.exit(1);
}

const id = String(n).padStart(2, "0");
const rel = `src/days/${year}/day${id}/`;
const dir = new URL(`../${rel}`, import.meta.url);
await mkdir(dir, { recursive: true });

async function create(name: string, content: string) {
  const file = new URL(name, dir);
  if (existsSync(file)) return console.log(`  exists   ${name}`);
  await writeFile(file, content);
  console.log(`  created  ${name}`);
}

console.log(rel);
await create("index.ts", `import type { Day } from "../../../lib/types.ts";
import { lines } from "../../../lib/grid.ts";

type State = unknown;

export default {
  *part1(input) {
    const rows = lines(input);
    return rows.length;
  },
} satisfies Day<State>;
`);
await create("sample.txt", "");

const session = process.env.AOC_SESSION;
if (existsSync(new URL("input.txt", dir))) {
  console.log("  exists   input.txt");
} else if (!session) {
  await create("input.txt", "");
  console.log("Set AOC_SESSION in .env to auto-download your input.");
} else {
  const res = await fetch(`https://adventofcode.com/${year}/day/${n}/input`, {
    headers: {
      Cookie: `session=${session}`,
      "User-Agent": "aoc-2026 template new-day script",
    },
  });
  if (res.ok) {
    await create("input.txt", await res.text());
  } else {
    // Leave input.txt missing so re-running the command retries the download.
    console.error(`  input.txt download failed: ${res.status} ${res.statusText}`);
    if (res.status === 404) console.error("  (puzzle not unlocked yet, or that day doesn't exist)");
    if (res.status === 400 || res.status === 500) console.error("  (session cookie is probably expired)");
  }
}
