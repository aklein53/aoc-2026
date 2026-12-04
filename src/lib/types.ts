import type p5 from "p5";

/**
 * A solver either returns the answer directly, or is a generator that
 * yields intermediate state (for visualizing) and returns the answer.
 */
export type Solver<S = any, R = unknown> = (input: string) => Generator<S, R, void> | R;

export interface Visual<S = any> {
  /** Canvas size in pixels. Defaults to 800x800. */
  size?(input: string): { width: number; height: number };
  /** Called once after the canvas is created. */
  setup?(p: p5, input: string): void;
  /** Called with the latest yielded state each frame. */
  draw(p: p5, state: S): void;
  /** How many generator steps to advance per frame. Defaults to 1. */
  stepsPerFrame?: number;
  /**
   * Milliseconds to hold on this state before advancing again while playing.
   * Use this instead of sleeping in draw(): p5 doesn't await draw().
   */
  holdMs?(state: S): number;
}

export interface Day<S = any> {
  part1: Solver<S>;
  part2?: Solver<S>;
  visual?: Visual<S>;
}

export function isGenerator(x: unknown): x is Generator {
  return (
    typeof x === "object" && x !== null &&
    typeof (x as Generator).next === "function" &&
    typeof (x as Generator)[Symbol.iterator] === "function"
  );
}

/** Run a solver to completion and return its answer. */
export function solve<R>(result: Generator<unknown, R, void> | R): R {
  if (!isGenerator(result)) return result as R;
  let step = result.next();
  while (!step.done) step = result.next();
  return step.value as R;
}
