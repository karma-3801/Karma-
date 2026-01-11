import React, { useEffect, useState } from 'react';
import { Routine } from '../types';
import { generateMotivation } from '../services/geminiService';
import { Sparkles, RefreshCw } from 'lucide-react';

interface MotivationWidgetProps {
  routine: Routine;
  themeColor: string;
}

export const MotivationWidget: React.FC<MotivationWidgetProps> = ({ routine, themeColor }) => {
  const [content, setContent] = useState<{ message: string; subtext: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchMotivation = async () => {
    setLoading(true);
    const result = await generateMotivation(routine);
    setContent(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchMotivation();
  }, [routine.tasks.length]); // Refresh when tasks count changes (major event)

  if (!content && loading) return <div className="animate-pulse h-24 bg-white rounded-2xl mb-6"></div>;
  if (!content) return null;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: themeColor }}></div>
        
        <div className="flex justify-between items-start">
            <div className="z-10 relative">
                <div className="flex items-center gap-2 mb-2">
                    <Sparkles size={16} className="text-yellow-500" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Daily Insight</span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-1 leading-tight">"{content.message}"</h3>
                <p className="text-slate-500 text-sm">{content.subtext}</p>
            </div>

            <button 
                onClick={fetchMotivation}
                disabled={loading}
                className="text-slate-300 hover:text-slate-500 transition-colors p-1"
                title="Refresh Insight"
            >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
        </div>
        
        {/* Decorative background element */}
        <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full opacity-5" style={{ backgroundColor: themeColor }}></div>
    </div>
  );
};
