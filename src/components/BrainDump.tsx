import React, { useState } from 'react';
import { Mic, ArrowRight, Loader2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Task } from '../types';

interface BrainDumpProps {
  onCancel: () => void;
  onTasksAdded: (tasks: Task[]) => void;
  onShowToast: (msg: string) => void;
}

export function BrainDump({ onCancel, onTasksAdded, onShowToast }: BrainDumpProps) {
  const [text, setText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = React.useRef<any>(null);
  const shouldListenRef = React.useRef(false);

  const toggleListening = () => {
    if (isRecording) {
      shouldListenRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      setInterimText('');
      return;
    }

    shouldListenRef.current = true;
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support the Speech Recognition API. Please try using Chrome.");
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    
    let currentSessionText = '';

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      let interim = '';
      let finalStr = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalStr += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      setInterimText(interim);

      if (finalStr) {
        currentSessionText += (currentSessionText && !finalStr.startsWith(' ') ? ' ' : '') + finalStr;
        setText(prev => {
          return prev + (prev && !prev.endsWith(' ') && !finalStr.startsWith(' ') ? ' ' : '') + finalStr;
        });
      }
    };
    recognition.onerror = (e: any) => {
      if (e.error === 'not-allowed') {
        shouldListenRef.current = false;
        alert("Microphone access is denied. Please allow microphone access in your browser settings.");
        setIsRecording(false);
        setInterimText('');
      } else if (e.error === 'no-speech') {
        // Just ignore no-speech, it will trigger onend and restart.
      } else {
        console.error('Speech recognition error', e.error);
      }
    };
    recognition.onend = () => {
      if (shouldListenRef.current) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch(e) {
            setIsRecording(false);
            setInterimText('');
          }
        }, 250);
      } else {
        setIsRecording(false);
        setInterimText('');
      }
    };
    
    recognition.start();
  };

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setIsProcessing(true);
    setError(null);
    try {
      const res = await fetch('/api/parseBrainDump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, isoNow: new Date().toISOString() })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      const parsedText = data.result;
      const parsedMatches = parsedText.match(/```json\n([\s\S]*?)\n```/) || [null, parsedText];
      let jsonArr = [];
      try {
        jsonArr = JSON.parse(parsedMatches[1] || parsedText);
      } catch(e) {
        jsonArr = JSON.parse(parsedText);
      }

      if (!Array.isArray(jsonArr)) throw new Error("Parsed result not an array");

      const newTasks: Task[] = jsonArr.map((t: any) => {
        let imp = t.importance || 3;
        if (imp < 1) imp = 1;
        if (imp > 5) imp = 5;
        
        return {
          id: Math.random().toString(36).substring(2),
          title: t.title,
          notes: t.notes || "",
          effortMins: t.effortMins || 15,
          importance: imp,
          deadline: t.deadline || new Date().toISOString(),
          progress: 0,
          createdAt: new Date().toISOString()
        };
      });

      onTasksAdded(newTasks);
    } catch (e: any) {
      console.warn("AI parsing failed. Falling back to direct add:", e);
      onShowToast("AI parsing failed. Adding your raw text as a manual task.");
      // Fallback: Directly add the raw text as a single task!
      const fallbackTask: Task = {
        id: Math.random().toString(36).substring(2),
        title: text.length > 40 ? text.substring(0, 40) + '...' : text,
        notes: text,
        effortMins: 30, // Default estimate
        importance: 3, // Default importance
        deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Default: due tomorrow
        progress: 0,
        createdAt: new Date().toISOString()
      };
      onTasksAdded([fallbackTask]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-bloom-bg relative z-0 overflow-hidden">
      <header className="px-5 sm:px-8 py-6 w-full max-w-4xl mx-auto flex items-center justify-between sticky top-0 bg-transparent z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-bloom-dark rounded-xl flex items-center justify-center font-bold text-white shadow-md">B</div>
          <span className="text-xl font-bold tracking-tight text-bloom-text">BRAIN DUMP</span>
        </div>
        <button onClick={onCancel} className="p-2 -mr-2 text-bloom-muted hover:text-bloom-dark rounded-full transition-colors">
          <X className="w-6 h-6" />
        </button>
      </header>
      
      <div className="flex-1 flex flex-col px-4 sm:px-8 w-full max-w-4xl mx-auto pb-10">
        
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-4xl sm:text-5xl font-medium text-center text-bloom-text mb-2 tracking-tight"
        >
          What's on your plate?
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="text-center text-sm font-medium text-bloom-muted mb-6"
        >
          Speak it, type it, or <span className="underline decoration-slate-300 cursor-pointer hover:text-bloom-dark">drop a syllabus/calendar</span> here.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative flex-1 bg-gradient-to-br from-[#E2E4F2] to-[#ECEAEF] rounded-[2.5rem] p-6 sm:p-10 mb-6 shadow-sm border border-white/60 overflow-hidden"
        >
          <textarea
            className="w-full h-full bg-transparent resize-none text-xl sm:text-2xl leading-relaxed text-bloom-text placeholder:text-bloom-dark/30 focus:outline-none hide-scrollbar relative z-10"
            placeholder="Dump everything on your mind..."
            value={text + (interimText ? (text && !text.endsWith(' ') && !interimText.startsWith(' ') ? ' ' : '') + interimText : '')}
            onChange={e => {
              setText(e.target.value);
              setInterimText(''); // clear interim if user types
            }}
            disabled={isProcessing}
          />
          
          <div className="absolute left-5 bottom-5 flex items-center z-20">
            <button
              type="button"
              onClick={toggleListening}
              className={`p-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center shadow-sm border group ${isRecording ? 'bg-red-50 text-red-500 border-red-200 animate-pulse' : 'bg-white text-bloom-muted border-slate-200/50 hover:border-bloom-muted/30 hover:text-bloom-dark'}`}
              disabled={isProcessing}
            >
              <Mic className={`w-6 h-6 transition-transform ${isRecording ? 'scale-110' : 'group-hover:scale-110'}`} />
            </button>
          </div>
          
          <div className="absolute right-5 bottom-5 z-20">
            <button
              onClick={handleSubmit}
              disabled={!text.trim() || isProcessing}
              className={`flex items-center gap-3 p-4 rounded-2xl font-medium transition-all active:scale-95 shadow-sm group ${!text.trim() || isProcessing ? 'bg-white/50 text-bloom-muted/50 border border-white/50 cursor-not-allowed' : 'bg-bloom-dark text-white border border-bloom-darker hover:bg-bloom-darker shadow-md hover:shadow-lg'}`}
            >
              {isProcessing ? (
                <>
                  <span className="font-bold tracking-widest uppercase text-xs">Parsing</span>
                  <Loader2 className="w-5 h-5 animate-spin" />
                </>
              ) : (
                <>
                  <span className="font-bold tracking-widest uppercase text-xs">Add tasks</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-wrap gap-3 justify-center"
        >
          <button onClick={() => setText(prev => prev + "Essay due tomorrow 9am. ")} className="text-[13px] font-medium bg-white hover:bg-bloom-card text-bloom-dark px-4 py-2 rounded-full border border-slate-200/60 shadow-sm transition-all hover:-translate-y-0.5">Essay due tomorrow 9am</button>
          <button onClick={() => setText(prev => prev + "Tax bill Friday. ")} className="text-[13px] font-medium bg-white hover:bg-bloom-card text-bloom-dark px-4 py-2 rounded-full border border-slate-200/60 shadow-sm transition-all hover:-translate-y-0.5">Tax bill Friday</button>
          <button onClick={() => setText(prev => prev + "Mock interview in 2h. ")} className="text-[13px] font-medium bg-white hover:bg-bloom-card text-bloom-dark px-4 py-2 rounded-full border border-slate-200/60 shadow-sm transition-all hover:-translate-y-0.5">Mock interview in 2h</button>
        </motion.div>
        
        {error && (
          <div className="p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl text-sm mb-4">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
