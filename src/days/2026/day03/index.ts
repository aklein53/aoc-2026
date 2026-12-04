import type { Day } from "../../../lib/types.ts";
import {lines, parseGrid} from "../../../lib/grid.ts";
import type p5 from "p5";

type State = { grid: string[][], points: [number, number][], isMatch: boolean };

const isOnGrid = (grid: string[][], points: [number, number][]) =>
  points.every(([r, c]) => grid[r][c] == "#");

export default {
  *part1(input) {
    const rows = lines(input);
    const grid = rows.map(x => x.split(""));
    let rowCount = rows.length;
    let colCount = grid[0].length;
    let maxSize = Math.min(rowCount, colCount);
    
    let squareCount = 0;
    for (let gridSize = 1; gridSize <= maxSize; gridSize++ )
    {
      for (let row = 0; row < rowCount-gridSize; row++)
      {
        for (let col = 0; col < colCount-gridSize; col++)
        {
          yield {grid, points: [[row,col],[row,col+gridSize],[row+gridSize,col],[row+gridSize,col+gridSize]]};
          if (grid[row][col] == "#"
            && grid[row][col+gridSize] == "#"
            && grid[row+gridSize][col] == "#"
            && grid[row+gridSize][col+gridSize] == "#")
          {
            squareCount++;
          }
        }
      }
    }
    
    return squareCount;
  },
  *part2(input) {
    const grid = parseGrid(input);
    
    let rowCount = grid.length;
    let colCount = grid[0].length;
    let maxSize = Math.min(rowCount, colCount);

    let squareCount = 0;
    for (let gridSize = 1; gridSize <= maxSize; gridSize++) {
      for (let rotation = 0; rotation < gridSize; rotation++) {
        for (let row = 0; row < rowCount - gridSize; row++) {
          for (let col = 0; col < colCount - gridSize; col++) {
            yield {grid, points: [
                [row,col+rotation],
                [row+rotation,col+gridSize],
                [row+gridSize-rotation,col],
                [row+gridSize,col+gridSize-rotation]
              ]};
            if (grid[row][col + rotation] == "#"
                && grid[row + rotation][col + gridSize] == "#"
                && grid[row + gridSize - rotation][col] == "#"
                && grid[row + gridSize][col + gridSize - rotation] == "#") {
              squareCount++;
            }
          }
        }
      }
    }

    return squareCount;
  },
  visual: {
    size(input) {
      return { width: 1200, height: 1200 };
    },
    setup(p) {
      p.noStroke();
    },
    
    holdMs({ grid, points }: State) {
      return isOnGrid(grid, points) ? 1000 : 60;
    },
    draw(p: p5, { grid, points }: State) {
      const key = (r: number, c: number) => `${r},${c}`;
      const match = isOnGrid(grid, points);
      let pointsLut: Set<string> = new Set(points.map(x => key(x[0],x[1])));
      
      p.background(15, 15, 35);
      p.textSize(8);
      for (let row = 0; row < grid.length; row++)
      {
        for (let col = 0; col < grid[row].length; col++)
        {
          let isInLut = pointsLut.has(key(row, col));
          
          if (isInLut) {
            p.fill('green');
            if (match)
            {
              p.fill('gold');
            }
          }
          else
          {
            p.fill(255, 255, 255);
          }
          let charToPrint = grid[row][col] == "#" ? "#" : isInLut ? "0" : ".";
                  
          p.text(charToPrint, 8*col, 8*row+8);
        }
      }
    },
  },
} satisfies Day<State>;
