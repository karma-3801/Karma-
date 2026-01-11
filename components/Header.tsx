
import React, { useEffect, useState } from 'react';
import { DurationType } from '../types';
import { Clock, Edit2, Calendar, History, PlayCircle, Zap } from 'lucide-react';

interface HeaderProps {
  routineName: string;
  userName: string;
  duration: DurationType;
  customEndDate?: number;
  themeColor: string;
  onRename: () => void;
  weekdays?: string[];
  onHistoryClick: () => void;
  onOverviewClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  routineName, 
  userName, 
  duration, 
  customEndDate, 
  themeColor, 
  onRename, 
  weekdays = [], 
  onHistoryClick,
  onOverviewClick
}) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  
  const isRestDay = weekdays.length > 0 && !weekdays.includes(new Date().toLocaleDateString('en-US', { weekday: 'short' }));

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      let end = new Date();
      
      switch (duration) {
        case 'Day':
          end.setHours(23, 59, 59, 999);
          break;
        case 'Week':
          const day = now.getDay();
          const diff = now.getDate() - day + (day === 0 ? 0 : 7); 
          end = new Date(now.setDate(diff));
          end.setHours(23, 59, 59, 999);
          break;
        case 'Month':
          end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          end.setHours(23, 59, 59, 999);
          break;
        case 'Year':
          end = new Date(now.getFullYear(), 11, 31);
          end.setHours(23, 59, 59, 999);
          break;
        case 'Custom':
          if (customEndDate) {
            end = new Date(customEndDate);
            if (end.getTime() < now.getTime()) {
                 end = now; 
            }
          } else {
            end.setHours(23, 59, 59, 999);
          }
          break;
        default:
          end.setHours(23, 59, 59, 999);
      }

      const diffMs = end.getTime() - new Date().getTime();
      if (diffMs <= 0) return "00:00:00";

      const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

      const daysLeft = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      if (daysLeft > 0) {
          return `${daysLeft}d ${hours}h ${minutes}m`;
      }

      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    
    setTimeLeft(calculateTimeLeft());

    return () => clearInterval(timer);
  }, [duration, customEndDate]);

  const getSubtext = () => {
      if (isRestDay) return "Rest Day • Recharging";
      
      switch(duration) {
          case 'Day': return "Resets at midnight";
          case 'Week': return "Resets on Sunday";
          case 'Month': return "Resets at end of month";
          case 'Year': return "Annual Goal";
          case 'Custom': 
            if (customEndDate) {
                return `Ends ${new Date(customEndDate).toLocaleDateString()}`;
            }
            return "Custom Duration";
          default: return "";
      }
  };

  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 gap-6 animate-in slide-in-from-top-4 duration-500">
      <div>
        <div className="flex items-center gap-3 group">
          <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-1">
                 Active Protocol
              </span>
              <div className="flex items-center gap-3">
                  <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tighter leading-none group-hover:text-slate-600 transition-colors">
                    {routineName || "Unassigned Routine"}
                  </h1>
                  <button 
                    onClick={onRename}
                    className="p-2 text-slate-300 hover:text-[var(--color-primary)] hover:bg-slate-100 rounded-full transition-all"
                    title="Rename Routine"
                  >
                    <Edit2 size={18} />
                  </button>
              </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-4 text-slate-500 font-medium text-sm">
            <div className="flex items-center gap-2 bg-zinc-900 text-white px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest shadow-lg">
                <Zap size={12} className="text-yellow-400" />
                {userName}
            </div>
            <span className="text-slate-300 mx-1">|</span>
            <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg ${isRestDay ? 'bg-amber-100 text-amber-700' : 'bg-slate-100'}`}>
                <Calendar size={14} />
                {isRestDay ? 'Rest Day' : new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
            <span className="text-slate-300">•</span>
            <span>{getSubtext()}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
        <button 
            onClick={onOverviewClick}
            className="flex items-center gap-2 px-6 py-4 bg-white hover:bg-zinc-50 rounded-2xl shadow-sm border border-slate-100 text-zinc-900 font-black text-xs uppercase tracking-widest transition-all group"
        >
            <div className="w-8 h-8 bg-zinc-900 text-white rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                <PlayCircle size={18} />
            </div>
            Watch Overview
        </button>

        <button 
            onClick={onHistoryClick}
            className="flex flex-col items-center justify-center bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-100 text-slate-400 hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-all h-[74px] w-[74px] md:w-auto md:aspect-square"
            title="View History & Records"
        >
            <History size={24} className="mb-1" />
            <span className="text-[10px] font-bold uppercase tracking-wider hidden md:block">Records</span>
        </button>

        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-100 h-[74px] flex-1 lg:flex-none min-w-[180px]">
            <div className="p-2 bg-slate-50 rounded-xl text-slate-400">
                <Clock size={20} />
            </div>
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time Remaining</p>
                <p className="text-xl font-extrabold text-slate-800 tabular-nums tracking-tight">
                    {timeLeft || "--:--:--"}
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};
