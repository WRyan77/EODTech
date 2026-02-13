export type TileType = 'SAFE' | 'HAZARD' | 'START' | 'GOAL';

export type Direction = 0 | 1 | 2 | 3; // 0: Up, 1: Right, 2: Down, 3: Left

export type CommandType = 'MOVE_FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'DISARM' | 'REPEAT_3' | 'IF_SAFE';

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

export const INITIAL_LEVELS: GameLevel[] = [
  {
    id: 1,
    name: "Training Day",
    description: "Move forward 3 times and disarm the bomb. Easy!",
    startPos: { x: 0, y: 3 },
    startDir: 1,
    goalPos: { x: 3, y: 3 },
    maxOps: 10,
    availableCommands: ['MOVE_FORWARD', 'DISARM'],
    grid: [
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['START', 'SAFE', 'SAFE', 'GOAL', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
    ]
  },
  {
    id: 2,
    name: "The Corner",
    description: "You'll need to turn to reach this one.",
    startPos: { x: 1, y: 4 },
    startDir: 0,
    goalPos: { x: 3, y: 1 },
    maxOps: 8,
    availableCommands: ['MOVE_FORWARD', 'TURN_RIGHT', 'DISARM'],
    grid: [
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'GOAL', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'START', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
    ]
  },
  {
    id: 3,
    name: "Danger Zone",
    description: "Watch out for the red hazard zones!",
    startPos: { x: 0, y: 5 },
    startDir: 0,
    goalPos: { x: 2, y: 0 },
    maxOps: 12,
    availableCommands: ['MOVE_FORWARD', 'TURN_RIGHT', 'TURN_LEFT', 'DISARM'],
    grid: [
      ['SAFE', 'SAFE', 'GOAL', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'HAZARD', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'HAZARD', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'HAZARD', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['START', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
    ]
  },
  {
    id: 4,
    name: "Triple Step",
    description: "The bomb is 3 spaces away! Use 'Repeat 3x' once to reach it in exactly 2 operations.",
    startPos: { x: 0, y: 5 },
    startDir: 1,
    goalPos: { x: 3, y: 5 },
    maxOps: 3, 
    availableCommands: ['MOVE_FORWARD', 'REPEAT_3', 'DISARM'],
    grid: [
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['START', 'SAFE', 'SAFE', 'GOAL', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
    ]
  },
  {
    id: 5,
    name: "Smart Scanning",
    description: "Place 'If Path Clear' before a Move. If it sees a hazard, it will skip that Move!",
    startPos: { x: 0, y: 3 },
    startDir: 1,
    goalPos: { x: 4, y: 3 },
    maxOps: 8,
    availableCommands: ['MOVE_FORWARD', 'IF_SAFE', 'TURN_LEFT', 'TURN_RIGHT', 'DISARM'],
    grid: [
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['START', 'SAFE', 'HAZARD', 'SAFE', 'GOAL', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
      ['SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE', 'SAFE'],
    ]
  }
];