import React, { useState, useEffect } from 'react';
import { X, Wand2, Sparkles, Loader2, ArrowRight, Zap } from 'lucide-react';
import { suggestGoalFromPrompt } from '../services/geminiService';
import { Routine, Task } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface KarmaAISuggestorProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (routine: Routine) => void;
  themeColor: string;
}

export const KarmaAISuggestor: React.FC<KarmaAISuggestorProps> = ({ isOpen, onClose, onApply, themeColor }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{ name: string; strategy: string; tasks: Partial<Task>[] } | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    const result = await suggestGoalFromPrompt(prompt);
    setSuggestion(result);
    setIsLoading(false);
  };

  const handleApply = () => {
    if (!suggestion) return;
    
    const newRoutine: Routine = {
      id: uuidv4(),
      name: suggestion.name,
      duration: 'Week',
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      tasks: suggestion.tasks.map(t => ({
        ...t,
        id: uuidv4(),
        isCompleted: false,
        streak: 0,
        history: [],
        createdAt: Date.now()
      })) as Task[],
      themeSettings: {
        color: themeColor,
        opacity: 0.8,
        mode: 'light'
      },
      lastLoginDate: new Date().toDateString()
    };

    onApply(newRoutine);
    setSuggestion(null);
    setPrompt('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-white rounded-[3rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-zinc-900 text-white rounded-2xl flex items-center justify-center shadow-lg">
                    <Zap size={24} className="animate-pulse" />
                </div>
                <div>
                    <h3 className="text-2xl font-black text-zinc-900">Karma AI</h3>
                    <p className="text-sm text-zinc-500 font-medium">Goal Architect & Intention Shaper</p>
                </div>
            </div>
            <button onClick={onClose} className="p-3 hover:bg-zinc-200 rounded-full text-zinc-400 hover:text-zinc-600 transition-colors">
                <X size={24} />
            </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-10">
            {!suggestion ? (
                <div className="space-y-8 animate-in zoom-in-95 duration-500">
                    <div className="text-center space-y-4">
                        <h2 className="text-4xl font-black text-zinc-900 tracking-tight">What is your intention?</h2>
                        <p className="text-zinc-500 text-lg max-w-md mx-auto">Describe your dream state or the obstacle you're facing. Karma AI will architect your path.</p>
                    </div>

                    <div className="relative group">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g. 'I want to regain my focus and learn to play guitar while working a busy job...'"
                            className="w-full h-40 p-8 text-xl font-medium rounded-[2rem] border-2 border-zinc-100 bg-zinc-50 focus:bg-white focus:border-zinc-900 focus:outline-none transition-all placeholder:text-zinc-300 shadow-inner group-hover:border-zinc-200"
                            autoFocus
                        />
                        <div className="absolute bottom-6 right-6">
                            <Sparkles className="text-zinc-200 group-hover:text-zinc-400 transition-colors" size={24} />
                        </div>
                    </div>

                    <button 
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isLoading}
                        className="w-full py-6 bg-zinc-900 text-white rounded-[1.5rem] font-bold text-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-zinc-900/30 flex items-center justify-center gap-3 disabled:opacity-50"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 size={24} className="animate-spin" />
                                Architecting...
                            </>
                        ) : (
                            <>
                                Consult Karma AI <Wand2 size={24} />
                            </>
                        )}
                    </button>
                </div>
            ) : (
                <div className="animate-in slide-in-from-bottom-8 duration-700">
                    <div className="bg-zinc-900 text-white p-8 rounded-[2.5rem] mb-8 shadow-2xl relative overflow-hidden group">
                        <div className="relative z-10">
                            <span className="text-xs font-bold text-zinc-500 uppercase tracking-[0.3em] block mb-4">Karma AI Suggestion</span>
                            <h2 className="text-4xl font-black mb-6 tracking-tight">{suggestion.name}</h2>
                            <div className="bg-white/10 p-6 rounded-2xl backdrop-blur-md border border-white/10">
                                <p className="text-lg leading-relaxed text-zinc-100 italic">
                                    "{suggestion.strategy}"
                                </p>
                            </div>
                        </div>
                        {/* Abstract glow */}
                        <div className="absolute -top-20 -right-20 w-80 h-80 bg-zinc-800 rounded-full blur-[100px] opacity-40"></div>
                    </div>

                    <div className="space-y-4 mb-10">
                        <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-widest px-2">Core Protocol Tasks</h4>
                        <div className="grid grid-cols-1 gap-3">
                            {suggestion.tasks.map((t, idx) => (
                                <div key={idx} className="flex items-center gap-5 p-5 bg-zinc-50 border border-zinc-100 rounded-2xl hover:bg-white hover:shadow-xl hover:scale-[1.01] transition-all duration-300 group">
                                    <div className="text-3xl filter group-hover:scale-110 transition-transform">{t.emoji}</div>
                                    <div className="flex-1">
                                        <h5 className="font-bold text-zinc-900 text-lg">{t.title}</h5>
                                        <span className="text-[10px] uppercase font-black text-zinc-400 tracking-wider">{t.category}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button 
                            onClick={() => setSuggestion(null)}
                            className="flex-1 py-5 bg-zinc-100 text-zinc-600 rounded-2xl font-bold text-lg hover:bg-zinc-200 transition-all"
                        >
                            Back to Prompt
                        </button>
                        <button 
                            onClick={handleApply}
                            className="flex-[2] py-5 bg-zinc-900 text-white rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-xl flex items-center justify-center gap-2"
                        >
                            Adopt This Routine <ArrowRight size={20} />
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};