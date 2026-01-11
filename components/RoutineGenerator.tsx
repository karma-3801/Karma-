import React, { useState } from 'react';
import { QuizSelections, GeneratedRoutineData, Routine, Task } from '../types';
import { generateComebackRoutine } from '../services/geminiService';
import { v4 as uuidv4 } from 'uuid';
import { Brain, ArrowRight, Check, X, Sparkles, Activity, ShieldAlert, Target, Clock, Zap, Flame, Loader2, ArrowLeft, ChevronRight, ChevronLeft } from 'lucide-react';

interface RoutineGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyRoutine: (routine: Routine) => void;
  themeColor: string;
}

const QUESTIONS = [
  {
    id: 1,
    title: "Core Issue",
    icon: <ShieldAlert size={24} />,
    options: [
      { id: 'A', label: 'Burnout', desc: 'Exhausted, cynical, detached.' },
      { id: 'B', label: 'Procrastination Loop', desc: 'Knowing what to do, but not doing it.' },
      { id: 'C', label: 'Specific Failure', desc: 'Recovering from a recent setback.' },
      { id: 'D', label: 'Total Reset', desc: 'Need to rebuild life from scratch.' }
    ]
  },
  {
    id: 2,
    title: "Energy Level",
    icon: <Activity size={24} />,
    options: [
      { id: 'A', label: 'Critical (0-20%)', desc: 'Survival mode. Barely functioning.' },
      { id: 'B', label: 'Low / Foggy', desc: 'Slow, mentally clouded, lethargic.' },
      { id: 'C', label: 'Volatile', desc: 'Highs and lows. Easily distracted.' },
      { id: 'D', label: 'High / Angry', desc: 'Lots of energy, but chaotic direction.' }
    ]
  },
  {
    id: 3,
    title: "The Enemy",
    icon: <Target size={24} />,
    options: [
      { id: 'A', label: 'Digital Addiction', desc: 'Scrolling, gaming, dopamine frying.' },
      { id: 'B', label: 'Broken Sleep', desc: 'Insomnia or terrible schedule.' },
      { id: 'C', label: 'Fear / Anxiety', desc: 'Paralysis by analysis or dread.' },
      { id: 'D', label: 'Lack of Direction', desc: 'Floating without a compass.' }
    ]
  },
  {
    id: 4,
    title: "Current Priority",
    icon: <Flame size={24} />,
    options: [
      { id: 'A', label: 'Academic / Career', desc: 'Deep work and output focus.' },
      { id: 'B', label: 'Physical Glow-up', desc: 'Health, fitness, aesthetics.' },
      { id: 'C', label: 'Mental Clarity', desc: 'Peace, meditation, organization.' },
      { id: 'D', label: 'Monk Mode', desc: 'Isolation and extreme focus.' }
    ]
  },
  {
    id: 5,
    title: "Availability",
    icon: <Clock size={24} />,
    options: [
      { id: 'A', label: 'All Day Free', desc: 'Total control of 24 hours.' },
      { id: 'B', label: 'Student', desc: 'Classes, study blocks, social.' },
      { id: 'C', label: '9-5 Worker', desc: 'Limited windows morning/evening.' },
      { id: 'D', label: 'Night Owl', desc: 'Active when the world sleeps.' }
    ]
  },
  {
    id: 6,
    title: "Workflow Style",
    icon: <Zap size={24} />,
    options: [
      { id: 'A', label: 'Military', desc: 'Rigid time-blocking. No deviation.' },
      { id: 'B', label: 'Flexible Checklist', desc: 'Tasks to do whenever.' },
      { id: 'C', label: 'Eat the Frog', desc: 'Hardest thing first, then coast.' },
      { id: 'D', label: 'Gamified', desc: 'Short sprints, rewards, fun.' }
    ]
  },
  {
    id: 7,
    title: "Intensity",
    icon: <Activity size={24} />,
    options: [
      { id: 'A', label: 'Soft Reset', desc: 'Gentle, self-care focused.' },
      { id: 'B', label: 'Standard', desc: 'Sustainable, long-term growth.' },
      { id: 'C', label: 'Hardcore 7-Day', desc: 'Extreme discipline challenge.' }
    ]
  }
];

export const RoutineGenerator: React.FC<RoutineGeneratorProps> = ({ isOpen, onClose, onApplyRoutine, themeColor }) => {
  const [step, setStep] = useState(0); // 0 = Intro, 1-7 = Questions, 8 = Loading, 9 = Result
  const [answers, setAnswers] = useState<Partial<QuizSelections>>({});
  const [result, setResult] = useState<GeneratedRoutineData | null>(null);

  if (!isOpen) return null;

  const handleOptionSelect = (qId: number, optId: string) => {
    setAnswers(prev => ({ ...prev, [qId]: optId }));
    
    // Auto-advance
    setTimeout(() => {
        handleNext();
    }, 250);
  };

  const handlePrevious = () => {
    if (step > 1 && step <= 7) {
        setStep(step - 1);
    } else if (step === 1) {
        setStep(0); // Go back to intro
    }
  };

  const handleNext = () => {
      // Logic: If on last step, submit. Else, next step.
      if (step === 7) {
          handleSubmit();
      } else if (step < 7) {
          setStep(step + 1);
      }
  };

  const handleSubmit = async () => {
    setStep(8); // Loading
    const generated = await generateComebackRoutine(answers as QuizSelections);
    setResult(generated);
    setStep(9); // Result
  };

  const handleApply = () => {
    if (!result) return;
    
    const newTasks: Task[] = result.tasks.map(t => ({
        id: uuidv4(),
        title: t.title || "New Task",
        category: t.category || "General",
        emoji: t.emoji || "📝",
        isCompleted: false,
        streak: 0,
        history: [],
        createdAt: Date.now()
    }));

    const newRoutine: Routine = {
        id: uuidv4(),
        name: result.name,
        duration: 'Custom',
        customEndDate: new Date().setDate(new Date().getDate() + 7),
        weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        tasks: newTasks,
        themeSettings: {
            color: themeColor,
            opacity: 0.8,
            mode: 'light'
        },
        lastLoginDate: new Date().toDateString()
    };

    onApplyRoutine(newRoutine);
    onClose();
    setTimeout(() => {
        setStep(0);
        setAnswers({});
        setResult(null);
    }, 500);
  };

  const diagnosticCode = Object.keys(answers).sort().map(k => `${k}${answers[k as unknown as keyof QuizSelections]}`).join('-');
  const currentAnswer = step >= 1 && step <= 7 ? answers[step as unknown as keyof QuizSelections] : null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] transition-all duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50 relative z-10">
            <div className="flex items-center gap-3">
                <div className="bg-zinc-900 text-white p-2.5 rounded-xl">
                    <Brain size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-zinc-900">AI Architect</h3>
                    <p className="text-xs text-zinc-500 font-medium">Diagnostic & Restoration</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-zinc-200 rounded-full text-zinc-400 hover:text-zinc-600 transition-colors">
                <X size={20} />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 relative overflow-x-hidden">
            
            {/* Step 0: Intro */}
            {step === 0 && (
                <div className="text-center space-y-6 py-8 animate-in fade-in zoom-in-95 duration-500">
                    <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
                        <Sparkles size={32} className="text-zinc-800" />
                    </div>
                    <h2 className="text-3xl font-black text-zinc-900">The Comeback Arc</h2>
                    <p className="text-zinc-500 max-w-md mx-auto text-lg">
                        I will act as your Behavioral Psychologist. I need 7 data points to construct a diagnostic code and build your perfect routine.
                    </p>
                    <button 
                        onClick={() => setStep(1)}
                        className="bg-zinc-900 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-transform shadow-xl shadow-zinc-900/20 flex items-center gap-2 mx-auto"
                    >
                        Begin Diagnostic <ArrowRight size={20} />
                    </button>
                </div>
            )}

            {/* Steps 1-7: Questions */}
            {step >= 1 && step <= 7 && (
                <div key={step} className="animate-in slide-in-from-right-8 fade-in duration-500 fill-mode-forwards">
                    <div className="flex justify-between items-end mb-8">
                        <div>
                             <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Data Point {step}/7</span>
                             <h2 className="text-2xl font-bold text-zinc-900 mt-1 flex items-center gap-2">
                                {QUESTIONS[step-1].icon}
                                {QUESTIONS[step-1].title}
                             </h2>
                        </div>
                        <div className="font-mono text-zinc-300 text-sm font-bold bg-zinc-50 px-3 py-1 rounded-lg">
                            {diagnosticCode || "INITIALIZING..."}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-20">
                        {QUESTIONS[step-1].options.map((opt, idx) => (
                            <button
                                key={opt.id}
                                onClick={() => handleOptionSelect(step, opt.id)}
                                className="group text-left p-6 rounded-2xl border-2 border-zinc-100 hover:border-zinc-900 hover:bg-zinc-50 transition-all duration-300 flex flex-col gap-2 relative overflow-hidden"
                                style={{ animationDelay: `${idx * 0.1}s` }}
                            >
                                <div className="flex justify-between w-full relative z-10">
                                    <span className="font-bold text-zinc-900 text-lg group-hover:underline decoration-2 underline-offset-4">{opt.label}</span>
                                    <span className={`bg-zinc-100 text-zinc-500 w-8 h-8 flex items-center justify-center rounded-lg font-mono text-sm font-bold group-hover:bg-zinc-900 group-hover:text-white transition-colors ${answers[step as unknown as keyof QuizSelections] === opt.id ? 'bg-zinc-900 text-white' : ''}`}>
                                        {opt.id}
                                    </span>
                                </div>
                                <span className="text-sm text-zinc-500 font-medium relative z-10">{opt.desc}</span>
                                
                                {/* Hover Effect Background */}
                                <div className="absolute inset-0 bg-zinc-100/50 scale-0 group-hover:scale-100 rounded-2xl transition-transform origin-center duration-300 -z-0"></div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Step 8: Loading */}
            {step === 8 && (
                <div className="text-center py-20 animate-in fade-in zoom-in-95 duration-700">
                    <div className="inline-block relative mb-8">
                         <div className="w-24 h-24 border-4 border-zinc-100 border-t-zinc-900 rounded-full animate-spin"></div>
                         <div className="absolute inset-0 flex items-center justify-center">
                             <Loader2 size={32} className="text-zinc-900 animate-pulse" />
                         </div>
                    </div>
                    <h3 className="text-xl font-bold text-zinc-900 mb-2">Analyzing Diagnostic Code</h3>
                    <div className="font-mono text-2xl text-zinc-500 bg-zinc-100 px-4 py-2 rounded-lg inline-block mb-4 tracking-widest">
                        {diagnosticCode}
                    </div>
                    <p className="text-zinc-400 animate-pulse">Consulting high-performance strategists...</p>
                </div>
            )}

            {/* Step 9: Result */}
            {step === 9 && result && (
                <div className="animate-in slide-in-from-bottom-8 fade-in duration-700">
                    <div className="bg-zinc-900 text-white p-6 rounded-2xl mb-8 shadow-xl shadow-zinc-900/20 relative overflow-hidden group">
                        <div className="relative z-10">
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-2">Protocol Generated</span>
                            <h2 className="text-3xl font-black mb-4">{result.name}</h2>
                            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10 group-hover:bg-white/15 transition-colors">
                                <p className="text-sm leading-relaxed text-zinc-200 font-medium">
                                    <span className="text-white font-bold block mb-1 uppercase text-xs tracking-wider">Strategy Analysis:</span>
                                    {result.strategy}
                                </p>
                            </div>
                        </div>
                        {/* Background decoration */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-800 rounded-full blur-3xl opacity-50 translate-x-1/3 -translate-y-1/3 group-hover:scale-110 transition-transform duration-1000"></div>
                    </div>

                    <h3 className="font-bold text-zinc-900 mb-4 flex items-center gap-2">
                        <Check size={18} className="text-green-500" /> Action Plan
                    </h3>
                    
                    <div className="space-y-3 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {result.tasks.map((t, idx) => (
                            <div key={idx} className="flex items-center gap-4 p-4 bg-zinc-50 border border-zinc-100 rounded-xl hover:bg-white hover:shadow-md transition-all duration-300" style={{ animationDelay: `${idx * 0.1}s` }}>
                                <div className="text-2xl transform hover:scale-125 transition-transform cursor-default">{t.emoji}</div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-zinc-800 text-sm">{t.title}</h4>
                                    <span className="text-[10px] uppercase font-bold text-zinc-400">{t.category}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button 
                        onClick={handleApply}
                        className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-zinc-900/20 flex items-center justify-center gap-2 group"
                    >
                        Initialize Protocol <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <p className="text-center text-xs text-zinc-400 mt-4">This will replace your current routine view.</p>
                </div>
            )}
        </div>

        {/* Navigation Footer for Steps 1-7 */}
        {step >= 1 && step <= 7 && (
            <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex justify-between items-center animate-in slide-in-from-bottom-2">
                <button 
                    onClick={handlePrevious}
                    className="flex items-center gap-2 px-4 py-2 text-zinc-500 font-bold hover:text-zinc-800 hover:bg-zinc-200/50 rounded-xl transition-colors"
                >
                    <ChevronLeft size={20} />
                    <span>Previous</span>
                </button>
                
                <button 
                    onClick={handleNext}
                    disabled={!currentAnswer}
                    className="flex items-center gap-2 px-6 py-2 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                >
                    <span>{step === 7 ? 'Complete' : 'Next'}</span>
                    <ChevronRight size={20} />
                </button>
            </div>
        )}
      </div>
    </div>
  );
};