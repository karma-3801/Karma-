import React, { useState } from 'react';
import { Sparkles, Plus, Loader2 } from 'lucide-react';
import { Task } from '../types';

interface SmartSuggestionsProps {
  suggestions: Partial<Task>[];
  onSelect: (task: Partial<Task>) => void;
  isLoading: boolean;
  label?: string;
  onCategoryChange?: (category: string) => void;
}

const CATEGORIES = ['All', 'Health', 'Work', 'Learning', 'Home', 'Mindfulness'];

export const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({ suggestions, onSelect, isLoading, label = "AI Suggestions", onCategoryChange }) => {
  const [activeCategory, setActiveCategory] = useState('All');

  const handleCategoryClick = (cat: string) => {
    setActiveCategory(cat);
    if (onCategoryChange) {
      onCategoryChange(cat);
    }
  };

  return (
    <div className="w-full animate-in fade-in slide-in-from-top-2 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-indigo-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
        </div>
        
        {/* Category Filter Tabs */}
        {onCategoryChange && (
            <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat}
                        onClick={(e) => { e.preventDefault(); handleCategoryClick(cat); }}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide transition-all whitespace-nowrap border ${
                            activeCategory === cat 
                            ? 'bg-indigo-500 text-white border-indigo-500 shadow-sm' 
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        )}
      </div>
      
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide snap-x">
        {isLoading ? (
           // Loading Skeletons
           Array(3).fill(0).map((_, i) => (
             <div key={i} className="flex-shrink-0 w-48 h-14 bg-slate-50 border border-slate-100 rounded-xl animate-pulse" />
           ))
        ) : suggestions.length === 0 ? (
             <div className="flex items-center justify-center w-full py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                 <p className="text-xs text-slate-400 italic">No suggestions found for this category.</p>
             </div>
        ) : (
          suggestions.map((task, idx) => (
            <button
              key={idx}
              onClick={(e) => { e.preventDefault(); onSelect(task); }}
              className="group flex-shrink-0 flex items-center gap-3 px-4 py-3 bg-white/60 hover:bg-white border border-slate-200/60 hover:border-indigo-200 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md snap-start text-left min-w-[180px]"
            >
              <span className="text-lg filter grayscale group-hover:grayscale-0 transition-all">{task.emoji}</span>
              <div className="flex flex-col flex-1 min-w-0">
                 <span className="text-sm font-bold text-slate-700 group-hover:text-indigo-900 leading-tight truncate w-full">{task.title}</span>
                 <span className="text-[10px] text-slate-400 uppercase tracking-wide group-hover:text-indigo-400">{task.category}</span>
              </div>
              <div className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-indigo-50 text-slate-400 group-hover:text-indigo-500 flex items-center justify-center ml-2 transition-colors shrink-0">
                  <Plus size={14} strokeWidth={3} />
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};