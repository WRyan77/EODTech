"use client"

import React from 'react';
import { CommandType } from '@/app/lib/game-types';
import { InstructionBlock } from './InstructionBlock';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InstructionEditorProps {
  program: CommandType[];
  execIndex: number | null;
  isExecuting: boolean;
  onAddCommand: (type: CommandType) => void;
  onRemoveCommand: (index: number) => void;
  onClear: () => void;
  onRun: () => void;
  onReset: () => void;
}

const AVAILABLE_COMMANDS: CommandType[] = ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'ACTIVATE'];

export const InstructionEditor: React.FC<InstructionEditorProps> = ({
  program,
  execIndex,
  isExecuting,
  onAddCommand,
  onRemoveCommand,
  onClear,
  onRun,
  onReset,
}) => {
  return (
    <div className="flex flex-col h-full gap-4">
      <div className="p-4 bg-card border border-white/10 rounded-xl">
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3">Available Modules</h3>
        <div className="grid grid-cols-1 gap-2">
          {AVAILABLE_COMMANDS.map((type) => (
            <div key={type} onClick={() => !isExecuting && onAddCommand(type)}>
              <InstructionBlock type={type} variant="PICKER" />
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-card border border-white/10 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Main Execution Loop</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClear} 
            disabled={isExecuting || program.length === 0}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="flex flex-col gap-2">
            {program.map((cmd, idx) => (
              <InstructionBlock 
                key={`${cmd}-${idx}`}
                type={cmd}
                isActive={execIndex === idx}
                isCompleted={execIndex !== null && idx < execIndex}
                onRemove={!isExecuting ? () => onRemoveCommand(idx) : undefined}
              />
            ))}
            {program.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground border-2 border-dashed border-white/5 rounded-lg">
                <p className="text-sm">No instructions programmed</p>
                <p className="text-xs mt-1">Select modules above to begin</p>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 bg-white/5 border-t border-white/10 flex gap-2">
          {isExecuting ? (
            <Button 
              className="flex-1 bg-secondary text-white font-bold"
              onClick={onReset}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          ) : (
            <>
              <Button 
                className="flex-1 bg-primary text-white font-bold"
                disabled={program.length === 0}
                onClick={onRun}
              >
                <Play className="w-4 h-4 mr-2" />
                Execute
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
