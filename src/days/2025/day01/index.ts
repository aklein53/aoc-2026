import type { Day } from "../../../lib/types.ts";
import {lines} from "../../../lib/grid.ts";
import type p5 from "p5";

type State = {position: number, timesAt0: number};

export default {
  *part1(input) {
    const rows = lines(input);
    let position = 50;
    let timesAt0 = 0;
    yield {position, timesAt0};
    
    for (let i = 0; i < rows.length; i++)
    {
      let change = Number(rows[i].slice(1));
      if (rows[i][0] == 'L')
        change *= -1;
      
      position = (position + change) % 100;
      if (position == 0) timesAt0++;
      yield {position, timesAt0}
    }
    return timesAt0;
  },
  *part2(input) {
    const rows = lines(input);
    let position = 50;
    let timesAt0 = 0;
    yield {position, timesAt0};

    for (let i = 0; i < rows.length; i++)
    {
      let change = Number(rows[i].slice(1));
      if (rows[i][0] == 'L') change *= -1;
      let fullRotations = Math.floor(Math.abs(change) / 100);

      timesAt0 += fullRotations;
      let partialChange = change % 100;

      if (partialChange == 0)
      {
        continue;
      }
      
      let newPosition = position + partialChange;
      
      if (newPosition < 0 || newPosition > 99)
      {
        timesAt0++;
        position = (newPosition+100) % 100;
      }
      else
      {
        position = newPosition;
      }
      
      yield {position, timesAt0}
    }
    return timesAt0;
  },
  visual: {
    size(input) {
      return { width: 800, height: 800 };
    },
    setup(p) {
      p.noStroke();
    },
    draw(p: p5, { position, timesAt0 }: State) {
      p.background(15, 15, 35);
      p.fill(255, 255, 102);
      p.text(position, 0, 50);
      p.text(timesAt0, 0, 100);
    },
  },
} satisfies Day<State>;
