"use client"

import React from 'react';
import { GameLevel, RobotState, GRID_WIDTH, GRID_HEIGHT } from '@/app/lib/game-types';
import { Robot } from './Robot';
import { cn } from '@/lib/utils';
import { Power, TriangleAlert, Bomb } from 'lucide-react';

interface GridMapProps {
  level: GameLevel;
  robot: RobotState;
}

export const GridMap: React.FC<GridMapProps> = ({ level, robot }) => {
  const cells = [];

  for (let y = 0; y < GRID_HEIGHT; y++) {
    for (let x = 0; x < GRID_WIDTH; x++) {
      const tileType = level.grid[y][x];
      const isRobotHere = robot.pos.x === x && robot.pos.y === y;
      const isGoal = tileType === 'GOAL';
      const isHazard = tileType === 'HAZARD';
      const isStart = tileType === 'START';

      cells.push(
        <div
          key={`${x}-${y}`}
          className={cn(
            "relative w-full aspect-square border-[0.5px] border-white/5 rounded-sm flex items-center justify-center transition-all duration-300 grid-cell-glow",
            isHazard && "bg-red-500/5 hazard-glow",
            isGoal && "bg-red-500/10 goal-glow",
            isStart && "bg-primary/5"
          )}
        >
          {/* Tile Background Decor */}
          <div className="absolute inset-1 border-[0.5px] border-white/5 opacity-20 pointer-events-none rounded-sm" />
          
          {isHazard && (
            <div className="text-red-500/20">
              <TriangleAlert className="w-6 h-6" />
            </div>
          )}

          {isGoal && (
            <div className={cn(
              "text-red-500 animate-pulse",
              robot.status === 'WIN' && "text-green-500 scale-125"
            )}>
              <Bomb className="w-8 h-8 fill-current" />
            </div>
          )}

          {isStart && !isRobotHere && (
            <div className="text-primary/20">
              <Power className="w-6 h-6" />
            </div>
          )}

          {isRobotHere && (
            <div className="absolute inset-0 z-10 p-1">
              <Robot dir={robot.dir} status={robot.status} />
            </div>
          )}
        </div>
      );
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4 bg-card rounded-xl border border-white/10 shadow-2xl overflow-hidden">
      <div 
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${GRID_WIDTH}, minmax(0, 1fr))` }}
      >
        {cells}
      </div>
    </div>
  );
};
