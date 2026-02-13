"use client"

import React from 'react';
import { Direction } from '@/app/lib/game-types';
import { cn } from '@/lib/utils';

interface RobotProps {
  dir: Direction;
  status: string;
}

export const Robot: React.FC<RobotProps> = ({ dir, status }) => {
  const rotationDegrees = dir * 90;

  return (
    <div 
      className={cn(
        "relative w-full h-full flex items-center justify-center transition-all duration-500",
        status === 'WIN' && "scale-125",
        status === 'FAIL' || status === 'CRASHED' ? "opacity-50 blur-[1px]" : "robot-glow"
      )}
      style={{ transform: `rotate(${rotationDegrees}deg)` }}
    >
      <div className="animate-robot-float">
        <svg 
          viewBox="0 0 100 100" 
          className={cn(
            "w-12 h-12 fill-primary",
            status === 'WIN' && "fill-secondary drop-shadow-[0_0_10px_hsl(var(--secondary))]"
          )}
        >
          {/* Main Body */}
          <rect x="25" y="30" width="50" height="50" rx="8" />
          {/* Eyes/Screen */}
          <rect x="35" y="40" width="30" height="15" rx="4" className="fill-background" />
          <circle cx="43" cy="47.5" r="3" className={cn("fill-primary", status === 'WIN' && "fill-secondary")} />
          <circle cx="57" cy="47.5" r="3" className={cn("fill-primary", status === 'WIN' && "fill-secondary")} />
          {/* Antenna */}
          <line x1="50" y1="30" x2="50" y2="15" stroke="currentColor" strokeWidth="4" className="stroke-primary" />
          <circle cx="50" cy="15" r="5" className={cn("fill-primary", status === 'WIN' && "fill-secondary")} />
          {/* Treads/Wheels */}
          <rect x="20" y="75" width="60" height="10" rx="4" className="fill-muted-foreground/40" />
        </svg>
      </div>
      
      {/* Expression Overlay */}
      {status === 'FAIL' && (
        <div className="absolute inset-0 flex items-center justify-center font-bold text-red-500 text-2xl rotate-[-45deg]">
          ?
        </div>
      )}
    </div>
  );
};
