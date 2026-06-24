import React, { useState } from 'react';
import { Task } from '../types';
import { ArrowLeft, Loader2, Sparkles, CheckSquare, Copy, Send, Stethoscope, BrainCircuit, Trash2 } from 'lucide-react';
import { formatTimeLeft, computePanic, getPanicLevel, getPanicColorClasses } from '../utils';
import { PanicRing } from './PanicRing';

interface TaskDetailProps {
  task: Task;
  profileSlipRate: number;
  onBack: () => void;
  onUpdate: (updates: Partial<Task>) => void;
  onEnterRescue: () => void;
  onDelete: () => void;
  onShowToast: (msg: string) => void;
}

export function TaskDetail({ task, profileSlipRate, onBack, onUpdate, onEnterRescue, onDelete, onShowToast }: TaskDetailProps) {
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);

  const panic = computePanic(task, profileSlipRate);
  const levelText = getPanicLevel(panic);
  const colors = getPanicColorClasses(levelText);


  const handleBreakdown = async () => {
    setIsBreakingDown(true);
    try {
      const res = await fetch('/api/breakDownTask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: task.title, notes: task.notes, effortMins: task.effortMins, deadline: task.deadline })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const parsedText = data.result;
      const parsedMatches = parsedText.match(/```json\n([\s\S]*?)\n```/) || [null, parsedText];
      let jsonObj;
      try {
        jsonObj = JSON.parse(parsedMatches[1] || parsedText);
      } catch(e) {
        jsonObj = JSON.parse(parsedText);
      }
      
      const steps = jsonObj.steps.map((s: any) => ({ ...s, done: false }));
      onUpdate({ microSteps: steps });
    } catch (e: any) {
      console.error(e);
      // Soft fail instead of alert
      onShowToast("AI breakdown failed. You can add steps manually.");
      onUpdate({ microSteps: [{ text: "Couldn't reach the AI — add manual steps", minutes: 5, done: false }] });
    } finally {
      setIsBreakingDown(false);
    }
  };

  const handleDrafting = async () => {
    setIsDrafting(true);
    try {
      const res = await fetch('/api/draftDeliverable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: task.title, notes: task.notes, deadline: task.deadline })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      onUpdate({ draft: data.result });
    } catch (e: any) {
      console.error(e);
      // Soft fail instead of alert
      onShowToast("AI drafting failed. Please type it manually.");
      onUpdate({ draft: "Couldn't reach the AI — add it manually for now.\n\n" + (e.message || "") });
    } finally {
      setIsDrafting(false);
    }
  };

  const toggleStep = (idx: number) => {
    if (!task.microSteps) return;
    const steps = [...task.microSteps];
    steps[idx].done = !steps[idx].done;
    
    const doneCount = steps.filter(s => s.done).length;
    onUpdate({ microSteps: steps, progress: doneCount / steps.length });
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-bloom-bg relative z-0 overflow-y-auto">
      <header className="px-5 sm:px-8 py-6 w-full max-w-4xl mx-auto flex items-center justify-between sticky top-0 bg-transparent z-50">
        <button onClick={onBack} className="p-3 -ml-3 text-bloom-muted hover:text-bloom-dark rounded-full transition-colors flex items-center gap-2 group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-semibold uppercase tracking-widest hidden sm:block">Back</span>
        </button>
      </header>
      
      <div className="flex-1 px-4 sm:px-8 py-4 w-full max-w-4xl mx-auto space-y-10 pb-32">
        <div className="px-2">
          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-bloom-text mb-4 leading-tight">
            {task.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-bloom-muted font-medium tracking-wide">
            <span>{formatTimeLeft(task.deadline)}</span>
            <span>&bull;</span>
            <span>{task.effortMins}m est</span>
            <span>&bull;</span>
            <span className="flex items-center gap-1">
              {[1,2,3,4,5].map(star => (
                <span key={star} className={`text-xl leading-none ${star <= task.importance ? 'text-amber-500 hover:scale-110 cursor-pointer transition' : 'text-slate-300'} drop-shadow-sm`}>★</span>
              ))}
            </span>
          </div>
        </div>

        {task.notes && (
          <div className="text-bloom-dark/80 text-[15px] leading-relaxed p-6 bg-white border border-slate-200/50 rounded-3xl shadow-sm">
            {task.notes}
          </div>
        )}

        <div className={`p-8 rounded-[2.5rem] flex flex-col sm:flex-row items-center sm:items-start gap-8 shadow-sm ${
          levelText === 'RESCUE' || levelText === 'ASSIST' 
          ? 'bg-bloom-dark text-white ring-1 ring-white/10' 
          : 'bg-white text-bloom-text border border-white'
        }`}>
          <div className="shrink-0 flex flex-col items-center">
            <PanicRing panic={panic} colorClass={colors.text} size={112} />
          </div>
          <div className="flex-1 text-center sm:text-left space-y-3 pt-2">
            <h2 className={`text-2xl font-medium tracking-tight ${levelText === 'RESCUE' || levelText === 'ASSIST' ? 'text-white' : 'text-bloom-dark'}`}>
              {levelText}
            </h2>
            <p className={`leading-relaxed text-[15px] ${levelText === 'RESCUE' || levelText === 'ASSIST' ? 'text-bloom-card/80' : 'text-bloom-muted'}`}>
              {levelText === 'RESCUE' ? 'Critical — drop everything. It is time to finish this right now.' :
               levelText === 'ASSIST' ? 'We are getting close. Let the AI do a heavy lift for you.' :
               levelText === 'PLAN' ? 'Don\'t let this pile up. Break it down into micro-steps.' :
               levelText === 'NUDGE' ? 'Best to start soon. Give yourself a relaxed head start.' :
               'All good. You have plenty of runway.'
              }
            </p>
            
            {/* Psychological Layer */}
            {(levelText === 'CHILL' || levelText === 'NUDGE') && (
              <div className="mt-4 bg-blue-50/50 border border-blue-100/60 rounded-2xl p-4 flex items-start gap-3">
                <Stethoscope className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-blue-900 mb-1">Momentum Shield Active</h4>
                  <p className="text-xs text-blue-700 leading-relaxed font-medium">
                    You have high activation energy right now. Doing just 5 minutes today pre-trains your brain out of the "blank page" panic loop later.
                  </p>
                </div>
              </div>
            )}
            {(levelText === 'PLAN') && (
              <div className="mt-4 bg-amber-50/50 border border-amber-100/60 rounded-2xl p-4 flex items-start gap-3">
                <BrainCircuit className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-amber-900 mb-1">Cognitive Offload</h4>
                  <p className="text-xs text-amber-700 leading-relaxed font-medium">
                    Break it down now. Your brain will subconsciously solve the individual steps via the Zeigarnik effect before the deadline hits.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 px-2">
          <div className="flex items-center justify-between text-sm font-bold text-bloom-muted uppercase tracking-widest px-2">
            <span>Overall Progress</span>
            <span className="text-bloom-dark">{Math.round(task.progress * 100)}%</span>
          </div>
          <div className="relative group">
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={task.progress} 
              onChange={e => onUpdate({ progress: parseFloat(e.target.value) })}
              className="w-full h-3 bg-slate-200/80 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-bloom-accent/20
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-bloom-accent [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:transition-transform group-hover:[&::-webkit-slider-thumb]:scale-110"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button 
            onClick={handleBreakdown}
            disabled={isBreakingDown}
            className="flex-1 flex items-center justify-center gap-3 bg-white hover:bg-bloom-card text-bloom-dark border border-slate-200/60 shadow-sm px-4 py-5 rounded-[2rem] font-bold tracking-widest text-xs uppercase transition-all disabled:opacity-50 hover:-translate-y-1"
          >
            {isBreakingDown ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckSquare className="w-5 h-5" />}
            Break it down
          </button>

          <button 
            onClick={handleDrafting}
            disabled={isDrafting}
            className="flex-1 flex items-center justify-center gap-3 bg-bloom-accent hover:bg-[#4E6FAD] text-white shadow-md shadow-bloom-accent/20 px-4 py-5 rounded-[2rem] font-bold tracking-widest text-xs uppercase transition-all disabled:opacity-50 hover:-translate-y-1"
          >
            {isDrafting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            Do it for me
          </button>
        </div>

        {task.microSteps && task.microSteps.length > 0 && (
          <div className="space-y-4 pt-4">
            <h3 className="font-bold tracking-widest uppercase text-xs text-bloom-muted px-2">Micro-Steps</h3>
            <div className="space-y-3">
              {task.microSteps.map((step, idx) => (
                <label key={idx} className={`flex items-start gap-4 p-5 rounded-[1.5rem] cursor-pointer transition border border-white/50 ${step.done ? 'bg-bloom-bg/50 text-bloom-muted opacity-60' : 'bg-white hover:bg-bloom-card/20 shadow-sm'}`}>
                  <input type="checkbox" checked={step.done} onChange={() => toggleStep(idx)} className="mt-0.5 w-6 h-6 rounded-md border-slate-300 text-bloom-accent focus:ring-0 bg-white shadow-sm cursor-pointer" />
                  <div className="flex-1 pt-0.5">
                    <p className={`text-[15px] font-medium leading-snug ${step.done ? 'line-through text-bloom-muted' : 'text-bloom-dark'}`}>{step.text}</p>
                    <p className={`text-xs font-mono mt-1.5 ${step.done ? '' : 'text-bloom-accent font-bold'}`}>{step.minutes}m</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {task.draft && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="font-bold tracking-widest uppercase text-xs text-bloom-accent gap-2 flex items-center">
                <Sparkles className="w-4 h-4 text-bloom-accent" /> AI Draft
              </h3>
              <div className="flex gap-2">
                <button onClick={() => navigator.clipboard.writeText(task.draft || '')} className="p-2.5 bg-white hover:bg-slate-100 rounded-xl text-bloom-muted hover:text-bloom-dark transition shadow-sm border border-slate-200/50" title="Copy">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea 
              value={task.draft}
              onChange={e => onUpdate({ draft: e.target.value })}
              className="w-full h-80 p-6 bg-white border border-slate-200/50 shadow-inner rounded-3xl text-[15px] focus:ring-4 focus:ring-bloom-accent/20 focus:border-transparent outline-none resize-none leading-relaxed italic text-bloom-text hide-scrollbar"
            />
          </div>
        )}

        <div className="pt-8 flex flex-col items-center gap-6 pb-12">
          <button 
            onClick={onEnterRescue}
            className="text-bloom-muted hover:text-bloom-dark font-bold tracking-widest text-xs uppercase underline underline-offset-8 decoration-slate-300 hover:decoration-bloom-dark transition"
          >
            Enter Rescue Mode
          </button>
          <button 
            onClick={() => {
              if (window.confirm("Are you sure you want to delete this task?")) {
                onDelete();
              }
            }}
            className="flex items-center gap-2 text-red-400 hover:text-red-500 font-bold tracking-widest text-xs uppercase transition"
          >
            <Trash2 className="w-4 h-4" />
            Delete Task
          </button>
        </div>
      </div>
    </div>
  );
}
