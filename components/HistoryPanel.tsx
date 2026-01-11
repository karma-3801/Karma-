import React, { useState, useMemo } from 'react';
import { Search, Calendar, Trophy, BarChart3, CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Task } from '../types';

interface HistoryPanelProps {
  tasks: Task[];
  themeColor: string;
  onClose: () => void;
}

type Period = 'All' | 'Week' | 'Month';

interface DailyRecord {
  date: string; // ISO String
  displayDate: string;
  score: number;
  completedTasks: string[];
  missedTasks: string[];
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ tasks, themeColor }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activePeriod, setActivePeriod] = useState<Period>('All');
  const [expandedDate, setExpandedDate] = useState<string | null>(null);

  // Aggregating Real History Data
  const historyData: DailyRecord[] = useMemo(() => {
    const recordsMap = new Map<string, { total: number; completed: number; completedNames: string[]; missedNames: string[] }>();

    // Iterate through all tasks and their history
    tasks.forEach(task => {
      task.history.forEach(entry => {
        // Normalize date just in case
        const dateKey = new Date(entry.date).toDateString();
        
        if (!recordsMap.has(dateKey)) {
          recordsMap.set(dateKey, { total: 0, completed: 0, completedNames: [], missedNames: [] });
        }

        const record = recordsMap.get(dateKey)!;
        record.total += 1;

        if (entry.completed) {
          record.completed += 1;
          record.completedNames.push(task.title);
        } else {
          record.missedNames.push(task.title);
        }
      });
    });

    // Convert Map to Array and Sort Descending
    const records: DailyRecord[] = Array.from(recordsMap.entries()).map(([dateStr, data]) => {
      const dateObj = new Date(dateStr);
      return {
        date: dateObj.toISOString(),
        displayDate: dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        score: data.total === 0 ? 0 : Math.round((data.completed / data.total) * 100),
        completedTasks: data.completedNames,
        missedTasks: data.missedNames
      };
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return records;
  }, [tasks]);

  const filteredHistory = historyData.filter(record => {
     const matchesSearch = record.displayDate.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           record.completedTasks.some(t => t.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           record.missedTasks.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
     
     if (activePeriod === 'Week' && new Date(record.date) < new Date(Date.now() - 7 * 86400000)) return false;
     if (activePeriod === 'Month' && new Date(record.date) < new Date(Date.now() - 30 * 86400000)) return false;
     
     return matchesSearch;
  });

  const toggleExpand = (date: string) => {
    setExpandedDate(expandedDate === date ? null : date);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header with Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search past goals..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-white/60 bg-white/50 backdrop-blur-sm focus:bg-white focus:ring-2 focus:ring-slate-200 focus:outline-none shadow-sm transition-all"
                />
            </div>
            
            <div className="flex bg-slate-100/50 p-1.5 rounded-2xl w-full md:w-auto backdrop-blur-sm border border-slate-200/50">
                {['All', 'Week', 'Month'].map((p) => (
                    <button
                        key={p}
                        onClick={() => setActivePeriod(p as Period)}
                        className={`flex-1 md:px-6 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${activePeriod === p ? 'bg-white shadow-sm text-slate-800 transform scale-105' : 'text-slate-500 hover:text-slate-700'}`}
                        style={activePeriod === p ? { color: themeColor } : {}}
                    >
                        {p}
                    </button>
                ))}
            </div>
        </div>

        {/* List of Records */}
        <div className="space-y-4">
            {filteredHistory.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-50 flex items-center justify-center">
                        <Calendar size={32} className="opacity-30" />
                    </div>
                    <p className="font-medium">No history recorded yet.</p>
                    <p className="text-xs text-slate-300 mt-2">Complete your daily routine to see entries here tomorrow.</p>
                </div>
            ) : (
                filteredHistory.map((record) => {
                    const isExpanded = expandedDate === record.date;
                    const dateObj = new Date(record.date);
                    const day = dateObj.getDate();
                    const month = dateObj.toLocaleDateString('en-US', { month: 'short' });

                    return (
                    <div 
                        key={record.date} 
                        className="group flex flex-col glass-panel rounded-3xl transition-all duration-300 relative overflow-hidden"
                        style={{ borderColor: isExpanded ? themeColor : 'rgba(255,255,255,0.6)' }}
                    >
                        {/* Summary Row */}
                        <div 
                            className="flex flex-col md:flex-row md:items-center p-5 cursor-pointer"
                            onClick={() => toggleExpand(record.date)}
                        >
                             <div className="flex items-center w-full md:w-auto mb-4 md:mb-0">
                                 <div className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl bg-white/80 text-slate-400 mr-5 shrink-0 font-bold shadow-sm border border-slate-100">
                                    <span className="text-[10px] uppercase tracking-wider">{month}</span>
                                    <span className="text-xl text-slate-800">{day}</span>
                                 </div>

                                 <div className="flex-1 mr-8">
                                     <h4 className="font-bold text-lg text-slate-800">{record.displayDate.split(',')[0]}</h4>
                                     <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                         <BarChart3 size={12} />
                                         <span>{record.completedTasks.length} Done</span>
                                         <span className="text-slate-300">|</span>
                                         <span className="text-red-400">{record.missedTasks.length} Left</span>
                                     </div>
                                 </div>
                             </div>

                             {/* Progress Bar Visual */}
                             <div className="flex-1 hidden md:block px-6">
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full rounded-full" 
                                        style={{ width: `${record.score}%`, backgroundColor: themeColor }}
                                    ></div>
                                </div>
                             </div>

                             <div className="flex items-center justify-between md:justify-end gap-6 md:w-40 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 md:pl-4">
                                <div className="text-right">
                                    <span className="block text-2xl font-black tracking-tight" style={{ color: themeColor }}>{record.score}%</span>
                                    <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Efficiency</span>
                                </div>
                                
                                {isExpanded ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
                             </div>
                        </div>

                        {/* Expanded Details View */}
                        {isExpanded && (
                            <div className="px-5 pb-5 pt-0 border-t border-slate-100/50 bg-slate-50/30 animate-in slide-in-from-top-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    
                                    {/* Missed Tasks Column */}
                                    <div className="bg-red-50/50 rounded-2xl p-4 border border-red-100">
                                        <h5 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <XCircle size={14} /> Left Behind
                                        </h5>
                                        {record.missedTasks.length === 0 ? (
                                            <p className="text-sm text-slate-400 italic">Nothing left behind! Perfect day.</p>
                                        ) : (
                                            <ul className="space-y-2">
                                                {record.missedTasks.map((t, i) => (
                                                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-red-300 mt-1.5 shrink-0"></span>
                                                        <span className="line-through opacity-70">{t}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {/* Completed Tasks Column */}
                                    <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100">
                                        <h5 className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <CheckCircle2 size={14} /> Completed
                                        </h5>
                                        {record.completedTasks.length === 0 ? (
                                            <p className="text-sm text-slate-400 italic">No tasks completed.</p>
                                        ) : (
                                            <ul className="space-y-2">
                                                {record.completedTasks.map((t, i) => (
                                                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                                                        {t}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                </div>
                            </div>
                        )}
                    </div>
                )})
            )}
        </div>
    </div>
  );
};