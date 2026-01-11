
import React, { useState, useEffect } from 'react';
import { CATEGORIES, EMOJIS } from '../constants';
import { Plus, X, Wand2 } from 'lucide-react';
import { Task } from '../types';
import { enhanceTaskInput, getSmartSuggestions } from '../services/geminiService';
import { SmartSuggestions } from './SmartSuggestions';

interface AddTaskProps {
  onAdd: (task: Omit<Task, 'id' | 'createdAt' | 'streak' | 'history'>) => void;
  themeColor: string;
  onCancel: () => void;
  routineName: string;
  duration: string;
  existingTasks?: Task[]; // Pass existing tasks for context
}

export const AddTask: React.FC<AddTaskProps> = ({ onAdd, themeColor, onCancel, routineName, existingTasks = [] }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Smart Suggestion State
  const [suggestions, setSuggestions] = useState<Partial<Task>[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionCategory, setSuggestionCategory] = useState('All');

  // Load initial suggestions based on routine context
  useEffect(() => {
    fetchSuggestions(suggestionCategory);
  }, [suggestionCategory]);

  const fetchSuggestions = async (cat: string) => {
    setLoadingSuggestions(true);
    const existingTitles = existingTasks.map(t => t.title);
    const results = await getSmartSuggestions(routineName, existingTitles, cat);
    setSuggestions(results);
    setLoadingSuggestions(false);
  };

  const handleCategoryChange = (cat: string) => {
      setSuggestionCategory(cat);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title, category, isCompleted: false, emoji, hasTutorial: false });
    setTitle('');
    
    const currentList = existingTasks.map(t => t.title).concat([title]);
    getSmartSuggestions(routineName, currentList, suggestionCategory).then(setSuggestions);
  };

  const handleSmartAdd = async () => {
    if (!title.trim()) return;
    setIsProcessing(true);
    const enhanced = await enhanceTaskInput(title);
    onAdd({ 
        title: enhanced.title || title, 
        category: enhanced.category || category, 
        isCompleted: false, 
        emoji: enhanced.emoji || emoji,
        hasTutorial: enhanced.hasTutorial || false
    });
    setIsProcessing(false);
    onCancel();
  };

  const handleSuggestionSelect = (task: Partial<Task>) => {
      onAdd({
          title: task.title || "New Task",
          category: task.category || "General",
          emoji: task.emoji || "📌",
          isCompleted: false,
          hasTutorial: task.hasTutorial || false
      });
      setSuggestions(prev => prev.filter(p => p.title !== task.title));
      const currentList = existingTasks.map(t => t.title).concat([task.title || '']);
      getSmartSuggestions(routineName, currentList, suggestionCategory).then(setSuggestions);
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl p-6 rounded-[2rem] border border-white/50 shadow-lg mb-6 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            New Task
            {isProcessing && <span className="text-xs font-normal text-indigo-500 animate-pulse bg-indigo-50 px-2 py-1 rounded-full">AI is refining...</span>}
        </h4>
        <button onClick={onCancel} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
        </button>
      </div>

      <div className="space-y-4">
        {/* Smart Suggestions Area */}
        <SmartSuggestions 
            suggestions={suggestions} 
            isLoading={loadingSuggestions} 
            onSelect={handleSuggestionSelect} 
            label={`Suggested for "${routineName}"`}
            onCategoryChange={handleCategoryChange}
        />

        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. 'Gym' or 'Read book'"
                    className="w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-slate-100 text-base shadow-inner transition-all"
                    autoFocus
                    disabled={isProcessing}
                />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
                <button
                    type="button"
                    onClick={handleSmartAdd}
                    disabled={!title.trim() || isProcessing}
                    className="flex items-center justify-center gap-2 py-3.5 bg-slate-50 text-slate-600 text-sm font-bold rounded-2xl hover:bg-slate-100 transition-colors disabled:opacity-50 border border-slate-200"
                >
                    <Wand2 size={18} />
                    Smart Add
                </button>
                <button
                    type="submit"
                    disabled={!title.trim() || isProcessing}
                    className="w-full py-3.5 text-white text-sm font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                    style={{ backgroundColor: themeColor }}
                >
                    Manual Add
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};
