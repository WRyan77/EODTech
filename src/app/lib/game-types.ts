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
  createLevel(1, "First Steps", "The bomb is straight ahead. Move forward 3 times.", {x:1, y:3}, {x:4, y:3}, 1, 10, ['MOVE_FORWARD', 'DISARM']),
  createLevel(2, "Right Turn", "The bomb is to your right. Turn, then move to it.", {x:2, y:1}, {x:2, y:4}, 1, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'DISARM']),
  createLevel(3, "Left Turn", "The target is on your left flank. Calibrate and move.", {x:5, y:4}, {x:5, y:1}, 1, 10, ['MOVE_FORWARD', 'TURN_LEFT', 'DISARM']),
  createLevel(4, "The U-Turn", "The bomb is directly behind you. Rotate 180 degrees.", {x:4, y:3}, {x:1, y:3}, 1, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'DISARM']),
  createLevel(5, "L-Shaped Path", "Navigate the corner to reach the explosive.", {x:1, y:4}, {x:4, y:1}, 0, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'DISARM']),
  createLevel(6, "Avoidance", "A hazard blocks the path. Go around the red zone.", {x:1, y:3}, {x:5, y:3}, 1, 12, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:3, y:3}]),
  createLevel(7, "Long Hall", "Use the Repeat 3x module to cover ground quickly.", {x:0, y:3}, {x:4, y:3}, 1, 3, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM']),
  createLevel(8, "The Corridor", "Use two Repeat modules to reach the far end.", {x:0, y:2}, {x:7, y:2}, 1, 5, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM']),
  createLevel(9, "Corner Loop", "Turn, then use a loop to move down the hallway.", {x:1, y:1}, {x:1, y:5}, 1, 5, ['MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_3', 'DISARM']),
  createLevel(10, "Zig Zag", "Pattern your movements to navigate the tight space.", {x:1, y:4}, {x:3, y:2}, 0, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM']),
  createLevel(11, "Hazard Gauntlet", "A narrow path between two dangerous zones.", {x:0, y:3}, {x:7, y:3}, 1, 5, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM'], [{x:3, y:2}, {x:3, y:4}]),
  createLevel(12, "The Square", "Move and turn in a perfect square pattern.", {x:2, y:2}, {x:3, y:2}, 0, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'DISARM']),
  createLevel(13, "Triple Stretch", "Three long moves. Use loops for all of them.", {x:1, y:1}, {x:7, y:5}, 1, 8, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'REPEAT_3', 'DISARM']),
  createLevel(14, "Maze Entrance", "Find the only safe path through the minefield.", {x:0, y:5}, {x:2, y:0}, 0, 12, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:1, y:1}, {x:1, y:2}, {x:1, y:3}, {x:1, y:4}]),
  createLevel(15, "Efficiency Test", "Reach the goal in only 4 blocks using a loop.", {x:1, y:3}, {x:7, y:3}, 1, 4, ['MOVE_FORWARD', 'REPEAT_3', 'DISARM']),
  createLevel(16, "S-Curve", "Wind through the hazards using precise turns.", {x:1, y:5}, {x:1, y:1}, 0, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:2, y:4}, {x:0, y:2}]),
  createLevel(17, "Deep Sector", "The bomb is at the very edge of the grid.", {x:0, y:0}, {x:7, y:5}, 1, 10, ['MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_3', 'DISARM']),
  createLevel(18, "Island Hop", "One mistake will destroy the unit. Be careful.", {x:0, y:3}, {x:7, y:3}, 1, 15, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'], [{x:2, y:3}, {x:4, y:3}, {x:6, y:3}]),
  createLevel(19, "Spiral Path", "Inward to the center of the danger zone.", {x:0, y:0}, {x:3, y:2}, 1, 12, ['MOVE_FORWARD', 'TURN_RIGHT', 'REPEAT_3', 'DISARM'], [{x:1, y:1}, {x:2, y:1}, {x:4, y:1}]),
  createLevel(20, "Master Technician", "The final test. Complex path, limited memory.", {x:0, y:5}, {x:7, y:0}, 0, 12, ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'REPEAT_3', 'DISARM'], [{x:2, y:2}, {x:4, y:4}, {x:6, y:1}])
];