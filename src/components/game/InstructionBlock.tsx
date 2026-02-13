"use client"

import React from 'react';
import { CommandType } from '@/app/lib/game-types';
import { ArrowUp, RotateCcw, RotateCw, Bomb, X, Repeat, Link, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InstructionBlockProps {
  type: CommandType;
  isActive?: boolean;
  isCompleted?: boolean;
  isLinked?: boolean;
  isCrashed?: boolean;
  onRemove?: () => void;
  variant?: 'EDITOR' | 'PICKER';
}

const COMMAND_DETAILS = {
  MOVE_FORWARD: { label: 'Move Forward', icon: ArrowUp, color: 'bg-primary' },
  TURN_LEFT: { label: 'Turn Left', icon: RotateCcw, color: 'bg-accent' },
  TURN_RIGHT: { label: 'Turn Right', icon: RotateCw, color: 'bg-accent' },
  DISARM: { label: 'Disarm Bomb', icon: Bomb, color: 'bg-red-600' },
  REPEAT_3: { label: 'Repeat 3x', icon: Repeat, color: 'bg-yellow-600' },
};

export const InstructionBlock: React.FC<InstructionBlockProps> = ({ 
  type, 
  isActive, 
  isCompleted, 
  isLinked,
  isCrashed,
  onRemove,
  variant = 'EDITOR'
}) => {
  const { label, icon: Icon, color } = COMMAND_DETAILS[type];

  return (
    <div 
      className={cn(
        "group relative flex items-center gap-3 p-3 rounded-lg border border-white/10 transition-all cursor-pointer select-none",
        isCrashed ? "bg-red-500 animate-pulse border-white" : color,
        "text-white font-medium shadow-lg",
        isActive && !isCrashed && "ring-2 ring-white scale-105 z-10",
        isCompleted && !isActive && "opacity-40 grayscale",
        isLinked && "border-l-4 border-l-yellow-400 ml-2 shadow-[0_0_10px_rgba(250,204,21,0.3)]",
        variant === 'PICKER' && "hover:scale-105 active:scale-95"
      )}
    >
      {isLinked && (
        <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-yellow-400 animate-pulse">
          <Link className="w-4 h-4" />
        </div>
      )}

      {isCrashed && (
        <div className="absolute -right-2 -top-2 bg-white text-red-500 rounded-full p-1 shadow-lg ring-2 ring-red-500 z-20">
          <AlertTriangle className="w-4 h-4" />
        </div>
      )}

      <div className="bg-black/20 p-1.5 rounded-md">
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-sm tracking-wide uppercase font-bold">{label}</span>
      
      {onRemove && (
        <button 
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-auto p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/20 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {isActive && (
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-full animate-pulse" />
      )}
    </div>
  );
};