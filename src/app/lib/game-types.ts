export type TileType = 'SAFE' | 'HAZARD' | 'START' | 'GOAL';

export type Direction = 0 | 1 | 2 | 3; // 0: Up, 1: Right, 2: Down, 3: Left

export type CommandType = 'MOVE_FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'ACTIVATE';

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
  grid: TileType[][];
  startPos: Position;
  startDir: Direction;
  goalPos: Position;
}

export const GRID_WIDTH = 8;
export const GRID_HEIGHT = 6;

export const INITIAL_LEVELS: GameLevel[] = [
  {
    id: 1,
    startPos: { x: 0, y: 5 },
    startDir: 0,
    goalPos: { x: 7, y: 0 },
    grid: [
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'GOAL'],
      ['SAFE', 'HAZARD', 'HAZARD', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'HAZARD', 'SAFE', 'HAZARD', 'SAFE'],
      ['SAFE', 'SAFE', 'HAZARD', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'HAZARD', 'SAFE', 'SAFE'],
      ['START', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
    ]
  }
];
