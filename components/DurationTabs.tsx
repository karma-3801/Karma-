import React from 'react';
import { DurationType } from '../types';

interface DurationTabsProps {
  current: DurationType;
  onChange: (d: DurationType) => void;
  themeColor: string;
}

const DURATIONS: DurationType[] = ['Day', 'Week', 'Month', 'Year', 'Custom'];

export const DurationTabs: React.FC<DurationTabsProps> = ({ current, onChange, themeColor }) => {
  return (
    <div className="flex p-1.5 bg-slate-100 rounded-xl mb-6 w-full md:w-fit overflow-x-auto">
      {DURATIONS.map((dur) => {
        const isActive = current === dur;
        return (
          <button
            key={dur}
            onClick={() => onChange(dur)}
            className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-semibold rounded-lg transition-all duration-200 whitespace-nowrap ${
              isActive 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
            }`}
            style={isActive ? { color: themeColor } : {}}
          >
            {dur}
          </button>
        );
      })}
    </div>
  );
};