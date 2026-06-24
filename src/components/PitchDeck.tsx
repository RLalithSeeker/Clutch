import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Box, CheckCircle2, Target, BarChart3, ShieldAlert, Cpu } from 'lucide-react';

interface PitchDeckProps {
  onEnterApp: () => void;
}

export function PitchDeck({ onEnterApp }: PitchDeckProps) {
  const [activeTab, setActiveTab] = useState<'pitch' | 'market' | 'robustness'>('pitch');

  return (
    <div className="flex flex-col h-[100dvh] bg-bloom-darker overflow-y-auto hide-scrollbar text-white relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-bloom-accent opacity-20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#cea273] opacity-10 blur-[120px] rounded-full pointer-events-none" />

      <header className="px-6 sm:px-12 py-8 flex items-center justify-between relative z-10 w-full max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-bloom-accent flex items-center justify-center shadow-lg font-bold text-xl tracking-tighter">
            C
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Clutch</h1>
        </div>
        <button 
          onClick={onEnterApp}
          className="px-6 py-2.5 rounded-full bg-white text-bloom-darker hover:bg-bloom-bg font-bold tracking-wide text-sm transition-all hover:scale-105 active:scale-95 shadow-xl flex items-center gap-2 group"
        >
          Launch Prototype
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-12 py-10 relative z-10 flex flex-col pt-12 sm:pt-20">
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl font-sans"
        >
          <div className="inline-flex items-center space-x-2 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur-sm border border-white/10 mb-8">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs uppercase font-bold tracking-widest text-[#fcedd3]">Hackathon Submission</span>
          </div>

          <h2 className="text-5xl sm:text-7xl font-bold tracking-tight text-white leading-tight mb-8">
            The AI that does the <span className="text-bloom-accent">first 80%</span> of the task for you.
          </h2>
          <p className="text-xl sm:text-2xl text-bloom-muted font-medium max-w-3xl leading-relaxed mb-12">
            Other apps remind you until you're numb. Clutch escalates intervention as your deadline closes, autonomously converting the blank page into a first draft so you actually ship.
          </p>

          <div className="flex flex-wrap gap-4 mb-20">
            <button 
              onClick={() => setActiveTab('pitch')}
              className={`px-6 py-3 rounded-2xl font-bold text-sm tracking-wide transition-all ${activeTab === 'pitch' ? 'bg-bloom-accent text-white' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
            >
              Core Thesis
            </button>
            <button 
              onClick={() => setActiveTab('market')}
              className={`px-6 py-3 rounded-2xl font-bold text-sm tracking-wide transition-all ${activeTab === 'market' ? 'bg-bloom-accent text-white' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
            >
              Market & Competitors
            </button>
            <button 
              onClick={() => setActiveTab('robustness')}
              className={`px-6 py-3 rounded-2xl font-bold text-sm tracking-wide transition-all ${activeTab === 'robustness' ? 'bg-bloom-accent text-white' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}
            >
              Product Robustness
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'pitch' && (
              <motion.div
                key="pitch"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <Cpu className="w-8 h-8 text-[#cea273] mb-6" />
                  <h3 className="text-xl font-bold mb-4">Paul Graham Pressure-Test</h3>
                  <p className="text-[#a09eb0] leading-relaxed mb-6">
                    <strong>Core Assumption:</strong> People miss deadlines from activation energy and overwhelm, not from lack of reminders. If an AI removes the "blank page" barrier, users cross the finish line.
                  </p>
                  <p className="text-[#a09eb0] leading-relaxed">
                    <strong>Real Pain:</strong> A missed assignment = grade, missed bill = fee, missed interview = a job. Nice-to-have for the calm; life-saver for the last-minute crowd.
                  </p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <Target className="w-8 h-8 text-bloom-accent mb-6" />
                  <h3 className="text-xl font-bold mb-4">The Moat (Not Just AI)</h3>
                  <ul className="space-y-4 text-[#a09eb0]">
                    <li className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                      <span><strong>Behavioral Escalation:</strong> Maps your "panic score" to intervene precisely right before you fail.</span>
                    </li>
                    <li className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                      <span><strong>Proactive Multi-channel:</strong> Intercepts on Telegram/Voice before you even open the app.</span>
                    </li>
                    <li className="flex gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                      <span><strong>Students-first:</strong> High density distribution wedge built on local-first privacy.</span>
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}

            {activeTab === 'market' && (
              <motion.div
                key="market"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <BarChart3 className="w-8 h-8 text-[#cea273] mb-6" />
                  <h3 className="text-xl font-bold mb-4">Market Sizing</h3>
                  <ul className="space-y-4 text-[#a09eb0]">
                    <li className="border-b border-white/10 pb-4">
                      <div className="font-bold text-white mb-1">TAM ($100B+)</div>
                      Global productivity software market.
                    </li>
                    <li className="border-b border-white/10 pb-4">
                      <div className="font-bold text-white mb-1">SAM</div>
                      AI task/assistant tools for individuals & small teams.
                    </li>
                    <li>
                      <div className="font-bold text-white mb-1">SOM (Beachhead: India)</div>
                      40M+ college students with acute deadline pain. Same channels as existing ed-tech/bootcamp pipelines.
                    </li>
                  </ul>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <Box className="w-8 h-8 text-bloom-accent mb-6" />
                  <h3 className="text-xl font-bold mb-4">Competitor Matrix</h3>
                  <p className="text-[#a09eb0] leading-relaxed mb-6">
                    Motion, Reclaim.ai, Notion AI, Todoist AI... They all SCHEDULE and ORGANIZE. None autonomously DRAFT tasks, nor do they escalate intervention based on real-time slip rates.
                  </p>
                  <div className="bg-black/20 rounded-2xl p-6 border border-white/5">
                    <p className="text-white font-medium italic">
                      "Clutch's wedge = doing the work + deadline pressure. That's the differentiation."
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'robustness' && (
              <motion.div
                key="robustness"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm"
              >
                <ShieldAlert className="w-8 h-8 text-red-400 mb-6" />
                <h3 className="text-xl font-bold mb-4">Real Environment Failsafes</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                  <div>
                    <h4 className="text-white font-bold mb-2">Hallucinated Tasks</h4>
                    <p className="text-[#a09eb0] text-sm">ALWAYS human-in-the-loop "review before send". No auto-send without whitelist.</p>
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-2">Notification Fatigue</h4>
                    <p className="text-[#a09eb0] text-sm">Escalation is earned & tunable. Quiet hours enforced. Only top tier importance reaches Rescue Mode.</p>
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-2">OAuth Friction</h4>
                    <p className="text-[#a09eb0] text-sm">Starts with plain text context dump & manual entry. Progressive onboarding of Calendar and Auth.</p>
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-2">Privacy & Sensitivity</h4>
                    <p className="text-[#a09eb0] text-sm">Local-first first iteration. On-device storage for high-priority user trust.</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}
