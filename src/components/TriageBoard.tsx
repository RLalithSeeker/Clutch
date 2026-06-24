import React, { useState, useEffect } from 'react';
import { Task, Profile } from '../types';
import { TaskCard } from './TaskCard';
import { computePanic } from '../utils';
import { Plus, Home, Target, User, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface TriageBoardProps {
  tasks: Task[];
  profile: Profile;
  onTaskClick: (task: Task) => void;
  onNewTaskClick: () => void;
  onFocusClick: () => void;
  onHomeClick: () => void;
  onProfileClick: () => void;
}

export function TriageBoard({ tasks, profile, onTaskClick, onNewTaskClick, onFocusClick, onHomeClick, onProfileClick }: TriageBoardProps) {
  const [tick, setTick] = useState(0);

  // Re-render every 15s to update panic scores live
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 15000);
    return () => clearInterval(interval);
  }, []);

  // Sort tasks by panic score DESC
  const sortedTasks = [...tasks].sort((a, b) => {
    return computePanic(b, profile.slipRate) - computePanic(a, profile.slipRate);
  });

  return (
    <motion.div 
      initial={{ opacity: 0, filter: 'blur(8px)', scale: 0.98 }}
      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
      exit={{ opacity: 0, filter: 'blur(8px)', scale: 1.02 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col h-[100dvh] overflow-hidden bg-bloom-bg relative z-0"
    >
      <div className="relative pt-12 pb-14 sm:pt-16 sm:pb-20 overflow-hidden bg-gradient-to-br from-[#102a6b] via-[#015185] to-[#102a6b] rounded-b-[2.5rem] shadow-xl z-10 shrink-0">
        <div className="absolute top-0 right-[-10%] w-96 h-96 bg-[#cea273] opacity-30 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-20%] left-[-10%] w-80 h-80 bg-[#fcedd3] opacity-20 blur-[80px] rounded-full pointer-events-none" />
        
        <header className="px-5 sm:px-8 relative z-10 flex items-center justify-between max-w-4xl mx-auto w-full">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-[1.25rem] bg-white/10 backdrop-blur-md flex items-center justify-center shadow-lg border border-white/20 transform rotate-[-4deg] transition-transform hover:rotate-0">
              <Sparkles className="w-7 h-7 text-[#fcedd3]" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white/95">Do this next</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block bg-black/20 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/10">
              <p className="text-[11px] font-bold text-[#cea273] uppercase tracking-widest">Slip Rate</p>
              <p className="text-base font-medium text-white mt-0.5">{(profile.slipRate * 100).toFixed(0)}%</p>
            </div>
          </div>
        </header>
      </div>
      
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 pb-32 space-y-5 max-w-4xl mx-auto w-full hide-scrollbar -mt-6">
        {sortedTasks.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full flex flex-col items-center justify-center text-center text-bloom-text space-y-6 max-w-md mx-auto py-10"
          >
            <div className="w-28 h-28 rounded-[2.5rem] bg-gradient-to-br from-[#DFE1F0] to-[#EAE8F2] flex items-center justify-center shadow-sm border border-white/60">
              <span className="text-5xl hover:scale-110 transition-transform cursor-default">🌱</span>
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl sm:text-3xl font-medium text-bloom-dark tracking-tight">Your mind is clear.</h3>
              <p className="text-bloom-muted text-lg">Dump your thoughts below. We'll handle the rest.</p>
            </div>
            <div className="bg-white rounded-[2rem] p-8 border border-white w-full text-left shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-bloom-muted mb-5">Try saying:</p>
              <ul className="text-sm text-bloom-dark space-y-4 font-medium">
                <li className="flex gap-3 items-start"><span className="text-bloom-accent text-lg leading-none">◆</span> "I need to prep the client deck by 3pm tomorrow"</li>
                <li className="flex gap-3 items-start"><span className="text-bloom-accent text-lg leading-none">◆</span> "Review pull requests before end of day, about 30m"</li>
              </ul>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
            className="space-y-5"
          >
            {sortedTasks.map((t, idx) => (
              <motion.div 
                key={t.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
                }}
              >
                <TaskCard 
                  task={t} 
                  profileSlipRate={profile.slipRate} 
                  onClick={() => onTaskClick(t)} 
                  isTop={idx === 0}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* FAB */}
      <div className="fixed bottom-24 right-5 sm:right-auto sm:left-1/2 sm:ml-[110px] pointer-events-none z-40">
        <button 
          onClick={onNewTaskClick}
          className="pointer-events-auto flex items-center justify-center w-16 h-16 bg-bloom-dark hover:bg-bloom-darker text-white rounded-[1.5rem] rotate-3 hover:rotate-0 shadow-xl shadow-bloom-dark/30 transition-all active:scale-95"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 h-20 bg-white/70 backdrop-blur-2xl border-t border-slate-200/60 flex items-center justify-center gap-12 sm:gap-24 px-6 pb-safe z-50">
        <button onClick={onHomeClick} className="flex flex-col items-center gap-1.5 p-3 text-bloom-dark transition group">
          <Home className="w-6 h-6 group-hover:-translate-y-0.5 transition-transform" />
          <span className="text-[11px] font-medium tracking-wide">Home</span>
        </button>
        <button onClick={onFocusClick} className="flex flex-col items-center gap-1.5 p-3 text-bloom-muted hover:text-bloom-dark transition group">
          <Target className="w-6 h-6 group-hover:-translate-y-0.5 transition-transform" />
          <span className="text-[11px] font-medium tracking-wide">Focus</span>
        </button>
        <button onClick={onProfileClick} className="flex flex-col items-center gap-1.5 p-3 text-bloom-muted hover:text-bloom-dark transition group">
          <User className="w-6 h-6 group-hover:-translate-y-0.5 transition-transform" />
          <span className="text-[11px] font-medium tracking-wide">Profile</span>
        </button>
      </div>
    </motion.div>
  );
}
