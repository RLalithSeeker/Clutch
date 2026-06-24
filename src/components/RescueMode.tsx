import React, { useEffect, useState } from 'react';
import { Task } from '../types';
import { Check, Sparkles } from 'lucide-react';
import { formatTimeLeft } from '../utils';
import { motion } from 'motion/react';

interface RescueModeProps {
  task: Task;
  onExit: () => void;
  onMarkDone: () => void;
}

export function RescueMode({ task, onExit, onMarkDone }: RescueModeProps) {
  const [draft, setDraft] = useState(task.draft);
  const [isDrafting, setIsDrafting] = useState(!task.draft);

  useEffect(() => {
    if (!task.draft) {
      // Auto-draft if none exists
      setIsDrafting(true);
      fetch('/api/draftDeliverable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: task.title, notes: task.notes, deadline: task.deadline })
      })
      .then(r => r.json())
      .then(d => {
         if (d.error) throw new Error(d.error);
         setDraft(d.result);
      })
      .catch(e => {
         console.error(e);
         setDraft("Couldn't reach the AI — add it manually for now.");
      })
      .finally(() => setIsDrafting(false));
    }
  }, [task.draft, task.title, task.notes, task.deadline]);

  const nextAction = task.microSteps?.find(s => !s.done)?.text || `Start: ${task.title}`;

  return (
    <motion.div 
      initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.96 }}
      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)', scale: 1.04 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-bloom-dark text-slate-100 flex flex-col p-6 sm:p-12 relative overflow-hidden"
    >
      
      <div className="absolute top-8 left-1/2 -translate-x-1/2 max-w-sm w-full text-center space-y-1">
        <p className="text-bloom-card/60 font-semibold tracking-widest text-xs uppercase">Deadline Dropdown</p>
        <p className="text-3xl sm:text-4xl font-normal tracking-tight text-white">{formatTimeLeft(task.deadline)}</p>
      </div>

      <button onClick={onExit} className="absolute top-8 right-8 text-sm font-medium text-bloom-card/60 hover:text-white transition">
        Exit Rescue
      </button>

      <div className="max-w-4xl w-full mx-auto mt-32 sm:mt-40 space-y-8 flex-1 flex flex-col">
        <div className="text-center space-y-3 px-4">
          <p className="text-bloom-accent font-bold uppercase tracking-widest text-sm">Focus on this single action</p>
          <h1 className="text-4xl sm:text-6xl font-medium tracking-tight leading-tight text-white">
            {nextAction}
          </h1>
        </div>
        
        <div className="bg-bloom-darker border border-white/5 p-6 sm:p-10 rounded-[2.5rem] relative flex-1 min-h-[300px] flex flex-col shadow-2xl backdrop-blur-xl">
          <div className="absolute -top-4 left-10 px-4 py-1.5 bg-bloom-accent text-xs font-bold rounded-full uppercase shadow-lg shadow-bloom-accent/30 text-white inline-flex items-center tracking-wider">
            <Sparkles className="w-3.5 h-3.5 mr-1.5 -mt-0.5" />
            AI Draft Generated
          </div>
          
          <div className="flex-1 relative mt-4">
            {isDrafting ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 gap-5">
                <div className="w-10 h-10 border-[3px] border-bloom-accent/30 border-t-bloom-accent rounded-full animate-spin" />
                <p className="text-sm font-medium tracking-widest animate-pulse uppercase">Drafting your lifeline...</p>
              </div>
            ) : (
              <textarea 
                value={draft}
                onChange={e => setDraft(e.target.value)}
                className="w-full h-full bg-transparent resize-none focus:outline-none text-base sm:text-lg leading-relaxed font-sans placeholder:text-white/20 hide-scrollbar"
                placeholder="Write your work here..."
              />
            )}
          </div>
        </div>

        <div className="flex justify-center pb-8 pt-4">
          <button 
            onClick={onMarkDone}
            className="w-full sm:w-auto px-16 bg-white text-bloom-dark font-medium text-lg leading-none py-6 rounded-full hover:bg-bloom-card transition-colors shadow-2xl shadow-white/10 active:scale-95 flex items-center justify-center gap-3 group"
          >
            <Check className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="pt-0.5">I DID IT</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
