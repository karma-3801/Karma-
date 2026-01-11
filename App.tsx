
import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Layout, Settings as SettingsIcon, History as HistoryIcon, ArrowLeft, Wand2, Zap, Brain, PlayCircle } from 'lucide-react';
import { Routine, Task, DurationType, ThemeSettings, MemoryFragment, TutorialData } from './types';
import { INITIAL_ROUTINE } from './constants';
import { useAuth } from './context/AuthContext';
import { generateTutorialData } from './services/geminiService';

import { AuthScreen } from './components/AuthScreen';
import { Header } from './components/Header';
import { DurationTabs } from './components/DurationTabs';
import { StatsPanel } from './components/StatsPanel';
import { TaskItem } from './components/TaskItem';
import { AddTask } from './components/AddTask';
import { MotivationWidget } from './components/MotivationWidget';
import { SettingsModal } from './components/SettingsModal';
import { HistoryPanel } from './components/HistoryPanel';
import { OnboardingWizard } from './components/OnboardingWizard';
import { Confetti } from './components/Confetti';
import { ChatWidget } from './components/ChatWidget';
import { RoutineGenerator } from './components/RoutineGenerator';
import { SplashScreen } from './components/SplashScreen';
import { KarmaLogo } from './components/KarmaLogo';
import { KarmaAISuggestor } from './components/KarmaAISuggestor';
import { MemorySync } from './components/MemorySync';
import { MemoryVault } from './components/MemoryVault';
import { TutorialAI } from './components/TutorialAI';
import { AppOverview } from './components/AppOverview';
import { IdentityWelcome } from './components/IdentityWelcome';

const App: React.FC = () => {
  const { user, logout, updateProfile, isLoading } = useAuth();
  
  // State
  const [isSplashDone, setIsSplashDone] = useState(false);
  const [isWelcomeDone, setIsWelcomeDone] = useState(false);
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isConfettiFading, setIsConfettiFading] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [showKarmaAI, setShowKarmaAI] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [mousePos, setMousePos] = useState({ x: -2000, y: -2000 });

  // Tutorial AI State
  const [activeTutorial, setActiveTutorial] = useState<{ title: string, data: TutorialData } | null>(null);
  const [isTutorialLoading, setIsTutorialLoading] = useState(false);

  const [themeSettings, setThemeSettings] = useState<ThemeSettings>({
      color: '#18181b', 
      opacity: 0.8,
      mode: 'light'
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'dashboard' | 'history'>('dashboard');

  // Mouse tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Load Routine
  useEffect(() => {
    if (user) {
      const savedRoutine = localStorage.getItem(`routine_${user.id}`);
      if (savedRoutine) {
        const parsed: any = JSON.parse(savedRoutine);
        if (!parsed.themeSettings) {
             parsed.themeSettings = { color: parsed.themeColor || '#18181b', opacity: 0.8, mode: 'light' };
        }
        if (!parsed.weekdays) {
            parsed.weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        }
        if (!parsed.memories) {
            parsed.memories = [];
        }

        const lastLogin = new Date(parsed.lastLoginDate);
        const today = new Date();
        const isNewDay = lastLogin.toDateString() !== today.toDateString();

        if (isNewDay) {
           const updatedTasks = parsed.tasks.map((t: Task) => {
             t.history.push({ date: parsed.lastLoginDate, completed: t.isCompleted });
             if (t.isCompleted) { t.streak += 1; } else { t.streak = 0; }
             return { ...t, isCompleted: false }; 
           });
           parsed.tasks = updatedTasks;
           parsed.lastLoginDate = today.toDateString();
        }

        setRoutine(parsed as Routine);
        setThemeSettings(parsed.themeSettings);
        setShowOnboarding(false);
      } else {
        setShowOnboarding(true);
      }
    }
  }, [user]);

  // Persist Routine & Apply Theme
  useEffect(() => {
    if (user && routine) {
      const routineToSave = { ...routine, themeSettings };
      localStorage.setItem(`routine_${user.id}`, JSON.stringify(routineToSave));
    }
    const root = document.documentElement;
    root.style.setProperty('--color-primary', themeSettings.color);
    root.style.setProperty('--glass-opacity', themeSettings.opacity.toString());
  }, [routine, themeSettings, user]);

  // Check for All Tasks Completed
  useEffect(() => {
    if (routine && routine.tasks.length > 0) {
      const allCompleted = routine.tasks.every(t => t.isCompleted);
      if (allCompleted) {
        setShowConfetti(true);
        setIsConfettiFading(false);
        const fadeTimer = setTimeout(() => setIsConfettiFading(true), 3000);
        const stopTimer = setTimeout(() => setShowConfetti(false), 4000);
        return () => { clearTimeout(fadeTimer); clearTimeout(stopTimer); };
      }
    }
  }, [routine]);

  // Handlers
  const handleOnboardingComplete = (newRoutine: Routine) => {
    setRoutine(newRoutine);
    setThemeSettings(newRoutine.themeSettings);
    setShowOnboarding(false);
  };

  const handleDurationChange = (duration: DurationType) => {
    if (!routine) return;
    let customEnd: number | undefined;
    if (duration === 'Custom') {
        const daysStr = prompt("Enter custom duration in days (e.g., 30):", "30");
        if (daysStr) {
            const days = parseInt(daysStr);
            if (!isNaN(days) && days > 0) {
                const date = new Date();
                date.setDate(date.getDate() + days);
                date.setHours(23, 59, 59, 999);
                customEnd = date.getTime();
            } else { return; }
        } else { return; }
    }
    setRoutine(prev => prev ? ({ ...prev, duration, customEndDate: customEnd }) : null);
  };

  const handleRename = () => {
    if (!routine) return;
    const newName = prompt("Enter new routine name:", routine.name);
    if (newName) {
      setRoutine(prev => prev ? ({ ...prev, name: newName }) : null);
    }
  };

  const handleAddTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'streak' | 'history'>) => {
    if (!routine) return;
    const newTask: Task = { ...taskData, id: uuidv4(), createdAt: Date.now(), streak: 0, history: [] };
    setRoutine(prev => prev ? ({ ...prev, tasks: [newTask, ...prev.tasks] }) : null);
    setShowAddForm(false);
  };

  const handleDeleteTask = (id: string) => {
    if (!routine) return;
    setRoutine(prev => prev ? ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }) : null);
  };

  const handleEditTask = (id: string, newTitle: string) => {
    if (!routine) return;
    setRoutine(prev => prev ? ({ ...prev, tasks: prev.tasks.map(t => t.id === id ? { ...t, title: newTitle } : t) }) : null);
  };

  const handleToggleTask = (id: string) => {
    if (!routine) return;
    setRoutine(prev => prev ? ({ ...prev, tasks: prev.tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t) }) : null);
  };
  
  const handleRoutineUpdate = (newRoutine: Routine) => { setRoutine(newRoutine); }

  const handleMemorySaved = (memory: MemoryFragment) => {
      setRoutine(prev => prev ? ({ 
          ...prev, 
          memories: [memory, ...(prev.memories || [])] 
      }) : null);
  };

  const handleLaunchTutorial = async (task: Task) => {
      setIsTutorialLoading(true);
      try {
          const tutorialData = await generateTutorialData(task.title);
          setActiveTutorial({ title: task.title, data: tutorialData });
      } catch (e) {
          console.error("Tutorial AI failed:", e);
      } finally {
          setIsTutorialLoading(false);
      }
  };

  if (!isSplashDone) return <SplashScreen onComplete={() => setIsSplashDone(true)} />;
  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-zinc-50 font-serif text-2xl">Loading...</div>;
  if (!user) return <AuthScreen />;

  // Cinematic Identity Welcome
  if (!isWelcomeDone) {
    return <IdentityWelcome userName={user.name} onComplete={() => setIsWelcomeDone(true)} />;
  }
  
  if (showOnboarding) {
    return <OnboardingWizard userEmail={user.email} onComplete={handleOnboardingComplete} />;
  }

  if (!routine) return <div className="min-h-screen flex items-center justify-center font-serif">Initializing...</div>;

  const activeTasks = routine.tasks.filter(t => !t.isCompleted);
  const completedTasks = routine.tasks.filter(t => t.isCompleted);

  return (
    <div className="min-h-screen pb-12 transition-colors duration-500 relative font-sans overflow-x-hidden bg-slate-50">
        {/* Blurry White Mouse Spotlight & Lens Flare */}
        <div className="mouse-spotlight" style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }} />
        <div className="mouse-lens" style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }} />

        {/* Liquid Crystal Pattern Overlays */}
        <div className="sub-pixel-mesh" />
        <div className="fixed inset-0 pointer-events-none -z-10 opacity-[0.05]" style={{ backgroundColor: themeSettings.color }}></div>

        {/* Confetti Overlay */}
        <div className={`fixed inset-0 pointer-events-none z-[100] transition-opacity duration-1000 ${showConfetti ? (isConfettiFading ? 'opacity-0' : 'opacity-100') : 'opacity-0 hidden'}`}>
             {showConfetti && <Confetti />}
        </div>

      {/* Nav Bar */}
      <nav className="sticky top-0 z-50 border-b px-4 md:px-8 py-2 mb-8 glass-panel border-white/50 shadow-sm liquid-crystal">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3 text-slate-800 cursor-pointer group" onClick={() => setViewMode('dashboard')}>
                <div className="relative pt-2 pb-6">
                  <div className="absolute inset-[-5px] bg-white/20 blur-lg rounded-full group-hover:bg-white/40 transition-all"></div>
                  <KarmaLogo size={56} />
                </div>
                <span className="font-serif text-3xl md:text-4xl font-normal tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 drop-shadow-sm ml-2 hidden sm:inline">Karma</span>
            </div>
            
            <div className="flex items-center gap-3">
                 {viewMode === 'history' && (
                    <button 
                        onClick={() => setViewMode('dashboard')}
                        className="flex items-center gap-2 px-4 py-2 rounded-2xl font-semibold transition-all bg-zinc-900 text-white shadow-lg"
                    >
                        <ArrowLeft size={18} />
                        <span className="hidden md:inline">Back</span>
                    </button>
                 )}

                 <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/50 border border-white/50 backdrop-blur-sm">
                    <img src={user.avatar || "https://picsum.photos/100"} alt="User" className="w-8 h-8 rounded-full border-2 border-white shadow-sm object-cover" />
                    <span className="text-sm font-bold hidden md:inline text-zinc-700">{user.name}</span>
                 </div>
                 <button onClick={() => setIsSettingsOpen(true)} className="text-zinc-500 hover:text-zinc-900 transition-colors p-3 hover:bg-white/50 rounded-2xl">
                    <SettingsIcon size={20} />
                 </button>
            </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 md:px-8 animate-in fade-in duration-700">
        {viewMode === 'dashboard' ? (
            <>
                <Header 
                  routineName={routine.name} 
                  userName={user.name}
                  duration={routine.duration} 
                  customEndDate={routine.customEndDate}
                  weekdays={routine.weekdays}
                  themeColor={themeSettings.color}
                  onRename={handleRename}
                  onHistoryClick={() => setViewMode('history')}
                  onOverviewClick={() => setShowOverview(true)}
                />
                
                <MotivationWidget routine={routine} themeColor={themeSettings.color} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                            <DurationTabs 
                                current={routine.duration} 
                                onChange={handleDurationChange}
                                themeColor={themeSettings.color}
                            />
                            
                            <div className="flex gap-3 w-full md:w-auto">
                                <button
                                    onClick={() => setShowKarmaAI(true)}
                                    className="flex items-center gap-2 px-4 py-3 rounded-2xl font-bold bg-zinc-900 text-white shadow-xl hover:scale-105 transition-all"
                                >
                                    <Zap size={18} className="text-yellow-400" />
                                    Karma AI
                                </button>
                                <button
                                    onClick={() => setShowGenerator(true)}
                                    className="flex items-center gap-2 px-4 py-3 rounded-2xl font-bold bg-white/60 border border-white/50 shadow-sm backdrop-blur-sm"
                                >
                                    <Wand2 size={18} className="text-purple-600" />
                                    AI Architect
                                </button>
                                <button 
                                    onClick={() => setShowAddForm(true)}
                                    className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-white shadow-lg flex-1 md:flex-none justify-center"
                                    style={{ backgroundColor: themeSettings.color }}
                                >
                                    <Plus size={20} />
                                    Add Task
                                </button>
                            </div>
                        </div>

                        {showAddForm && (
                            <AddTask 
                                onAdd={handleAddTask} 
                                onCancel={() => setShowAddForm(false)} 
                                themeColor={themeSettings.color}
                                routineName={routine.name}
                                duration={routine.duration}
                                existingTasks={routine.tasks}
                            />
                        )}

                        <MemorySync 
                            routine={routine} 
                            user={user} 
                            onMemorySaved={handleMemorySaved} 
                            themeColor={themeSettings.color} 
                        />

                        <div className="space-y-6">
                            <div>
                                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 pl-2">To Do ({activeTasks.length})</h3>
                                {activeTasks.length === 0 && !showAddForm ? (
                                    <div className="text-center py-16 glass-panel rounded-[2rem] border-dashed border-zinc-200">
                                        <p className="text-zinc-400 font-serif text-xl italic">All caught up, Sheriff.</p>
                                    </div>
                                ) : (
                                    activeTasks.map((task, index) => (
                                        <TaskItem 
                                            key={task.id} 
                                            task={task} 
                                            index={index}
                                            onToggle={handleToggleTask} 
                                            onDelete={handleDeleteTask}
                                            onEdit={handleEditTask}
                                            onLaunchTutorial={handleLaunchTutorial}
                                            themeColor={themeSettings.color}
                                        />
                                    ))
                                )}
                            </div>

                            {completedTasks.length > 0 && (
                                <div>
                                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 pl-2 mt-8">Completed ({completedTasks.length})</h3>
                                    {completedTasks.map((task, index) => (
                                        <TaskItem 
                                            key={task.id} 
                                            task={task} 
                                            index={index}
                                            onToggle={handleToggleTask} 
                                            onDelete={handleDeleteTask}
                                            onEdit={handleEditTask}
                                            onLaunchTutorial={handleLaunchTutorial}
                                            themeColor={themeSettings.color}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <MemoryVault 
                            memories={routine.memories || []} 
                            themeColor={themeSettings.color} 
                        />
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <StatsPanel tasks={routine.tasks} themeColor={themeSettings.color} />
                    </div>
                </div>
            </>
        ) : (
            <div className="glass-panel rounded-[2.5rem] shadow-sm border border-white/50 p-8 liquid-crystal">
                <div className="flex items-center gap-3 mb-8">
                     <div className="p-3 bg-zinc-100/50 rounded-2xl text-zinc-600">
                         <HistoryIcon size={24} />
                     </div>
                     <div>
                         <h2 className="text-2xl font-serif text-zinc-800">History & Records</h2>
                         <p className="text-zinc-500 font-sans text-sm">Trace your trail, Sheriff.</p>
                     </div>
                </div>
                <HistoryPanel tasks={routine.tasks} themeColor={themeSettings.color} onClose={() => setViewMode('dashboard')} />
            </div>
        )}
      </div>
      
      <ChatWidget routine={routine} onUpdateRoutine={handleRoutineUpdate} themeColor={themeSettings.color} />
      
      <RoutineGenerator 
        isOpen={showGenerator} 
        onClose={() => setShowGenerator(false)} 
        onApplyRoutine={handleRoutineUpdate}
        themeColor={themeSettings.color}
      />

      <KarmaAISuggestor 
        isOpen={showKarmaAI}
        onClose={() => setShowKarmaAI(false)}
        onApply={handleRoutineUpdate}
        themeColor={themeSettings.color}
      />

      {activeTutorial && (
          <TutorialAI 
            taskTitle={activeTutorial.title} 
            data={activeTutorial.data} 
            onClose={() => setActiveTutorial(null)} 
            themeColor={themeSettings.color} 
          />
      )}

      {showOverview && (
          <AppOverview 
            onClose={() => setShowOverview(false)} 
            themeColor={themeSettings.color} 
          />
      )}

      {isTutorialLoading && (
          <div className="fixed inset-0 z-[2000] bg-zinc-950/80 backdrop-blur-xl flex flex-col items-center justify-center text-white p-8">
              <div className="relative mb-8">
                <div className="w-24 h-24 border-4 border-white/10 border-t-white rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Brain size={32} className="animate-pulse" />
                </div>
              </div>
              <h3 className="text-2xl font-black uppercase tracking-[0.2em] mb-4">Neural Synthesis</h3>
              <p className="text-zinc-400 font-medium text-center max-w-sm">
                  Generating instrument geometry and lesson shards. Establish link...
              </p>
          </div>
      )}

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        user={user}
        onUpdateProfile={updateProfile}
        themeSettings={themeSettings}
        onUpdateTheme={setThemeSettings}
        onLogout={logout}
      />
    </div>
  );
};

export default App;
