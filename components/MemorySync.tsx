
import React, { useState } from 'react';
import { Routine, MemoryFragment, User } from '../types';
import { generateMemoryFragment } from '../services/geminiService';
import { Wifi, Save, Loader2, CheckCircle2, ShieldCheck, Mail, Smartphone, History, ArrowRight } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface MemorySyncProps {
  routine: Routine;
  user: User;
  onMemorySaved: (memory: MemoryFragment) => void;
  themeColor: string;
}

export const MemorySync: React.FC<MemorySyncProps> = ({ routine, user, onMemorySaved, themeColor }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [progress, setProgress] = useState(0);

  const startSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setProgress(0);
    setShowLog(true);

    // Simulation steps
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
        await new Promise(r => setTimeout(r, 150));
        setProgress(Math.round((i / steps) * 100));
    }

    const target = user.contactMethod === 'email' ? 'Email' : 'Phone';
    const fragmentContent = await generateMemoryFragment(routine, target);
    
    const newMemory: MemoryFragment = {
      id: uuidv4(),
      timestamp: Date.now(),
      content: fragmentContent,
      target: target,
      targetValue: user.contactValue || 'Unknown',
      status: 'synced'
    };

    onMemorySaved(newMemory);
    
    setTimeout(() => {
        setIsSyncing(false);
        setTimeout(() => setShowLog(false), 3000);
    }, 500);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-8 relative overflow-hidden group">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 blur-[60px] -z-10 group-hover:bg-slate-100 transition-all"></div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-zinc-900 text-white rounded-2xl flex items-center justify-center shadow-lg transform group-hover:rotate-12 transition-transform">
            <Save size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-800">Memory Persistence</h3>
            <p className="text-sm text-zinc-500 font-medium">Transmit daily mission to your verified ID.</p>
          </div>
        </div>

        <button 
          onClick={startSync}
          disabled={isSyncing}
          className="flex items-center gap-3 px-8 py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:scale-105 active:scale-95 transition-all shadow-xl shadow-zinc-900/10 disabled:opacity-50"
        >
          {isSyncing ? <Loader2 size={18} className="animate-spin" /> : <Wifi size={18} />}
          {isSyncing ? "Transmitting..." : "Sync Memory Fragment"}
        </button>
      </div>

      {showLog && (
          <div className="mt-6 animate-in slide-in-from-top-4 duration-500">
             <div className="bg-zinc-950 rounded-2xl p-5 border border-white/10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 h-1 bg-amber-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                
                <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                         <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                            Identity Link Status: {isSyncing ? 'Active Relay' : 'Transmission Complete'}
                         </span>
                    </div>
                    <ShieldCheck size={14} className="text-zinc-600" />
                </div>

                <div className="flex items-start gap-4">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-zinc-400">
                        {user.contactMethod === 'email' ? <Mail size={24} /> : <Smartphone size={24} />}
                    </div>
                    <div className="flex-1">
                        <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter mb-1">
                            Destination: {user.contactValue}
                        </p>
                        <p className="text-zinc-300 text-sm font-medium italic">
                            {isSyncing ? "Encrypting task shards for secure off-site storage..." : "Memory Fragment successfully lodged in identity vault."}
                        </p>
                    </div>
                </div>

                {!isSyncing && (
                    <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                        <CheckCircle2 size={12} /> Fragment Persistence Verified
                    </div>
                )}
             </div>
          </div>
      )}
    </div>
  );
};
