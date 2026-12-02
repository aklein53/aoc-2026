import type { Day } from "../../../lib/types.ts";
import { lines } from "../../../lib/grid.ts";
import type p5 from "p5";

type State = {id: number, count: number};
export default {
  *part1(input) {
    const rows = lines(input);
    
    const counts = new Map<number, number>;
    
    for (let row of rows)
    {
      let rowAsNumber = Number(row);
      counts.set(rowAsNumber, (counts.get(rowAsNumber) ?? 0) + 1);
      console.log(row);
      yield {id: row, count: counts.get(rowAsNumber)};
    }
    
    let sortedArray = Array.from(counts).sort((a,b) => b[1] - a[1]);
    return sortedArray[0][0] * sortedArray[1][0] * sortedArray[2][0];
  },
  *part2(input) {
    const rows = lines(input);

    const counts = new Map<number, number>;

    for (let row of rows)
    {
      let rowAsNumber = Number(row);
      counts.set(rowAsNumber, (counts.get(rowAsNumber) ?? 0) + 1);
      console.log(row);
      yield {id: row, count: counts.get(rowAsNumber)};
    }

    let sortedArray = Array.from(counts).sort((a,b) => a[1] - b[1]);
    return sortedArray[0][0] * sortedArray[1][0] * sortedArray[2][0];
  },
  visual: {
    size(input) {
      return { width: 800, height: 800 };
    },
    setup(p) {
      p.noStroke();
    },
    draw(p: p5, { id, count }: State) {
      p.background(15, 15, 35);
      p.fill(255, 255, 102);
      p.text(id, 0, 50);
      p.text(count, 0, 100);
    },
  },
} satisfies Day<State>;
