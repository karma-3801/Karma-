import React, { useState, useEffect } from 'react';
import { ArrowRight, Plus, X, Target, Calendar, CheckCircle2, ChevronLeft, Clock, Wand2, Zap, Sparkles } from 'lucide-react';
import { DurationType, Task, Routine } from '../types';
import { CATEGORIES, EMOJIS } from '../constants';
import { v4 as uuidv4 } from 'uuid';
import { RoutineGenerator } from './RoutineGenerator';
import { KarmaAISuggestor } from './KarmaAISuggestor';
import { getSmartSuggestions } from '../services/geminiService';
import { SmartSuggestions } from './SmartSuggestions';

interface OnboardingWizardProps {
  onComplete: (routine: Routine) => void;
  userEmail: string;
}

const STEPS = [
  { id: 1, title: "Identity", desc: "Name your new routine" },
  { id: 2, title: "System", desc: "Define your daily habits" },
  { id: 3, title: "Launch", desc: "Review and start" }
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete, userEmail }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [duration, setDuration] = useState<DurationType>('Day');
  const [selectedDays, setSelectedDays] = useState<string[]>(DAYS);
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Task Input State
  const [taskInput, setTaskInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0]);

  // AI Generator States
  const [showAiGenerator, setShowAiGenerator] = useState(false);
  const [showKarmaAI, setShowKarmaAI] = useState(false);
  
  // Smart Suggestions State
  const [suggestions, setSuggestions] = useState<Partial<Task>[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionCategory, setSuggestionCategory] = useState('All');

  useEffect(() => {
    if (step === 2 && name) {
        fetchSuggestions(suggestionCategory);
    }
  }, [step, name, suggestionCategory]);

  const fetchSuggestions = (cat: string) => {
    setLoadingSuggestions(true);
    getSmartSuggestions(name, [], cat).then(results => {
        setSuggestions(results);
        setLoadingSuggestions(false);
    });
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
        if (selectedDays.length > 1) { 
             setSelectedDays(selectedDays.filter(d => d !== day));
        }
    } else {
        setSelectedDays([...selectedDays, day]);
    }
  };

  const addTask = () => {
    if (!taskInput.trim()) return;
    
    const newTask: Task = {
      id: uuidv4(),
      title: taskInput,
      isCompleted: false,
      category: selectedCategory,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)], 
      createdAt: Date.now(),
      streak: 0,
      history: []
    };

    setTasks([...tasks, newTask]);
    setTaskInput('');
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleFinish = () => {
    const newRoutine: Routine = {
      id: uuidv4(),
      name: name || 'My New Routine',
      duration: duration,
      weekdays: selectedDays,
      tasks: tasks,
      themeSettings: {
        color: '#18181b',
        opacity: 0.8,
        mode: 'light'
      },
      lastLoginDate: new Date().toDateString()
    };
    onComplete(newRoutine);
  };

  const handleAiRoutineApplied = (generatedRoutine: Routine) => {
      setName(generatedRoutine.name);
      setTasks(generatedRoutine.tasks);
      setDuration(generatedRoutine.duration);
      if (generatedRoutine.weekdays) {
          setSelectedDays(generatedRoutine.weekdays);
      }
      setShowAiGenerator(false);
      setShowKarmaAI(false);
      setStep(3); 
  };
  
  const handleSuggestionSelect = (task: Partial<Task>) => {
      const newTask: Task = {
        id: uuidv4(),
        title: task.title || "New Task",
        isCompleted: false,
        category: task.category || "General",
        emoji: task.emoji || "✨",
        createdAt: Date.now(),
        streak: 0,
        history: []
      };
      setTasks(prev => [...prev, newTask]);
      setSuggestions(prev => prev.filter(t => t.title !== task.title));
      const currentTitles = tasks.map(t => t.title).concat([newTask.title]);
      getSmartSuggestions(name, currentTitles, suggestionCategory).then(setSuggestions);
  };

  const handleCategoryChange = (cat: string) => {
      setSuggestionCategory(cat);
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans relative overflow-hidden">
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(24,24,27,1)_0%,_rgba(9,9,11,1)_100%)]"></div>
       <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-zinc-800/10 rounded-full blur-[100px] pointer-events-none"></div>

       <div className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden relative z-10 flex flex-col min-h-[650px] animate-in fade-in duration-500">
          
          <div className="bg-zinc-50 border-b border-zinc-100 p-8">
              <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black text-zinc-900">Setup Routine</h2>
                  <span className="text-xs font-bold bg-zinc-200 text-zinc-600 px-3 py-1 rounded-full uppercase tracking-wider">Step {step} of 3</span>
              </div>
              <div className="flex gap-2">
                  {STEPS.map((s) => (
                      <div key={s.id} className="flex-1">
                          <div className={`h-1.5 rounded-full mb-2 transition-all duration-500 ${step >= s.id ? 'bg-zinc-900' : 'bg-zinc-200'}`}></div>
                          <span className={`text-xs font-bold uppercase tracking-wider transition-colors ${step >= s.id ? 'text-zinc-800' : 'text-zinc-300'}`}>{s.title}</span>
                      </div>
                  ))}
              </div>
          </div>

          <div className="flex-1 p-8 md:p-12 overflow-y-auto">
              
              {step === 1 && (
                  <div className="space-y-8 animate-in slide-in-from-right duration-300">
                      <div className="text-center mb-8">
                          <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-zinc-800">
                              <Target size={32} />
                          </div>
                          <h3 className="text-3xl font-bold text-zinc-800 mb-2">What is your goal?</h3>
                          <p className="text-zinc-500">Describe your intention or name it manually.</p>
                      </div>

                      <div className="space-y-4">
                          <label className="block text-sm font-bold text-zinc-700 uppercase tracking-wide">Routine Name</label>
                          <div className="relative group">
                            <input 
                                type="text" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Monk Mode, 75 Hard..."
                                className="w-full px-6 py-5 text-xl font-bold rounded-2xl border-2 border-zinc-100 bg-white text-zinc-900 focus:bg-white focus:border-zinc-900 focus:outline-none transition-all placeholder:font-normal placeholder:text-zinc-300"
                                autoFocus
                            />
                            <button 
                                onClick={() => setShowKarmaAI(true)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 bg-zinc-900 text-white p-3 rounded-xl hover:scale-110 transition-all shadow-lg flex items-center gap-2"
                                title="Let Karma AI suggest a goal"
                            >
                                <Zap size={18} className="text-yellow-400 animate-pulse" />
                                <span className="text-xs font-bold uppercase hidden sm:inline">Karma AI</span>
                            </button>
                          </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-4">
                              <label className="block text-sm font-bold text-zinc-700 uppercase tracking-wide">Duration Scope</label>
                              <div className="grid grid-cols-2 gap-2">
                                  {['Day', 'Week', 'Month', 'Year'].map((d) => (
                                      <button
                                          key={d}
                                          onClick={() => setDuration(d as DurationType)}
                                          className={`py-2 px-3 rounded-xl text-sm font-bold border-2 transition-all ${
                                              duration === d 
                                              ? 'border-zinc-900 bg-zinc-900 text-white shadow-lg' 
                                              : 'border-zinc-100 text-zinc-500 hover:border-zinc-300 bg-white'
                                          }`}
                                      >
                                          {d}
                                      </button>
                                  ))}
                              </div>
                          </div>

                          <div className="space-y-4">
                              <label className="block text-sm font-bold text-zinc-700 uppercase tracking-wide">Active Days</label>
                              <div className="flex flex-wrap gap-2">
                                  {DAYS.map((day) => {
                                      const isSelected = selectedDays.includes(day);
                                      return (
                                          <button
                                              key={day}
                                              onClick={() => toggleDay(day)}
                                              className={`w-9 h-9 rounded-full text-xs font-bold border transition-all flex items-center justify-center ${
                                                  isSelected
                                                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-md'
                                                  : 'bg-white text-zinc-400 border-zinc-200 hover:border-zinc-400'
                                              }`}
                                          >
                                              {day.charAt(0)}
                                          </button>
                                      );
                                  })}
                              </div>
                          </div>
                      </div>
                  </div>
              )}

              {step === 2 && (
                  <div className="space-y-6 animate-in slide-in-from-right duration-300">
                      <div className="text-center mb-6">
                           <h3 className="text-2xl font-bold text-zinc-800">Build Your System</h3>
                           <p className="text-zinc-500">Define habits manually or let AI architect them.</p>
                      </div>
                      
                      <button
                        onClick={() => setShowAiGenerator(true)}
                        className="w-full flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 border border-indigo-100 rounded-2xl group transition-all duration-300 mb-4"
                      >
                          <div className="bg-white p-2 rounded-lg shadow-sm text-indigo-600 group-hover:scale-110 transition-transform">
                              <Wand2 size={20} />
                          </div>
                          <div className="text-left">
                              <h4 className="font-bold text-indigo-900 text-sm">Consult AI Architect</h4>
                              <p className="text-xs text-indigo-600/80">Generate a specific "Comeback" plan tailored to you.</p>
                          </div>
                          <ArrowRight size={16} className="text-indigo-400 ml-auto group-hover:translate-x-1 transition-transform" />
                      </button>

                      <div className="flex items-center gap-4 my-2">
                           <div className="h-px bg-zinc-100 flex-1"></div>
                           <span className="text-xs font-bold text-zinc-300 uppercase">Or Build Manually</span>
                           <div className="h-px bg-zinc-100 flex-1"></div>
                      </div>

                      <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-100 shadow-inner">
                          <div className="mb-4">
                            <SmartSuggestions 
                                suggestions={suggestions} 
                                isLoading={loadingSuggestions} 
                                onSelect={handleSuggestionSelect} 
                                label={`Suggested for "${name}"`}
                                onCategoryChange={handleCategoryChange}
                            />
                          </div>

                          <div className="flex gap-2 mb-3">
                              <input 
                                  type="text"
                                  value={taskInput}
                                  onChange={(e) => setTaskInput(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && addTask()}
                                  placeholder="e.g. Drink 1L Water"
                                  className="flex-1 px-4 py-3 rounded-xl border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                                  autoFocus
                              />
                              <button 
                                  onClick={addTask}
                                  className="bg-zinc-900 text-white p-3 rounded-xl hover:bg-zinc-800 transition-colors"
                              >
                                  <Plus size={24} />
                              </button>
                          </div>
                          
                          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                              {CATEGORIES.map(cat => (
                                  <button
                                      key={cat}
                                      onClick={() => setSelectedCategory(cat)}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide border transition-all whitespace-nowrap ${
                                          selectedCategory === cat
                                          ? 'bg-zinc-800 text-white border-zinc-800'
                                          : 'bg-white text-zinc-500 border-zinc-200'
                                      }`}
                                  >
                                      {cat}
                                  </button>
                              ))}
                          </div>
                      </div>

                      <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                          {tasks.length === 0 ? (
                              <div className="text-center py-6 border-2 border-dashed border-zinc-200 rounded-xl text-zinc-400 text-sm">
                                  No tasks added yet.
                              </div>
                          ) : (
                              tasks.map((t, idx) => (
                                  <div key={t.id} className="flex items-center justify-between p-3 bg-white border border-zinc-100 rounded-xl shadow-sm animate-in slide-in-from-bottom-2">
                                      <div className="flex items-center gap-3">
                                          <div className="w-6 h-6 rounded-full bg-zinc-100 flex items-center justify-center text-xs text-zinc-500 font-bold">{idx + 1}</div>
                                          <span className="font-semibold text-zinc-800">{t.title}</span>
                                          <span className="text-[10px] bg-zinc-50 text-zinc-500 px-2 py-0.5 rounded border border-zinc-100 uppercase tracking-wide">{t.category}</span>
                                      </div>
                                      <button onClick={() => removeTask(t.id)} className="text-zinc-300 hover:text-red-500 transition-colors">
                                          <X size={18} />
                                      </button>
                                  </div>
                              ))
                          )}
                      </div>
                  </div>
              )}

              {step === 3 && (
                  <div className="flex flex-col items-center justify-center h-full text-center animate-in slide-in-from-right duration-300">
                      <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-zinc-900/20">
                          <CheckCircle2 size={48} className="text-white" />
                      </div>
                      <h2 className="text-4xl font-black text-zinc-900 mb-2">Ready to Launch?</h2>
                      <p className="text-lg text-zinc-500 mb-8 max-w-md">
                          You are setting up <strong>{name}</strong> with <strong>{tasks.length} tasks</strong>.
                      </p>
                      
                      <div className="bg-zinc-50 p-6 rounded-3xl w-full max-w-sm border border-zinc-100 mb-8">
                           <div className="flex items-center justify-between mb-4 pb-4 border-b border-zinc-200">
                               <div className="flex items-center gap-2 text-zinc-600">
                                   <Clock size={18} />
                                   <span className="font-medium">Cycle</span>
                               </div>
                               <span className="font-bold text-zinc-900">{duration}</span>
                           </div>
                           
                           <div className="flex items-center justify-between">
                               <div className="flex items-center gap-2 text-zinc-600">
                                   <Calendar size={18} />
                                   <span className="font-medium">Schedule</span>
                               </div>
                               <div className="flex gap-1">
                                    {selectedDays.length === 7 ? (
                                        <span className="font-bold text-zinc-900">Every Day</span>
                                    ) : (
                                        selectedDays.map(d => (
                                            <span key={d} className="text-[10px] bg-zinc-200 text-zinc-700 px-1.5 py-0.5 rounded font-bold">{d.charAt(0)}</span>
                                        ))
                                    )}
                               </div>
                           </div>
                      </div>
                  </div>
              )}

          </div>

          <div className="p-8 border-t border-zinc-100 bg-white flex justify-between items-center">
              {step > 1 ? (
                  <button 
                      onClick={handleBack}
                      className="flex items-center gap-2 text-zinc-500 font-bold hover:text-zinc-800 transition-colors px-4 py-2"
                  >
                      <ChevronLeft size={20} /> Back
                  </button>
              ) : (
                  <div></div>
              )}

              {step < 3 ? (
                  <button 
                      onClick={handleNext}
                      disabled={step === 1 && !name}
                      className="bg-zinc-900 text-white px-8 py-3.5 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-lg shadow-zinc-900/20"
                  >
                      Next Step <ArrowRight size={20} />
                  </button>
              ) : (
                  <button 
                      onClick={handleFinish}
                      className="bg-zinc-900 text-white px-10 py-3.5 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-zinc-900/20"
                  >
                      Create Routine
                  </button>
              )}
          </div>

       </div>

       <RoutineGenerator 
         isOpen={showAiGenerator}
         onClose={() => setShowAiGenerator(false)}
         onApplyRoutine={handleAiRoutineApplied}
         themeColor="#18181b"
       />

       <KarmaAISuggestor 
         isOpen={showKarmaAI}
         onClose={() => setShowKarmaAI(false)}
         onApply={handleAiRoutineApplied}
         themeColor="#18181b"
       />

    </div>
  );
};