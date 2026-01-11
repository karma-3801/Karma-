import React from 'react';
import { THEMES } from '../constants';
import { ThemeName } from '../types';
import { Palette } from 'lucide-react';

interface QuickActionsProps {
  currentTheme: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({ currentTheme, onThemeChange }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Palette size={20} className="text-slate-400"/>
        Theme
      </h3>
      
      <div className="flex flex-wrap gap-3">
        {(Object.keys(THEMES) as ThemeName[]).map((themeKey) => {
            const theme = THEMES[themeKey];
            const isActive = currentTheme === themeKey;
            
            return (
                <button
                    key={themeKey}
                    onClick={() => onThemeChange(themeKey)}
                    className={`group relative w-12 h-12 rounded-full border-2 transition-all duration-200 ${isActive ? 'scale-110 shadow-md ring-2 ring-offset-2 ring-slate-200' : 'hover:scale-105 border-transparent'}`}
                    style={{ backgroundColor: theme.color, borderColor: isActive ? 'white' : 'transparent' }}
                    title={theme.name}
                    aria-label={`Select ${theme.name} theme`}
                >
                    {isActive && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-3 h-3 bg-white rounded-full shadow-sm" />
                        </div>
                    )}
                </button>
            );
        })}
      </div>
    </div>
  );
};
