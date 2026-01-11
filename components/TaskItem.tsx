
import React, { useState } from 'react';
import { Task } from '../types';
import { Trash2, GripVertical, Edit2, Check as SaveIcon, X, Wand2, Zap } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newTitle: string) => void;
  onLaunchTutorial?: (task: Task) => void;
  themeColor: string;
  index?: number;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onEdit, onLaunchTutorial, themeColor, index = 0 }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const handleSave = () => {
    if (editTitle.trim()) {
        onEdit(task.id, editTitle);
        setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') handleSave();
      if (e.key === 'Escape') {
          setEditTitle(task.title);
          setIsEditing(false);
      }
  };

  return (
    <div 
        className={`group flex items-center gap-4 p-4 mb-3 glass-panel rounded-2xl transition-all duration-300 hover:translate-y-[-2px] hover:shadow-md animate-slide-in-up ${task.isCompleted ? 'bg-slate-50/50' : 'bg-white/60'}`}
        style={{ 
            borderColor: task.isCompleted ? 'rgba(203, 213, 225, 0.4)' : undefined,
            animationDelay: `${index * 0.08}s`,
            opacity: 0 // Start invisible for animation
        }}
    >
      <div className="cursor-grab text-slate-300 hover:text-slate-500 transition-colors">
        <GripVertical size={18} />
      </div>

      <button 
        onClick={() => onToggle(task.id)}
        className={`relative w-7 h-7 rounded-full border-[2.5px] flex items-center justify-center transition-all duration-300 shrink-0 ${
            task.isCompleted 
            ? 'bg-transparent border-[var(--color-primary)]' 
            : 'border-slate-300 hover:border-[var(--color-primary)] bg-white'
        }`}
        style={task.isCompleted ? { borderColor: themeColor } : {}}
      >
        {task.isCompleted && (
            <div className="absolute inset-0 rounded-full flex items-center justify-center animate-pop-check bg-[var(--color-primary)]" style={{ backgroundColor: themeColor }}>
                 <svg 
                    width="14" 
                    height="14" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="4" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    className="text-white"
                 >
                    <polyline points="20 6 9 17 4 12" />
                 </svg>
            </div>
        )}
      </button>

      <div className="w-12 h-12 flex items-center justify-center bg-white rounded-xl text-xl shrink-0 shadow-sm border border-slate-100">
        {task.emoji}
      </div>

      <div className="flex-1 min-w-0">
        {isEditing ? (
            <div className="flex items-center gap-2">
                <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-100 bg-white/80"
                />
                <button onClick={handleSave} className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"><SaveIcon size={16}/></button>
                <button onClick={() => setIsEditing(false)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><X size={16}/></button>
            </div>
        ) : (
            <>
                <div className="flex items-center gap-2">
                    <p className={`font-semibold text-base transition-all duration-300 truncate ${
                        task.isCompleted ? 'text-slate-400 line-through decoration-slate-300 decoration-2' : 'text-slate-800'
                    }`}>
                        {task.title}
                    </p>
                    {task.hasTutorial && !task.isCompleted && (
                        <button 
                            onClick={() => onLaunchTutorial?.(task)}
                            className="flex items-center gap-1.5 px-2 py-0.5 bg-zinc-900 text-white text-[9px] font-black uppercase rounded-lg hover:scale-105 transition-all shadow-lg animate-pulse"
                        >
                            <Zap size={8} className="text-yellow-400" /> Tutorial AI
                        </button>
                    )}
                </div>
                <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100/80 px-2 py-0.5 rounded-md mt-1 border border-slate-200/50">
                    {task.category}
                </span>
            </>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {!isEditing && (
            <button 
                onClick={() => setIsEditing(true)}
                className="p-2 text-slate-400 hover:text-[var(--color-primary)] hover:bg-slate-50 rounded-xl transition-all"
                title="Edit Task"
            >
                <Edit2 size={18} />
            </button>
        )}
        <button 
            onClick={() => onDelete(task.id)}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            title="Delete Task"
        >
            <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};
