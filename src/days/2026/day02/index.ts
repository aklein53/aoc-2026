import type { Day } from "../../../lib/types.ts";
import { lines } from "../../../lib/grid.ts";

type State = unknown;

export default {
  *part1(input) {
    const rows = lines(input);
    var instructions = rows[0].split('');
    const colorMap = "roygbv".split("");

    const positionMap: Map<string, number> = new Map([
      ["r", 0],
      ["o", 1],
      ["y", 2],
      ["g", 3],
      ["b", 4],
      ["v", 5]
    ]);

    let position = 0;
    for (var nextColor of instructions)
    {
      let relativePosition = position % 6;
      let nextColorRelativePosition = positionMap.get(nextColor) ?? 0;
      let distance = ((nextColorRelativePosition - relativePosition) + 6) % 6;
      position += (distance == 0 ? 6 : distance);
    }

    return position;
  },
  *part2(input) {
    const rows = lines(input);
    let instructions = rows[0].split('');
    let counts: Map<string, number> = new Map();
    for (let nextColor of instructions)
    {
      let currCount = counts.get(nextColor);
      counts.set(nextColor, currCount ? currCount + 1 : 1 );
    }

    let remainingInstructions = instructions.length;
    let position = 0;
    position += (counts.get("r") ?? 0) * 6;
    remainingInstructions -= counts.get("r") ?? 0;
    for (let color of ["v", "b", "g", "y", "o"])
    {
      let colorCount = counts.get(color) ?? 0;
      position += (colorCount * 6) - 1;
      remainingInstructions -= colorCount;
      if (remainingInstructions == 0) break;
    }

    if ((counts.get("r") ?? 0) == 0 && position != 0) position--;
    return position;
  },
} satisfies Day<State>;
