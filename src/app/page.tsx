"use client"

import React, { useState, useEffect, useCallback } from 'react';
import { 
  INITIAL_LEVELS, 
  RobotState, 
  CommandType, 
  GameLevel,
} from './lib/game-types';
import { getNextPosition, isOutOfBounds, isPathSafe } from './lib/game-utils';
import { gameSound } from './lib/sound-utils';
import { GridMap } from '@/components/game/GridMap';
import { ModulePicker } from '@/components/game/ModulePicker';
import { ProgramLoop } from '@/components/game/ProgramLoop';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Bomb, RefreshCcw, Star, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BombDisposalPage() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [isDebugEnabled] = useState(true); // Toggle for development
  const level = INITIAL_LEVELS[levelIndex];

  const [robot, setRobot] = useState<RobotState>({
    pos: level.startPos,
    dir: level.startDir,
    status: 'IDLE'
  });
  
  const [program, setProgram] = useState<CommandType[]>([]);
  const [execIndex, setExecIndex] = useState<number | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [repeatCounter, setRepeatCounter] = useState(0);
  
  const { toast } = useToast();

  const resetRobot = useCallback(() => {
    setRobot({
      pos: level.startPos,
      dir: level.startDir,
      status: 'IDLE'
    });
    setProgram([]);
    setExecIndex(null);
    setIsExecuting(false);
    setRepeatCounter(0);
    gameSound.click();
  }, [level]);

  const handleNextLevel = () => {
    const nextIdx = (levelIndex + 1) % INITIAL_LEVELS.length;
    setLevelIndex(nextIdx);
    setProgram([]);
    setExecIndex(null);
    setIsExecuting(false);
    setRepeatCounter(0);
    gameSound.click();
  };

  const handleRun = () => {
    if (program.length === 0) return;
    setIsExecuting(true);
    setExecIndex(0);
    setRepeatCounter(0);
    setRobot(prev => ({ ...prev, status: 'EXECUTING' }));
    gameSound.click();
  };

  const handleAddCommand = (type: CommandType) => {
    if (program.length >= level.maxOps) {
      toast({
        title: "Memory Full",
        description: `This level only allows ${level.maxOps} instructions. Use Repeat blocks!`,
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

  // Main Execution Loop Logic
  useEffect(() => {
    if (!isExecuting || execIndex === null || execIndex >= program.length) {
      if (isExecuting && execIndex === program.length) {
        setIsExecuting(false);
        // If we finished the program and didn't win, it's a fail
        if (robot.status === 'EXECUTING') {
           setRobot(prev => ({ ...prev, status: 'FAIL' }));
        }
      }
      return;
    }

    const timer = setTimeout(() => {
      const command = program[execIndex];

      // Logic Control Blocks
      if (command === 'REPEAT_3') {
        // Prime the loop to run the NEXT block 3 times
        setRepeatCounter(3);
        setExecIndex(execIndex + 1);
        return;
      }

      if (command === 'IF_SAFE') {
        const safe = isPathSafe(robot.pos, robot.dir, level);
        // If not safe, skip the NEXT command entirely
        gameSound.turn(); // Play sensor "ping"
        setExecIndex(execIndex + (safe ? 1 : 2));
        return;
      }

      // Standard Action Execution
      let nextPos = robot.pos;
      let nextDir = robot.dir;
      let nextStatus = robot.status;

      if (command === 'MOVE_FORWARD') {
        gameSound.move();
        nextPos = getNextPosition(robot.pos, robot.dir);
        if (isOutOfBounds(nextPos)) {
          nextStatus = 'CRASHED';
        } else {
          const tile = level.grid[nextPos.y][nextPos.x];
          if (tile === 'HAZARD') nextStatus = 'CRASHED';
        }
      } else if (command === 'TURN_LEFT') {
        gameSound.turn();
        nextDir = ((robot.dir + 3) % 4) as any;
      } else if (command === 'TURN_RIGHT') {
        gameSound.turn();
        nextDir = ((robot.dir + 1) % 4) as any;
      } else if (command === 'DISARM') {
        gameSound.activate();
        const tile = level.grid[robot.pos.y][robot.pos.x];
        if (tile === 'GOAL') {
          nextStatus = 'WIN';
        } else {
          nextStatus = 'FAIL';
        }
      }

      setRobot(prev => ({ ...prev, pos: nextPos, dir: nextDir, status: nextStatus }));

      // State Progression Logic
      if (nextStatus === 'WIN' || nextStatus === 'CRASHED' || nextStatus === 'FAIL') {
        setIsExecuting(false);
        setExecIndex(null);
      } else {
        if (repeatCounter > 1) {
          // If a Repeat was active, stay on current block but decrement counter
          setRepeatCounter(prev => prev - 1);
        } else {
          // Normal step to next block
          setExecIndex(execIndex + 1);
          setRepeatCounter(0);
        }
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [isExecuting, execIndex, program, level, robot, repeatCounter]);

  // Sync Level State
  useEffect(() => {
    setRobot({
      pos: level.startPos,
      dir: level.startDir,
      status: 'IDLE'
    });
    setProgram([]); // Clear program on level change as per requirement
    setExecIndex(null);
    setIsExecuting(false);
    setRepeatCounter(0);
  }, [levelIndex, level]);

  // Handle Sounds for Final States
  useEffect(() => {
    if (robot.status === 'WIN') {
      gameSound.win();
      toast({
        title: "Bomb Disarmed!",
        description: "Sector secure. Explosive neutralized.",
      });
    } else if (robot.status === 'CRASHED' || robot.status === 'FAIL') {
      gameSound.fail();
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
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Level {level.id}: {level.name}</p>
            </div>
          </div>

          <div className="flex gap-4 items-center">
             {isDebugEnabled && (
               <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-full">
                 <Settings className="w-3 h-3 text-yellow-500" />
                 <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-tighter">Debug Jump:</span>
                 <select 
                   value={levelIndex}
                   onChange={(e) => setLevelIndex(parseInt(e.target.value))}
                   className="bg-transparent text-[10px] font-bold text-yellow-500 uppercase outline-none cursor-pointer border-none"
                 >
                   {INITIAL_LEVELS.map((lvl, idx) => (
                     <option key={lvl.id} value={idx} className="bg-card text-foreground">
                       LVL {lvl.id} - {lvl.name}
                     </option>
                   ))}
                 </select>
               </div>
             )}
             
             <div className="hidden md:flex gap-4">
               <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-tighter text-muted-foreground">
                 <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                 Training Progress: {Math.round(((levelIndex + 1) / INITIAL_LEVELS.length) * 100)}%
               </div>
             </div>
             <div className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-full flex items-center gap-2">
               <ShieldAlert className="w-3 h-3 text-red-500 fill-red-500" />
               <span className="text-[10px] font-bold text-red-500 uppercase">Mission Active</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 grid md:grid-cols-[280px,1fr,320px] gap-6 items-start">
        <aside className="sticky top-6">
          <ModulePicker 
            onAddCommand={handleAddCommand}
            isExecuting={isExecuting}
            availableCommands={level.availableCommands}
          />
        </aside>

        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
            <div>
              <h2 className="text-sm font-bold tracking-tight flex items-center gap-2 uppercase">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                Current Mission
              </h2>
              <p className="text-xs text-muted-foreground mt-1 font-medium">{level.description}</p>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mb-1">Unit Status</div>
              <div className={cn(
                "text-xs font-black uppercase px-2 py-1 rounded border min-w-[80px] text-center",
                robot.status === 'WIN' ? "text-green-500 border-green-500/20 bg-green-500/10" : 
                robot.status === 'CRASHED' || robot.status === 'FAIL' ? "text-red-500 border-red-500/20 bg-red-500/10" : "text-primary border-primary/20 bg-primary/10"
              )}>
                {robot.status}
              </div>
            </div>
          </div>
          
          <div className="relative group">
            <GridMap level={level} robot={robot} />
            
            {robot.status === 'WIN' && (
              <div className="absolute inset-0 bg-green-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center animate-in fade-in zoom-in duration-500 z-50">
                <div className="bg-card border-2 border-green-500 p-8 rounded-2xl shadow-2xl text-center space-y-4 max-w-sm">
                  <h2 className="text-3xl font-black uppercase italic tracking-tighter">Mission Success</h2>
                  <p className="text-sm text-muted-foreground font-medium">Precision disarm successful. Sector neutralized.</p>
                  <button 
                    onClick={handleNextLevel}
                    className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg uppercase tracking-widest transition-all"
                  >
                    Next Training Mission
                  </button>
                </div>
              </div>
            )}

            {(robot.status === 'CRASHED' || robot.status === 'FAIL') && (
              <div className="absolute inset-0 bg-red-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center animate-in fade-in zoom-in duration-500 z-50">
                <div className="bg-card border-2 border-red-500 p-8 rounded-2xl shadow-2xl text-center space-y-4 max-w-sm">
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
              <p className="text-primary flex gap-4"><span className="opacity-40">09:12:01</span> [INFO] Level {level.id} Initialized...</p>
              <p className="text-white/60 flex gap-4"><span className="opacity-40">09:12:02</span> [OK] Max Ops for this sector: {level.maxOps}</p>
              {robot.status === 'CRASHED' && (
                <p className="text-red-500 flex gap-4"><span className="opacity-40">09:12:04</span> [FATAL] Critical collision. Device integrity compromised.</p>
              )}
              {robot.status === 'WIN' && (
                <p className="text-green-500 flex gap-4"><span className="opacity-40">09:12:05</span> [SUCCESS] Fusing mechanism disabled. Clear to move.</p>
              )}
              {isExecuting && execIndex !== null && (
                <p className="text-white/40 flex gap-4 animate-pulse">
                  <span className="opacity-40">--:--:--</span> [EXEC] Step {execIndex + 1} processing {repeatCounter > 0 ? `(Repeat Remaining: ${repeatCounter})` : ''}...
                </p>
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
            maxOps={level.maxOps}
            repeatCounter={repeatCounter}
          />
        </aside>
      </main>

      <footer className="p-4 border-t border-white/5 bg-black/20">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
          <div>EOD Unit // Mission Control // Sector {level.id}</div>
          <div className="flex gap-4">
            <span>Uplink: Synchronized</span>
            <span>Target: {level.name}</span>
          </div>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}
