import { Position, Direction, GRID_WIDTH, GRID_HEIGHT, GameLevel } from './game-types';

export function getNextPosition(pos: Position, dir: Direction): Position {
  switch (dir) {
    case 0: return { ...pos, y: pos.y - 1 };
    case 1: return { ...pos, x: pos.x + 1 };
    case 2: return { ...pos, y: pos.y + 1 };
    case 3: return { ...pos, x: pos.x - 1 };
  }
}

export function isOutOfBounds(pos: Position): boolean {
  return pos.x < 0 || pos.x >= GRID_WIDTH || pos.y < 0 || pos.y >= GRID_HEIGHT;
}

export function isPathSafe(pos: Position, dir: Direction, level: GameLevel): boolean {
  const next = getNextPosition(pos, dir);
  if (isOutOfBounds(next)) return false;
  return level.grid[next.y][next.x] !== 'HAZARD';
}
