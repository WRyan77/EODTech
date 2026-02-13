
"use client"

import React from 'react';
import { CommandType } from '@/app/lib/game-types';
import { InstructionBlock } from './InstructionBlock';

interface ModulePickerProps {
  onAddCommand: (type: CommandType) => void;
  isExecuting: boolean;
}

const AVAILABLE_COMMANDS: CommandType[] = ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'ACTIVATE'];

export const ModulePicker: React.FC<ModulePickerProps> = ({
  onAddCommand,
  isExecuting,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="p-4 bg-card border border-white/10 rounded-xl shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-4 bg-primary rounded-full" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Available Modules</h3>
        </div>
        <div className="flex flex-col gap-3">
          {AVAILABLE_COMMANDS.map((type) => (
            <div 
              key={type} 
              onClick={() => !isExecuting && onAddCommand(type)}
              className={isExecuting ? "opacity-50 grayscale cursor-not-allowed" : ""}
            >
              <InstructionBlock type={type} variant="PICKER" />
            </div>
          ))}
        </div>
        
        <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
          <div className="space-y-1">
            <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">System Status</h4>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-[11px] font-medium">Modules Loaded</span>
            </div>
          </div>
          <div className="p-3 bg-white/5 rounded-lg border border-white/5">
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Click on a module to add it to the primary execution sequence. The robot's memory buffer is limited to 20 operations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
