"use client"

import React from 'react';
import { CommandType } from '@/app/lib/game-types';
import { InstructionBlock } from './InstructionBlock';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, Trash2, Binary } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgramLoopProps {
  program: CommandType[];
  execIndex: number | null;
  isExecuting: boolean;
  onRemoveCommand: (index: number) => void;
  onClear: () => void;
  onRun: () => void;
  onReset: () => void;
  maxOps: number;
  repeatCounter?: number;
}

export const ProgramLoop: React.FC<ProgramLoopProps> = ({
  program,
  execIndex,
  isExecuting,
  onRemoveCommand,
  onClear,
  onRun,
  onReset,
  maxOps,
  repeatCounter = 0
}) => {
  return (
    <div className="flex flex-col h-full bg-card border border-white/10 rounded-xl overflow-hidden shadow-xl">
      <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
        <div className="flex items-center gap-2">
          <Binary className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Main Loop</h3>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClear} 
          disabled={isExecuting || program.length === 0}
          className="text-destructive hover:text-destructive hover:bg-destructive/10 h-7 text-[10px] font-bold uppercase"
        >
          <Trash2 className="w-3 h-3 mr-1" />
          Clear
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 flex flex-col gap-2">
          {program.map((cmd, idx) => {
            // A block is "Linked" if the previous block was a Repeat
            const isLinked = idx > 0 && program[idx-1] === 'REPEAT_3';
            
            // Highlight logic:
            // 1. Standard active: current execIndex points here
            // 2. Dual highlight: if this is a Repeat block AND it's currently running its linked action
            const isBlockActive = execIndex === idx;
            const isRepeatActive = isExecuting && repeatCounter > 0 && program[idx] === 'REPEAT_3' && execIndex === idx + 1;
            
            return (
              <InstructionBlock 
                key={`${cmd}-${idx}`}
                type={cmd}
                isActive={isBlockActive || isRepeatActive}
                isCompleted={execIndex !== null && idx < execIndex && !isRepeatActive}
                isLinked={isLinked}
                onRemove={!isExecuting ? () => onRemoveCommand(idx) : undefined}
              />
            );
          })}
          {program.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground border-2 border-dashed border-white/5 rounded-lg bg-black/5">
              <p className="text-[11px] font-bold uppercase tracking-tighter">No sequence data</p>
              <p className="text-[10px] mt-1 text-center px-4 opacity-50">Add modules from the left panel to build the command chain.</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 bg-white/5 border-t border-white/10 flex flex-col gap-2">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="text-[10px] font-bold text-muted-foreground uppercase">Memory Used:</span>
          <span className={cn(
            "text-[10px] font-mono font-bold",
            program.length >= maxOps ? "text-red-500" : "text-primary"
          )}>
            {program.length}/{maxOps}
          </span>
        </div>
        
        {isExecuting ? (
          <Button 
            className="w-full bg-secondary text-white font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(140,71,238,0.3)]"
            onClick={onReset}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Abort & Reset
          </Button>
        ) : (
          <Button 
            className="w-full bg-primary text-white font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(94,143,218,0.3)]"
            disabled={program.length === 0}
            onClick={onRun}
          >
            <Play className="w-4 h-4 mr-2" />
            Execute Link
          </Button>
        )}
      </div>
    </div>
  );
};