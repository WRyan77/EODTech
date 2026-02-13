"use client"

import React, { useState, useEffect, useCallback } from 'react';
import { 
  INITIAL_LEVELS, 
  RobotState, 
  CommandType, 
  GameLevel,
  INITIAL_LEVELS as levels
} from './lib/game-types';
import { getNextPosition, isOutOfBounds } from './lib/game-utils';
import { gameSound } from './lib/sound-utils';
import { GridMap } from '@/components/game/GridMap';
import { ModulePicker } from '@/components/game/ModulePicker';
import { ProgramLoop } from '@/components/game/ProgramLoop';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Cpu, Terminal, ShieldCheck, Bomb, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BombDisposalPage() {
  const [level, setLevel] = useState<GameLevel>(levels[0]);
  const [robot, setRobot] = useState<RobotState>({
    pos: levels[0].startPos,
    dir: levels[0].startDir,
    status: 'IDLE'
  });
  const [program, setProgram] = useState<CommandType[]>([]);
  const [execIndex, setExecIndex] = useState<number | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  
  const { toast } = useToast();

  const resetRobot = useCallback(() => {
    setRobot({
      pos: level.startPos,
      dir: level.startDir,
      status: 'IDLE'
    });
    setExecIndex(null);
    setIsExecuting(false);
    gameSound.click();
  }, [level]);

  const handleRun = () => {
    if (program.length === 0) return;
    setIsExecuting(true);
    setExecIndex(0);
    gameSound.click();
  };

  const handleAddCommand = (type: CommandType) => {
    if (program.length >= 20) {
      toast({
        title: "Memory Full",
        description: "Robot's instruction buffer is at capacity.",
        variant: "destructive"
      });
      gameSound.fail();
      return;
    }
    setProgram([...program, type]);
    gameSound.add();
  };

  const handleRemoveCommand = (index: number) => {
    setProgram(program.filter((_, i) => i !== index));
    gameSound.remove();
  };

  const handleClear = () => {
    setProgram([]);
    gameSound.clear();
  };

  // Execution Loop
  useEffect(() => {
    if (!isExecuting || execIndex === null || execIndex >= program.length) {
      if (isExecuting && execIndex === program.length) {
        setIsExecuting(false);
        if (robot.status === 'IDLE') {
           setRobot(prev => ({ ...prev, status: 'FAIL' }));
           gameSound.fail();
        }
      }
      return;
    }

    const command = program[execIndex];
    const timer = setTimeout(() => {
      setRobot((prev) => {
        let nextPos = prev.pos;
        let nextDir = prev.dir;
        let nextStatus = prev.status;

        if (command === 'MOVE_FORWARD') {
          gameSound.move();
          nextPos = getNextPosition(prev.pos, prev.dir);
          if (isOutOfBounds(nextPos)) {
            nextStatus = 'CRASHED';
          } else {
            const tile = level.grid[nextPos.y][nextPos.x];
            if (tile === 'HAZARD') nextStatus = 'CRASHED';
          }
        } else if (command === 'TURN_LEFT') {
          gameSound.turn();
          nextDir = ((prev.dir + 3) % 4) as any;
        } else if (command === 'TURN_RIGHT') {
          gameSound.turn();
          nextDir = ((prev.dir + 1) % 4) as any;
        } else if (command === 'DISARM') {
          gameSound.activate();
          const tile = level.grid[prev.pos.y][prev.pos.x];
          if (tile === 'GOAL') {
            nextStatus = 'WIN';
          } else {
            nextStatus = 'FAIL';
          }
        }

        return { pos: nextPos, dir: nextDir, status: nextStatus };
      });

      setExecIndex(execIndex + 1);
    }, 600);

    return () => clearTimeout(timer);
  }, [isExecuting, execIndex, program, level, robot.status]);

  // Handle Finish State
  useEffect(() => {
    if (robot.status === 'WIN') {
      setIsExecuting(false);
      setExecIndex(null);
      gameSound.win();
      toast({
        title: "Bomb Disarmed!",
        description: "Sector secure. Explosive neutralized.",
      });
    } else if (robot.status === 'CRASHED' || robot.status === 'FAIL') {
      setIsExecuting(false);
      setExecIndex(null);
      gameSound.fail();
      if (robot.status === 'CRASHED') {
        toast({
          title: "Critical Failure",
          description: "Robot triggered a hazard or sustained damage.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Sequence Halted",
          description: "Robot finished program without disarming the device.",
          variant: "destructive"
        });
      }
    }
  }, [robot.status, toast]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-body">
      <header className="border-b border-white/10 bg-card p-4">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center text-red-500">
              <Bomb className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight uppercase">EOD Unit Control</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Explosive Ordnance Disposal v4.1</p>
            </div>
          </div>

          <div className="flex gap-6 items-center">
             <div className="hidden md:flex gap-4">
               <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-tighter text-muted-foreground">
                 <Terminal className="w-4 h-4" />
                 Sector 01: High Alert
               </div>
               <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-tighter text-muted-foreground">
                 <ShieldCheck className="w-4 h-4" />
                 Safe Link Established
               </div>
             </div>
             <div className="px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full flex items-center gap-2">
               <ShieldAlert className="w-3 h-3 text-red-500 fill-red-500" />
               <span className="text-[10px] font-bold text-red-500 uppercase">Threat Detected</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 grid md:grid-cols-[280px,1fr,320px] gap-6 items-start">
        <aside className="sticky top-6">
          <ModulePicker 
            onAddCommand={handleAddCommand}
            isExecuting={isExecuting}
          />
        </aside>

        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              EOD Mission Interface
            </h2>
            <div className="flex gap-2">
              <div className={cn(
                "w-3 h-3 rounded-full",
                robot.status === 'WIN' ? "bg-green-500 shadow-[0_0_8px_green]" : 
                robot.status === 'CRASHED' || robot.status === 'FAIL' ? "bg-red-500 shadow-[0_0_8px_red]" : "bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]"
              )} />
              <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                Unit Status: {robot.status}
              </span>
            </div>
          </div>
          
          <div className="relative group">
            <GridMap level={level} robot={robot} />
            
            {/* Success Overlay */}
            {robot.status === 'WIN' && (
              <div className="absolute inset-0 bg-green-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center animate-in fade-in zoom-in duration-500 z-50">
                <div className="bg-card border-2 border-green-500 p-8 rounded-2xl shadow-2xl text-center space-y-4 max-w-sm">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full mx-auto flex items-center justify-center text-green-500">
                    <ShieldCheck className="w-10 h-10 fill-current" />
                  </div>
                  <h2 className="text-3xl font-black uppercase italic tracking-tighter">Bomb Defused</h2>
                  <p className="text-sm text-muted-foreground font-medium">Precision disarm successful. Sector neutralized.</p>
                  <button 
                    onClick={resetRobot}
                    className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg uppercase tracking-widest transition-all"
                  >
                    Proceed to Next Threat
                  </button>
                </div>
              </div>
            )}

            {/* Failure Overlay */}
            {(robot.status === 'CRASHED' || robot.status === 'FAIL') && (
              <div className="absolute inset-0 bg-red-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center animate-in fade-in zoom-in duration-500 z-50">
                <div className="bg-card border-2 border-red-500 p-8 rounded-2xl shadow-2xl text-center space-y-4 max-w-sm">
                  <div className="w-16 h-16 bg-red-500/20 rounded-full mx-auto flex items-center justify-center text-red-500">
                    <ShieldAlert className="w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-black uppercase italic tracking-tighter">Mission Failed</h2>
                  <p className="text-sm text-muted-foreground font-medium">
                    {robot.status === 'CRASHED' 
                      ? "Unit destroyed. Terminal damage sustained." 
                      : "Sequence incomplete. Objective not neutralized."}
                  </p>
                  <button 
                    onClick={resetRobot}
                    className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                  >
                    <RefreshCcw className="w-4 h-4" />
                    Try Again
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Mission Log</h3>
            <div className="space-y-2 font-code text-[11px] leading-relaxed">
              <p className="text-primary flex gap-4"><span className="opacity-40">09:12:01</span> [INFO] Initializing EOD drone sequence...</p>
              <p className="text-white/60 flex gap-4"><span className="opacity-40">09:12:02</span> [OK] Proximity sensors calibrated.</p>
              <p className="text-red-500 flex gap-4"><span className="opacity-40">09:12:03</span> [SCAN] High-yield explosive detected at [7,0].</p>
              {robot.status === 'CRASHED' && (
                <p className="text-red-500 flex gap-4"><span className="opacity-40">09:12:04</span> [FATAL] Critical collision. Device integrity compromised.</p>
              )}
              {robot.status === 'FAIL' && (
                <p className="text-red-500 flex gap-4"><span className="opacity-40">09:12:04</span> [WARN] Program terminated. Bomb remains active.</p>
              )}
              {robot.status === 'WIN' && (
                <p className="text-green-500 flex gap-4"><span className="opacity-40">09:12:05</span> [SUCCESS] Fusing mechanism disabled. Clear to move.</p>
              )}
              {isExecuting && (
                <p className="text-white/40 flex gap-4 animate-pulse"><span className="opacity-40">--:--:--</span> [EXEC] Command index {execIndex} processing...</p>
              )}
            </div>
          </div>
        </div>

        <aside className="sticky top-6 h-[calc(100vh-140px)]">
          <ProgramLoop 
            program={program}
            execIndex={execIndex}
            isExecuting={isExecuting}
            onRemoveCommand={handleRemoveCommand}
            onClear={handleClear}
            onRun={handleRun}
            onReset={resetRobot}
          />
        </aside>
      </main>

      <footer className="p-4 border-t border-white/5 bg-black/20">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
          <div>EOD Unit // Mission Control // Sector 01</div>
          <div className="flex gap-4">
            <span>Uplink: Synchronized</span>
            <span>Mission Time: 00:04:12</span>
          </div>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}
