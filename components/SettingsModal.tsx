import React, { useState } from 'react';
import { X, LogOut, User as UserIcon, Palette, Save, Check } from 'lucide-react';
import { User, ThemeSettings, ThemeName } from '../types';
import { THEMES } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onUpdateProfile: (name: string, avatar: string) => void;
  themeSettings: ThemeSettings;
  onUpdateTheme: (settings: ThemeSettings) => void;
  onLogout: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateProfile,
  themeSettings,
  onUpdateTheme,
  onLogout
}) => {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar || '');
  
  if (!isOpen) return null;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(name, avatar);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Settings</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-8">
            
            {/* Theme Section */}
            <section>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Palette size={16} /> Theme Customization
                </h3>

                {/* Predefined Themes */}
                <div className="grid grid-cols-4 gap-3 mb-6">
                    {(Object.keys(THEMES) as ThemeName[]).filter(t => t !== 'Custom').map((themeKey) => {
                        const theme = THEMES[themeKey];
                        const isActive = themeSettings.color.toLowerCase() === theme.color.toLowerCase();
                        
                        return (
                            <button
                                key={themeKey}
                                onClick={() => onUpdateTheme({ ...themeSettings, color: theme.color })}
                                className={`relative flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-200 border-2 ${
                                    isActive 
                                    ? 'bg-slate-50 border-[var(--color-primary)] shadow-sm' 
                                    : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <div 
                                    className="w-8 h-8 rounded-full shadow-sm ring-1 ring-black/5" 
                                    style={{ backgroundColor: theme.color }} 
                                />
                                <span className={`text-xs font-medium ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                                    {theme.name}
                                </span>
                                {isActive && (
                                    <div className="absolute top-2 right-2 text-[var(--color-primary)] bg-white rounded-full p-0.5 shadow-sm">
                                        <Check size={10} strokeWidth={3} />
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Customization Controls */}
                <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between">
                         <div>
                            <label className="block text-sm font-semibold text-slate-700">Custom Color</label>
                            <p className="text-[10px] text-slate-400 mt-0.5">Fine-tune your primary brand color</p>
                         </div>
                         <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm hover:border-slate-300 transition-colors">
                             <span className="font-mono text-xs text-slate-500 uppercase">{themeSettings.color}</span>
                             <div className="relative overflow-hidden w-6 h-6 rounded-full border border-slate-200 ring-1 ring-slate-100">
                                <input 
                                    type="color" 
                                    value={themeSettings.color}
                                    onChange={(e) => onUpdateTheme({ ...themeSettings, color: e.target.value })}
                                    className="absolute inset-0 w-[150%] h-[150%] -top-1/4 -left-1/4 cursor-pointer p-0 border-0"
                                />
                             </div>
                         </div>
                    </div>
                    
                    <div className="pt-4 border-t border-slate-200/50">
                        <div className="flex justify-between mb-2">
                             <label className="block text-sm font-semibold text-slate-700">Interface Opacity</label>
                             <span className="text-xs font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm">
                                {Math.round(themeSettings.opacity * 100)}%
                             </span>
                        </div>
                        <input 
                            type="range" 
                            min="0.2" 
                            max="1" 
                            step="0.05"
                            value={themeSettings.opacity}
                            onChange={(e) => onUpdateTheme({ ...themeSettings, opacity: parseFloat(e.target.value) })}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)]"
                        />
                         <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-medium px-1">
                            <span>Glass Effect</span>
                            <span>Solid Fill</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Profile Section */}
            <section>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <UserIcon size={16} /> Profile
                </h3>
                <form onSubmit={handleProfileSave} className="space-y-4" autoComplete="off">
                    <div className="flex items-center gap-4 mb-4">
                        <img src={avatar || "https://picsum.photos/100"} alt="Preview" className="w-16 h-16 rounded-full border-2 border-slate-200 object-cover" />
                        <div className="flex-1">
                             <label className="block text-xs font-semibold text-slate-500 mb-1">Avatar URL</label>
                             <input 
                                type="text"
                                value={avatar}
                                onChange={(e) => setAvatar(e.target.value)}
                                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-200"
                                placeholder="https://..."
                                autoComplete="off"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Display Name</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-200"
                                autoComplete="off"
                            />
                            <button type="submit" className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm font-bold hover:opacity-90 transition-opacity">
                                <Save size={16} />
                            </button>
                        </div>
                    </div>
                    
                    <button 
                        type="button" 
                        onClick={onLogout}
                        className="w-full mt-4 flex items-center justify-center gap-2 py-3 bg-red-50 text-red-500 font-bold rounded-xl hover:bg-red-100 transition-colors"
                    >
                        <LogOut size={18} />
                        Log Out
                    </button>
                </form>
            </section>
        </div>
      </div>
    </div>
  );
};