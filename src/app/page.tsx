
"use client"

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  INITIAL_LEVELS, 
  RobotState, 
  CommandType, 
  GameLevel,
} from './lib/game-types';
import { getNextPosition, isOutOfBounds } from './lib/game-utils';
import { gameSound } from './lib/sound-utils';
import { GridMap } from '@/components/game/GridMap';
import { ModulePicker } from '@/components/game/ModulePicker';
import { ProgramLoop } from '@/components/game/ProgramLoop';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';
import { ShieldAlert, Bomb, User, Terminal, Volume2, Play, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function BombDisposalPage() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [agentName, setAgentName] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [showNameDialog, setShowNameDialog] = useState(true);
  const [introStep, setIntroStep] = useState<'WELCOME' | 'NAME'>('WELCOME');
  const [showStartOverlay, setShowStartOverlay] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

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
  const [crashIndex, setCrashIndex] = useState<number | null>(null);
  
  const { toast } = useToast();
  const executionTimer = useRef<NodeJS.Timeout | null>(null);

  /**
   * Universal Deep Robotic Voice
   */
  const speak = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      const voices = window.speechSynthesis.getVoices();
      // Prioritize male/robotic sounding voices
      const maleVoice = voices.find(v => 
        v.name.toLowerCase().includes('male') || 
        v.name.toLowerCase().includes('david') ||
        v.name.toLowerCase().includes('google uk english male') ||
        v.name.toLowerCase().includes('microsoft james')
      );
      
      if (maleVoice) {
        utterance.voice = maleVoice;
      }

      utterance.rate = 0.8; 
      utterance.pitch = 0.6; 
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const resetRobot = useCallback((clearProgram = true) => {
    setRobot({
      pos: level.startPos,
      dir: level.startDir,
      status: 'IDLE'
    });
    if (clearProgram) setProgram([]);
    setExecIndex(null);
    setIsExecuting(false);
    setRepeatCounter(0);
    setCrashIndex(null);
    if (executionTimer.current) clearTimeout(executionTimer.current);
    gameSound.click();
  }, [level]);

  const handleNextLevel = () => {
    const nextIdx = (levelIndex + 1) % INITIAL_LEVELS.length;
    setLevelIndex(nextIdx);
    resetRobot(true);
    setShowStartOverlay(true);
  };

  const executeCommand = useCallback((index: number, currentRepeat: number) => {
    const command = program[index];
    
    if (command === 'REPEAT_3') {
      setRepeatCounter(3);
      setExecIndex(index + 1);
      return;
    }

    let nextPos = robot.pos;
    let nextDir = robot.dir;
    let nextStatus = robot.status;

    if (command === 'MOVE_FORWARD') {
      gameSound.move();
      nextPos = getNextPosition(robot.pos, robot.dir);
      if (isOutOfBounds(nextPos)) {
        nextStatus = 'CRASHED';
        setCrashIndex(index);
      } else {
        const tile = level.grid[nextPos.y][nextPos.x];
        if (tile === 'HAZARD') {
          nextStatus = 'CRASHED';
          setCrashIndex(index);
        }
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
        setCrashIndex(index);
      }
    }

    setRobot(prev => ({ ...prev, pos: nextPos, dir: nextDir, status: nextStatus }));

    if (nextStatus === 'WIN' || nextStatus === 'CRASHED' || nextStatus === 'FAIL') {
      setIsExecuting(false);
      return;
    }

    if (currentRepeat > 1) {
      setRepeatCounter(currentRepeat - 1);
    } else {
      setRepeatCounter(0);
      setExecIndex(index + 1);
    }
  }, [program, robot, level]);

  const handleRun = () => {
    if (program.length === 0) return;
    setIsExecuting(true);
    setExecIndex(0);
    setRepeatCounter(0);
    setCrashIndex(null);
    setRobot(prev => ({ ...prev, status: 'EXECUTING' }));
    gameSound.click();
  };

  const handleAddCommand = (type: CommandType) => {
    if (program.length >= level.maxOps) {
      toast({
        title: "Memory Full",
        description: `This sector only has room for ${level.maxOps} modules!`,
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
    setExecIndex(null);
    setCrashIndex(null);
    gameSound.clear();
  };

  const handleToNameStep = () => {
    setIntroStep('NAME');
    gameSound.click();
    speak("Identify yourself, Agent. We need to calibrate the unit for your signature.");
  };

  const handleStartAgent = () => {
    if (nameInput.trim()) {
      const name = nameInput.trim();
      setAgentName(name);
      setShowNameDialog(false);
      setShowStartOverlay(true);
      gameSound.activate();
      speak(`Signature accepted. Welcome, Agent ${name}. Preparing unit for Sector ${level.id}.`);
    }
  };

  const handleStartMission = () => {
    setShowStartOverlay(false);
    gameSound.activate();
    speak(`Mission ${level.id}. ${level.name}. Engage.`);
  };

  // Initial prompt when the dialog opens
  useEffect(() => {
    if (showNameDialog && introStep === 'WELCOME') {
      const timer = setTimeout(() => {
        speak("You are the Explosive Ordnance Disposal technician for the bomb squad. Your job is to control the robot that diffuses the bomb. Buckle up, we are going to have a long day.");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [showNameDialog, introStep]);

  useEffect(() => {
    if (!isExecuting || execIndex === null || execIndex >= program.length) {
      if (isExecuting && execIndex === program.length) {
        setIsExecuting(false);
        if (robot.status === 'EXECUTING') {
           setRobot(prev => ({ ...prev, status: 'FAIL' }));
        }
      }
      return;
    }

    executionTimer.current = setTimeout(() => {
      executeCommand(execIndex, repeatCounter);
    }, 600);

    return () => {
      if (executionTimer.current) clearTimeout(executionTimer.current);
    };
  }, [isExecuting, execIndex, repeatCounter, executeCommand, program.length, robot.status]);

  useEffect(() => {
    setRobot({
      pos: level.startPos,
      dir: level.startDir,
      status: 'IDLE'
    });
    setProgram([]);
    setExecIndex(null);
    setIsExecuting(false);
    setRepeatCounter(0);
    setCrashIndex(null);
  }, [levelIndex, level]);

  useEffect(() => {
    if (robot.status === 'WIN') {
      gameSound.win();
    } else if (robot.status === 'CRASHED' || robot.status === 'FAIL') {
      gameSound.fail();
    }
  }, [robot.status]);

  return (
    <div className="h-screen bg-background text-foreground flex flex-col font-body overflow-hidden">
      {/* Agent Identification Dialog */}
      <Dialog open={showNameDialog} onOpenChange={setShowNameDialog}>
        <DialogContent className="sm:max-w-md bg-card border-white/10" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold uppercase tracking-tight flex items-center gap-2">
              <Terminal className="w-5 h-5 text-primary" />
              EOD Mission Briefing
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {introStep === 'WELCOME' ? (
                <span className="leading-relaxed block py-2">
                  You are the Explosive Ordnance Disposal technician for the bomb squad. 
                  Your job is to control the robot that diffuses the bomb. 
                  Buckle up, we are going to have a long day.
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Identify yourself, Agent. Calibration required.
                  {isSpeaking && <Volume2 className="w-4 h-4 text-primary animate-pulse" />}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          {introStep === 'NAME' && (
            <div className="flex items-center space-x-2 py-4">
              <div className="grid flex-1 gap-2">
                <Input
                  id="agent-name"
                  placeholder="Agent Name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleStartAgent()}
                  className="bg-white/5 border-white/10 h-12 text-lg font-bold"
                  autoFocus
                />
              </div>
            </div>
          )}

          <DialogFooter>
            {introStep === 'WELCOME' ? (
              <Button
                type="button"
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 uppercase tracking-widest flex items-center justify-center gap-2"
                onClick={handleToNameStep}
              >
                I'm Ready
                <ChevronRight className="w-5 h-5" />
              </Button>
            ) : (
              <Button
                type="button"
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 uppercase tracking-widest"
                onClick={handleStartAgent}
                disabled={!nameInput.trim()}
              >
                Begin Training
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <header className="border-b border-white/10 bg-card p-4 shrink-0">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center text-red-500">
              <Bomb className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight uppercase">EOD Unit Control</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Mission {level.id}: {level.name}</p>
            </div>
          </div>

          <div className="flex gap-4 items-center">
             <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full">
               <User className="w-3 h-3 text-primary" />
               <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">Agent:</span>
               <span className="text-[10px] font-bold uppercase tracking-tighter text-primary">{agentName || 'Initializing...'}</span>
               {isSpeaking && <Volume2 className="w-3 h-3 text-primary animate-pulse ml-1" />}
             </div>
             
             <div className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-full flex items-center gap-2">
               <ShieldAlert className="w-3 h-3 text-red-500 fill-red-500" />
               <span className="text-[10px] font-bold text-red-500 uppercase">Mission Active</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 grid md:grid-cols-[280px,1fr,320px] gap-6 items-start overflow-hidden">
        <aside className="h-full overflow-y-auto pr-2 scrollbar-hide">
          <ModulePicker 
            onAddCommand={handleAddCommand}
            isExecuting={isExecuting || execIndex !== null}
            availableCommands={level.availableCommands}
          />
        </aside>

        <div className="flex flex-col gap-6 h-full overflow-y-auto px-2 scrollbar-hide">
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10 shrink-0">
            <div className="max-w-[70%]">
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
          
          <div className="relative group shrink-0">
            <GridMap level={level} robot={robot} />
            
            {/* Start Mission Overlay */}
            {showStartOverlay && (
              <div className="absolute inset-0 bg-green-500/10 backdrop-blur-md rounded-xl flex items-center justify-center animate-in fade-in zoom-in duration-500 z-50">
                <div className="bg-card border-2 border-green-500/50 p-8 rounded-2xl shadow-2xl text-center space-y-4 max-w-sm">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-bold text-green-500 uppercase tracking-[0.3em]">Sector Uplink</span>
                    <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white">Mission {level.id} Begin</h2>
                  </div>
                  <div className="py-4 border-y border-white/10">
                    <h3 className="text-lg font-bold text-primary uppercase">{level.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{level.description}</p>
                  </div>
                  <button 
                    onClick={handleStartMission}
                    className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-lg flex items-center justify-center gap-3 uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    Begin Mission
                  </button>
                </div>
              </div>
            )}

            {/* Win Overlay */}
            {robot.status === 'WIN' && (
              <div className="absolute inset-0 bg-green-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center animate-in fade-in zoom-in duration-500 z-50">
                <div className="bg-card border-2 border-green-500 p-8 rounded-2xl shadow-2xl text-center space-y-4 max-w-sm">
                  <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white">Mission Success</h2>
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

            {/* Fail Overlay */}
            {(robot.status === 'CRASHED' || robot.status === 'FAIL') && (
              <div className="absolute inset-0 bg-red-500/20 backdrop-blur-sm rounded-xl flex items-center justify-center animate-in fade-in zoom-in duration-500 z-50">
                <div className="bg-card border-2 border-red-500 p-8 rounded-2xl shadow-2xl text-center space-y-4 max-w-sm">
                  <h2 className="text-3xl font-black uppercase italic tracking-tighter text-white">Mission Failed</h2>
                  <p className="text-sm text-muted-foreground font-medium">
                    {robot.status === 'CRASHED' 
                      ? "Unit destroyed. Terminal damage sustained." 
                      : "Sequence incomplete. Objective not neutralized."}
                  </p>
                  <button 
                    onClick={() => resetRobot(true)}
                    className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 shrink-0">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Mission Log</h3>
            <div className="space-y-2 font-code text-[11px] leading-relaxed">
              <p className="text-primary flex gap-4"><span className="opacity-40">--:--:--</span> [INFO] Sector {level.id} Readiness: 100%</p>
              <p className="text-white/60 flex gap-4"><span className="opacity-40">--:--:--</span> [OK] Memory: {level.maxOps} Available Slots</p>
              {crashIndex !== null && (
                <p className="text-red-500 flex gap-4"><span className="opacity-40">--:--:--</span> [ERROR] Fatal crash at Step {crashIndex + 1}. Check module path.</p>
              )}
              {robot.status === 'WIN' && (
                <p className="text-green-500 flex gap-4"><span className="opacity-40">--:--:--</span> [SUCCESS] Target disarmed. Sector secure.</p>
              )}
              {(isExecuting || execIndex !== null) && robot.status === 'EXECUTING' && (
                <p className="text-white/40 flex gap-4 animate-pulse">
                  <span className="opacity-40">--:--:--</span> [RUN] Step {execIndex! + 1}: Executing...
                </p>
              )}
            </div>
          </div>
        </div>

        <aside className="h-full overflow-hidden">
          <ProgramLoop 
            program={program}
            execIndex={execIndex}
            isExecuting={isExecuting}
            crashIndex={crashIndex}
            onRemoveCommand={handleRemoveCommand}
            onClear={handleClear}
            onRun={handleRun}
            onReset={() => resetRobot(false)}
            maxOps={level.maxOps}
            repeatCounter={repeatCounter}
          />
        </aside>
      </main>

      <footer className="p-4 border-t border-white/5 bg-black/20 shrink-0">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
          <div>EOD Unit // Control // Sector {level.id}</div>
          <div className="flex gap-4">
            <span>Uplink: Synchronized</span>
            <span>Agent: {agentName || '---'}</span>
          </div>
        </div>
      </footer>
      <Toaster />
    </div>
  );
}
