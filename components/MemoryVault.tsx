
import React from 'react';
import { MemoryFragment } from '../types';
import { History, Mail, Smartphone, ExternalLink, Clock } from 'lucide-react';

interface MemoryVaultProps {
  memories: MemoryFragment[];
  themeColor: string;
}

export const MemoryVault: React.FC<MemoryVaultProps> = ({ memories, themeColor }) => {
  if (memories.length === 0) return null;

  return (
    <div className="mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-zinc-100 rounded-xl text-zinc-600">
                <History size={20} />
            </div>
            <h2 className="text-2xl font-black text-zinc-800 tracking-tight">Memory Vault</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {memories.sort((a,b) => b.timestamp - a.timestamp).map((mem) => (
                <div key={mem.id} className="glass-panel p-6 rounded-[2rem] hover:shadow-xl transition-all duration-300 group border-white/40">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2 text-zinc-400">
                            <Clock size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">
                                {new Date(mem.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-zinc-50 rounded-lg border border-zinc-100 text-[10px] font-black uppercase text-zinc-500">
                            {mem.target === 'Email' ? <Mail size={10} /> : <Smartphone size={10} />}
                            {mem.target}
                        </div>
                    </div>
                    
                    <p className="text-zinc-800 font-medium text-sm leading-relaxed mb-4 italic">
                        "{mem.content}"
                    </p>

                    <div className="flex items-center justify-between border-t border-slate-50 pt-4">
                        <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-tighter">
                            Relayed to: {mem.targetValue}
                        </span>
                        <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center">
                            <ExternalLink size={10} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};
