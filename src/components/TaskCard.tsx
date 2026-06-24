import React from 'react';
import { Task } from '../types';
import { computePanic, getPanicLevel, getPanicColorClasses, formatTimeLeft } from '../utils';
import { PanicRing } from './PanicRing';
import { Clock, Battery, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface TaskCardProps {
  task: Task;
  profileSlipRate: number;
  onClick: () => void;
  isTop?: boolean;
}

export function TaskCard({ task, profileSlipRate, onClick, isTop }: TaskCardProps) {
  const panic = computePanic(task, profileSlipRate);
  const level = getPanicLevel(panic);
  const colors = getPanicColorClasses(level);
  
  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden cursor-pointer rounded-3xl p-5 sm:p-6 transition-all hover:-translate-y-1 ${
        isTop 
          ? 'bg-bloom-dark text-white shadow-xl shadow-bloom-dark/20 border border-bloom-darker/50' 
          : 'bg-white border border-slate-200/60 shadow-sm hover:shadow-md'
      }`}
    >
      <div className={`absolute -top-10 -right-10 w-40 h-40 blur-3xl -z-10 rounded-full opacity-10 ${colors.bg}`} />
      
      {isTop && (
        <div className="mb-4 inline-flex items-center space-x-2 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur-sm">
          <div className={`w-1.5 h-1.5 rounded-full bg-current ${colors.text} shadow-[0_0_8px_currentColor] animate-pulse`} />
          <span className="text-[10px] uppercase font-bold tracking-wider text-white">Do this next</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 space-y-1.5">
          <h3 className={`font-medium tracking-tight ${isTop ? 'text-2xl text-white' : 'text-lg text-bloom-dark'}`}>
            {task.title}
          </h3>
          <div className={`flex items-center gap-3 text-xs font-medium ${isTop ? 'text-bloom-card/80' : 'text-bloom-muted'}`}>
            <span>{formatTimeLeft(task.deadline)}</span>
            <span className="opacity-50">●</span>
            <span>{task.effortMins}m est</span>
          </div>

          {level === 'NUDGE' && (
            <div onClick={(e) => { e.stopPropagation(); onClick(); }} className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#015185] bg-blue-50/80 hover:bg-blue-100 px-3 py-1.5 rounded-full font-bold shadow-sm transition-colors border border-blue-200/50">
              <Sparkles className="w-3 h-3 text-[#cea273]" />
              <span>5-Min Momentum Start</span>
            </div>
          )}
          {level === 'PLAN' && (!task.microSteps || task.microSteps.length === 0) && (
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-amber-600 mt-3 font-bold bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200/50">
              <span>Break it down</span>
            </div>
          )}
          {level === 'ASSIST' && (
            <div onClick={(e) => { e.stopPropagation(); onClick(); }} className="mt-3 inline-flex items-center gap-1 text-xs text-white bg-bloom-accent hover:bg-[#4E6FAD] px-3 py-1.5 rounded-full font-semibold shadow-md transition-colors border border-white/20">
              <span>Do it for me</span>
            </div>
          )}

        </div>
        
        <div className="flex flex-col items-center shrink-0">
          <PanicRing panic={panic} colorClass={colors.text} size={isTop ? 64 : 48} />
          <span className={`text-[10px] mt-2 uppercase font-bold tracking-widest ${colors.text}`}>
            {level}
          </span>
        </div>
      </div>
    </div>
  );
}
