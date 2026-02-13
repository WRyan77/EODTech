export type TileType = 'SAFE' | 'HAZARD' | 'START' | 'GOAL';

export type Direction = 0 | 1 | 2 | 3; // 0: Up, 1: Right, 2: Down, 3: Left

export type CommandType = 'MOVE_FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'DISARM' | 'REPEAT_3';

export interface Position {
  x: number;
  y: number;
}

export interface RobotState {
  pos: Position;
  dir: Direction;
  status: 'IDLE' | 'EXECUTING' | 'WIN' | 'FAIL' | 'CRASHED';
}

export interface GameLevel {
  id: number;
  name: string;
  description: string;
  grid: TileType[][];
  startPos: Position;
  startDir: Direction;
  goalPos: Position;
  maxOps: number;
  availableCommands: CommandType[];
}

export const GRID_WIDTH = 8;
export const GRID_HEIGHT = 6;

const EMPTY_GRID = (): TileType[][] => Array(6).fill(null).map(() => Array(8).fill('SAFE'));

function createLevel(id: number, name: string, desc: string, start: Position, goal: Position, dir: Direction, ops: number, commands: CommandType[], hazards: Position[] = []): GameLevel {
  const grid = EMPTY_GRID();
  
  const setTile = (p: Position, type: TileType) => {
    if (p.y >= 0 && p.y < GRID_HEIGHT && p.x >= 0 && p.x < GRID_WIDTH) {
      grid[p.y][p.x] = type;
    }
  };

  setTile(start, 'START');
  setTile(goal, 'GOAL');
  
  hazards.forEach(h => { 
    if (h.y >= 0 && h.y < GRID_HEIGHT && h.x >= 0 && h.x < GRID_WIDTH) {
      if (grid[h.y][h.x] === 'SAFE') grid[h.y][h.x] = 'HAZARD'; 
    }
  });

  return { 
    id, 
    name, 
    description: desc, 
    startPos: start, 
    startDir: dir, 
    goalPos: goal, 
    maxOps: ops, 
    availableCommands: commands, 
    grid 
  };
}

export const INITIAL_LEVELS: GameLevel[] = [
  createLevel(1, "First Steps", "Move forward 3 times and disarm.", {x:1, y:3}, {x:4, y:3}, 1, 10, ['MOVE_FORWARD', 'DISARM']),
  createLevel(2, "Right Turn", "Turn right, then move forward.", {x:2, y:1}, {x:2, y:4}, 2, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'DISARM']),
  createLevel(3, "The L-Path", "Navigate the corner to reach the bomb.", {x:1, y:4}, {x:4, y:1}, 0, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM']),
  createLevel(4, "U-Turn", "The bomb is behind you!", {x:4, y:3}, {x:1, y:3}, 1, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM']),
  createLevel(5, "Watch Out!", "Avoid the red hazard zones.", {x:0, y:5}, {x:2, y:0}, 0, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:1,y:1},{x:1,y:2},{x:1,y:3}]),
  createLevel(6, "Long Hall", "Use Repeat 3x to move far with one block!", {x:0, y:3}, {x:4, y:3}, 1, 3, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM']),
  createLevel(7, "Double Loop", "Use Repeat 3x twice to reach the target.", {x:0, y:2}, {x:7, y:2}, 1, 5, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM']),
  createLevel(8, "Corner Loop", "Repeat works for turns too! Or does it? Move, then repeat forward.", {x:1, y:1}, {x:5, y:4}, 1, 8, ['MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_3', 'DISARM']),
  createLevel(9, "Zig Zag", "A simple pattern of turns and moves.", {x:1, y:5}, {x:3, y:1}, 0, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM']),
  createLevel(10, "The Gauntlet", "A narrow path with hazards on both sides.", {x:0, y:3}, {x:7, y:3}, 1, 5, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM'], [{x:3,y:2},{x:3,y:4},{x:4,y:2},{x:4,y:4}]),
  createLevel(11, "Three Squares", "Move 3, Turn, Move 3. Use Loops!", {x:1, y:4}, {x:4, y:1}, 1, 6, ['MOVE_FORWARD', 'TURN_LEFT', 'REPEAT_3', 'DISARM']),
  createLevel(12, "The Spiral", "Inward to the center.", {x:0, y:0}, {x:3, y:2}, 1, 12, ['MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_3', 'DISARM'], [{x:1,y:1},{x:2,y:1},{x:5,y:1}]),
  createLevel(13, "Hazard Maze", "Don't touch the red tiles.", {x:0, y:5}, {x:7, y:0}, 0, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:2,y:2},{x:2,y:3},{x:2,y:4},{x:5,y:1},{x:5,y:2},{x:5,y:3}]),
  createLevel(14, "Efficiency Test", "Reach the goal in only 4 blocks.", {x:1, y:3}, {x:7, y:3}, 1, 4, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM']),
  createLevel(15, "The Snake", "A winding path that requires many turns.", {x:1, y:1}, {x:6, y:4}, 1, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM']),
  createLevel(16, "Island Hop", "Only one safe path through the hazards.", {x:0, y:0}, {x:7, y:5}, 1, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:0,y:1},{x:1,y:1},{x:2,y:1},{x:4,y:4},{x:5,y:4},{x:6,y:4}]),
  createLevel(17, "Triple Threat", "Three long stretches. Use loops for all!", {x:0, y:0}, {x:6, y:5}, 1, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_3', 'DISARM']),
  createLevel(18, "Back and Forth", "Navigate a tight S-curve.", {x:1, y:1}, {x:1, y:5}, 1, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:3,y:2},{x:4,y:2},{x:3,y:4},{x:4,y:4}]),
  createLevel(19, "The Big Loop", "Go all the way around.", {x:1, y:1}, {x:2, y:1}, 1, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_3', 'DISARM'], [{x:2,y:2},{x:3,y:2},{x:4,y:2}]),
  createLevel(20, "Master Technician", "The ultimate test of logic and memory.", {x:0, y:5}, {x:7, y:0}, 0, 12, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'REPEAT_3', 'DISARM'], [{x:1,y:1},{x:3,y:3},{x:5,y:5},{x:2,y:0},{x:4,y:2}])
];
