export type Pt = [row: number, col: number];

export const DIRS4: Pt[] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export const DIRS8: Pt[] = [...DIRS4, [-1, -1], [-1, 1], [1, 1], [1, -1]];

export const key = (r: number, c: number) => `${r},${c}`;

export const parseGrid = (input: string) =>
  input.trimEnd().split("\n").map((line) => [...line]);

export const lines = (input: string) => input.trimEnd().split("\n");

export const ints = (s: string) => (s.match(/-?\d+/g) ?? []).map(Number);

export function find(grid: string[][], ch: string): Pt | undefined {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(ch);
    if (c !== -1) return [r, c];
  }
}
