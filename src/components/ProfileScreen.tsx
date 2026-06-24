import React from 'react';
import { motion } from 'motion/react';
import { User, Cpu, Shield, ArrowLeft, BrainCircuit } from 'lucide-react';

interface ProfileScreenProps {
  onBack: () => void;
  slipRate: number;
  persona?: 'Tough Love' | 'Cheerleader' | 'Chill Friend' | 'Helpful Assistant';
  onUpdatePersona: (persona: 'Tough Love' | 'Cheerleader' | 'Chill Friend' | 'Helpful Assistant') => void;
}

export function ProfileScreen({ onBack, slipRate, persona, onUpdatePersona }: ProfileScreenProps) {
  return (
    <div className="flex flex-col h-[100dvh] bg-bloom-bg relative z-0 overflow-y-auto hide-scrollbar">
      <header className="px-5 sm:px-8 py-6 w-full max-w-4xl mx-auto flex items-center justify-between sticky top-0 bg-transparent z-50">
        <button onClick={onBack} className="p-3 bg-white/50 backdrop-blur-md rounded-2xl shadow-sm text-bloom-dark hover:bg-white transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="text-xl font-bold tracking-tight text-bloom-text">Profile & Learning</span>
        <div className="w-12" /> {/* Spacer */}
      </header>

      <main className="flex-1 px-4 sm:px-8 py-4 pb-24 w-full max-w-4xl mx-auto flex flex-col space-y-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200/50 flex flex-col items-center justify-center text-center space-y-4"
        >
          <div className="w-20 h-20 bg-bloom-dark text-[#cea273] rounded-full flex items-center justify-center mb-2 shadow-lg">
            <User className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-bloom-dark">Student Sandbox</h2>
            <p className="text-bloom-muted font-medium mt-1">Hackathon Demo Mode</p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#102a6b] to-[#015185] rounded-[2.5rem] p-8 shadow-xl text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-bloom-accent opacity-20 blur-[80px] rounded-full pointer-events-none" />
          
          <div className="flex items-center gap-4 mb-6 relative z-10">
            <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20">
              <BrainCircuit className="w-6 h-6 text-[#fcedd3]" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Adaptive Intelligence</h3>
              <p className="text-blue-200 text-sm">Clutch evolves with you.</p>
            </div>
          </div>
          
          <div className="space-y-4 relative z-10">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-[#cea273] tracking-wider uppercase text-xs">Calculated Panic Threshold</span>
                <span className="font-medium text-white">{(slipRate * 100).toFixed(0)}%</span>
              </div>
              <p className="text-sm text-blue-100 leading-relaxed">
                We track your completion history. If you historically finish assignments 12 hours before deadlines, we consider 12 hours the baseline. When you slip past your personal baseline, we escalate.
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-[#cea273] tracking-wider uppercase text-xs">Self-Tuning Voice Profiler</span>
                <span className="bg-green-400 text-[#015185] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Active</span>
              </div>
              <p className="text-sm text-blue-100 leading-relaxed">
                As you edit auto-generated drafts, the local model dynamically updates a personalized persona prompt. Over time, Clutch learns your writing tone, formatting preferences, and vocabulary.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200/50"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-bloom-bg rounded-xl flex items-center justify-center text-bloom-dark">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-bloom-dark">Companion Persona</h3>
              <p className="text-bloom-muted text-sm">Choose how Clutch talks to you.</p>
            </div>
          </div>
          
          <select 
            value={persona || 'Helpful Assistant'}
            onChange={e => onUpdatePersona(e.target.value as any)}
            className="w-full bg-slate-50 border border-slate-200 text-bloom-dark font-medium rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-bloom-dark"
          >
            <option value="Helpful Assistant">Helpful Assistant (Default)</option>
            <option value="Tough Love">Tough Love (Aggressive Push)</option>
            <option value="Cheerleader">Cheerleader (High Positivity)</option>
            <option value="Chill Friend">Chill Friend (Relaxed)</option>
          </select>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200/50"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-bloom-bg rounded-xl flex items-center justify-center text-bloom-dark">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-bloom-dark">Ecosystem Connect</h3>
              <p className="text-bloom-muted text-sm">Drop your workflow here.</p>
            </div>
          </div>
          
          <div className="space-y-3">
            {[
              { name: 'Google Calendar', status: 'Connected', desc: 'Syncs deadlines & availability' },
              { name: 'Notion', status: 'Connect', desc: 'Imports pages as Context' },
              { name: 'Todoist', status: 'Connect', desc: 'Ingests raw tasks to Triage' }
            ].map((app, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-bloom-muted/30 transition-colors bg-slate-50/50">
                <div>
                  <h4 className="font-bold text-bloom-dark">{app.name}</h4>
                  <p className="text-xs text-bloom-muted font-medium mt-0.5">{app.desc}</p>
                </div>
                <button className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all ${app.status === 'Connected' ? 'bg-green-100 text-green-700' : 'bg-bloom-dark text-white hover:bg-slate-800'}`}>
                  {app.status}
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200/50"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-bloom-bg rounded-xl flex items-center justify-center text-bloom-dark">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-bloom-dark">Privacy & Processing</h3>
          </div>
          <div className="space-y-4 text-bloom-muted text-sm leading-relaxed font-medium">
            <p>
              Your tasks and personal context are encrypted on-device.
              Our behavioral engine processes your "slip rate" locally, ensuring 
              your focus analytics remain entirely private.
            </p>
            <p>
              When a draft is required, content generation is routed securely via our 
              model backend. We do not store your drafts or inputs for training.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
