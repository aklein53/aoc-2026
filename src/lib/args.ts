export const DEFAULT_YEAR = "2026";

/**
 * Splits CLI args into positionals and flags.
 * Supports `--flag`, `--key value` and `--key=value`.
 */
export function parseArgs(argv: string[]) {
  const positional: string[] = [];
  const flags: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      positional.push(arg);
      continue;
    }
    const [name, value] = arg.slice(2).split("=", 2);
    if (value !== undefined) flags[name] = value;
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") && name === "year") flags[name] = argv[++i];
    else flags[name] = true;
  }
  return { positional, flags };
}

/** Year from --year, then AOC_YEAR, then the default. Exits on anything that isn't an AoC year. */
export function resolveYear(flags: Record<string, string | true>): string {
  const raw = flags.year ?? process.env.AOC_YEAR ?? DEFAULT_YEAR;
  const year = Number(raw);
  if (!Number.isInteger(year) || year < 2015 || year > 2100) {
    console.error(`Invalid year: ${raw}`);
    process.exit(1);
  }
  return String(year);
}
