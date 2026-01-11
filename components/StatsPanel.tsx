import React, { useEffect, useState, useMemo } from 'react';
import { ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, LineChart, Line, YAxis, CartesianGrid } from 'recharts';
import { Task } from '../types';
import { Activity, CheckCircle2, Flame, TrendingUp } from 'lucide-react';

interface StatsPanelProps {
  tasks: Task[];
  themeColor: string;
}

// Helper for animated numbers
const AnimatedNumber: React.FC<{ value: number }> = ({ value }) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let start = displayValue;
        const end = value;
        const duration = 1000; // ms
        const startTime = performance.now();

        const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out quart
            const ease = 1 - Math.pow(1 - progress, 4);
            
            const nextValue = Math.floor(start + (end - start) * ease);
            setDisplayValue(nextValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }, [value]);

    return <span>{displayValue}</span>;
};

export const StatsPanel: React.FC<StatsPanelProps> = ({ tasks, themeColor }) => {
  const completedCount = tasks.filter(t => t.isCompleted).length;
  const totalCount = tasks.length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  
  // Calculate Streak: Average streak of all tasks
  const avgStreak = tasks.length > 0 
    ? Math.round(tasks.reduce((acc, curr) => acc + curr.streak, 0) / tasks.length) 
    : 0;

  // Real Weekly Data Calculation
  const weeklyData = useMemo(() => {
    const days = [];
    const today = new Date();
    // Generate last 7 days including today
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        days.push(d);
    }

    return days.map(dateObj => {
        const dateKey = dateObj.toDateString();
        const isToday = dateKey === today.toDateString();
        const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'narrow' }); // M, T, W...

        let totalPossible = 0;
        let completed = 0;

        tasks.forEach(t => {
            // Include task if created on or before this date
            // Note: Simplification - assumes tasks exist since creation. 
            // In a real DB we'd check created_at. Here we assume current tasks existed.
            // But we can check createdAt from task object
            if (t.createdAt <= dateObj.getTime() + 86400000) {
                 totalPossible++;
                 
                 if (isToday) {
                     if (t.isCompleted) completed++;
                 } else {
                     // Check history
                     const historyEntry = t.history.find(h => h.date === dateKey);
                     if (historyEntry && historyEntry.completed) {
                         completed++;
                     }
                 }
            }
        });

        const val = totalPossible > 0 ? Math.round((completed / totalPossible) * 100) : 0;
        return { name: dayName, completed: val, date: dateKey };
    });
  }, [tasks]);

  // Real Trend Data Calculation (Aggregated by 3-day blocks for smoother line, or just daily over 2 weeks)
  // Let's do last 14 days for trend
  const trendData = useMemo(() => {
      const dataPoints = [];
      const today = new Date();
      
      // Last 7 data points (representing the week)
      // We can reuse weeklyData but formatted for LineChart
      return weeklyData.map((d, i) => ({
          name: i === 6 ? 'Today' : d.name,
          score: d.completed
      }));
  }, [weeklyData]);


  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-full flex flex-col gap-6">
      
      {/* Top Stats Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col items-center justify-center text-center transform hover:scale-105 transition-transform duration-300">
            <Flame size={24} className="mb-2 text-orange-500 animate-pulse" />
            <span className="text-3xl font-bold text-slate-800">
                <AnimatedNumber value={avgStreak} />
            </span>
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">Avg Streak</span>
        </div>
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col items-center justify-center text-center transform hover:scale-105 transition-transform duration-300">
            <CheckCircle2 size={24} style={{ color: themeColor }} className="mb-2" />
            <span className="text-3xl font-bold text-slate-800">
                <AnimatedNumber value={percentage} />%
            </span>
            <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">Today</span>
        </div>
      </div>

      {/* Bar Chart Area */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Activity size={14}/>
            Daily Activity
        </h3>
        <div className="h-32 w-full mb-4">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                    <XAxis dataKey="name" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                    <Tooltip 
                        cursor={{fill: '#f1f5f9'}}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                    />
                    <Bar 
                        dataKey="completed" 
                        fill={themeColor} 
                        radius={[4, 4, 0, 0]} 
                        barSize={20}
                        animationDuration={1500}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart Area */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp size={14}/>
            Productivity Trend
        </h3>
        <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{fontSize: 10}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fontSize: 10}} axisLine={false} tickLine={false} hide />
                    <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                    />
                    <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke={themeColor} 
                        strokeWidth={2} 
                        dot={{ fill: 'white', stroke: themeColor, strokeWidth: 2, r: 4 }} 
                        activeDot={{ r: 6 }}
                        animationDuration={2000}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};