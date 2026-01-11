
import React, { useState, useRef, useEffect } from 'react';
import { X, Play, Pause, Volume2, VolumeX, RotateCcw, Sparkles, Zap, ShieldCheck, Activity, Cpu, Database, Network } from 'lucide-react';

interface AppOverviewProps {
  onClose: () => void;
  themeColor: string;
}

export const AppOverview: React.FC<AppOverviewProps> = ({ onClose, themeColor }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isNeuralTourEnabled, setIsNeuralTourEnabled] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playPromiseRef = useRef<Promise<void> | null>(null);

  // Handle initialization and cleanup
  useEffect(() => {
    let isMounted = true;

    const startPlayback = async () => {
      if (videoRef.current) {
        try {
          playPromiseRef.current = videoRef.current.play();
          await playPromiseRef.current;
          if (isMounted) {
            setIsPlaying(true);
          }
        } catch (error) {
          console.debug("Playback failed or was interrupted:", error);
        }
      }
    };

    startPlayback();

    return () => {
      isMounted = false;
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = ""; 
        videoRef.current.load();
      }
    };
  }, []);

  const togglePlay = async () => {
    if (!videoRef.current) return;

    try {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        playPromiseRef.current = videoRef.current.play();
        await playPromiseRef.current;
        setIsPlaying(true);
      }
    } catch (error) {
      console.debug("Toggle play interrupted:", error);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleNeuralTour = () => {
    setIsNeuralTourEnabled(!isNeuralTourEnabled);
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-zinc-950 flex flex-col items-center justify-center animate-in fade-in duration-700">
      {/* Background Refraction */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.03)_0%,_transparent_70%)]"></div>
        <div className="sub-pixel-mesh opacity-20"></div>
      </div>

      {/* Close Button */}
      <button 
        onClick={onClose}
        className="absolute top-8 right-8 z-[2100] p-4 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all backdrop-blur-xl group"
      >
        <X size={24} className="text-white group-hover:rotate-90 transition-transform" />
      </button>

      {/* Video Container */}
      <div className="relative w-full max-w-6xl aspect-video rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/5 group">
        <video 
          ref={videoRef}
          loop 
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover"
          poster="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200"
        >
          <source src="https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-interface-with-moving-lines-and-dots-34471-large.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Neural Tour HUD Overlays */}
        {isNeuralTourEnabled && (
            <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden animate-in fade-in duration-500">
                {/* Sweeping Scanning Line */}
                <div className="absolute top-0 bottom-0 w-[2px] bg-white/20 shadow-[0_0_20px_rgba(255,255,255,0.5)] animate-drift" style={{ left: '0%', animationDuration: '4s' }}></div>
                
                {/* Hexagonal Grid Overlay */}
                <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/hexellence.png')]"></div>

                {/* Telemetry Corner 1: CPU/Processing */}
                <div className="absolute top-12 left-12 flex flex-col gap-2 animate-in slide-in-from-left-4 duration-1000">
                    <div className="flex items-center gap-2 text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">
                        <Cpu size={12} /> Core Processor
                    </div>
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="w-1 h-4 bg-emerald-500/40 rounded-full animate-pulse" style={{ animationDelay: `${i * 0.1}s` }}></div>
                        ))}
                    </div>
                </div>

                {/* Telemetry Corner 2: Habit Database */}
                <div className="absolute top-12 right-12 text-right animate-in slide-in-from-right-4 duration-1000">
                    <div className="flex items-center justify-end gap-2 text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">
                        Task Sharding <Database size={12} />
                    </div>
                    <p className="font-mono text-[10px] text-white/20 mt-1">UUID: 8F22-SYNC-01</p>
                </div>

                {/* Center Target Box */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-white/10 rounded-3xl flex items-center justify-center">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white/30 rounded-tl-lg"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white/30 rounded-tr-lg"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white/30 rounded-bl-lg"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white/30 rounded-br-lg"></div>
                    <div className="flex flex-col items-center gap-2">
                        <Activity size={24} className="text-white/20 animate-pulse" />
                        <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em]">Tracking Intent</span>
                    </div>
                </div>

                {/* Network Link Bar */}
                <div className="absolute bottom-32 left-12 right-12 flex items-center gap-4 animate-in slide-in-from-bottom-4 duration-1000">
                    <Network size={16} className="text-white/30" />
                    <div className="flex-1 h-[2px] bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-white/20 animate-shimmer" style={{ width: '75%' }}></div>
                    </div>
                    <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Neural Link: 98%</span>
                </div>
            </div>
        )}

        {/* Cinematic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/40 opacity-60 group-hover:opacity-40 transition-opacity pointer-events-none"></div>
        
        {/* Mission Overlay */}
        <div className="absolute bottom-12 left-12 right-12 z-20 pointer-events-none">
            <div className="flex items-center gap-3 mb-4 animate-in slide-in-from-left-4 duration-1000">
                <Sparkles size={16} className="text-white animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/60">System Protocol: Karma v4.0</span>
            </div>
            <h1 className="text-5xl font-serif text-white mb-6 drop-shadow-2xl">Restoring Universal Equilibrium</h1>
            <p className="text-zinc-400 text-lg max-w-2xl leading-relaxed italic animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-300">
                Karma is more than a dashboard. It is a neural architecture designed to align your daily intent with the flow of the universe. Achieve mastery over time and habit.
            </p>
        </div>

        {/* Player Controls */}
        <div className="absolute bottom-0 left-0 w-full p-8 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-50">
            <div className="flex items-center gap-4 pointer-events-auto">
                <button onClick={togglePlay} className="p-4 bg-white/10 hover:bg-white/20 rounded-2xl backdrop-blur-md border border-white/10 transition-all text-white">
                    {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <button onClick={toggleMute} className="p-4 bg-white/10 hover:bg-white/20 rounded-2xl backdrop-blur-md border border-white/10 transition-all text-white">
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
            </div>
            
            <div className="flex items-center gap-6 pointer-events-auto">
                <button 
                  onClick={toggleNeuralTour}
                  className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl border ${
                    isNeuralTourEnabled 
                    ? 'bg-white text-zinc-950 border-white' 
                    : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'
                  }`}
                >
                    <Zap size={14} className={isNeuralTourEnabled ? 'animate-pulse' : ''} />
                    {isNeuralTourEnabled ? 'Neural Tour Active' : 'Enable Neural Tour'}
                </button>
            </div>
        </div>
      </div>

      {/* Interactive Footer */}
      <div className="mt-12 flex items-center gap-12 text-zinc-500">
        <div className="flex items-center gap-2">
            <ShieldCheck size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">End-to-End Visual Sync</span>
        </div>
        <div className="w-px h-4 bg-white/10"></div>
        <div className="flex items-center gap-2 group cursor-pointer" onClick={onClose}>
            <span className="text-[10px] font-black uppercase tracking-widest group-hover:text-white transition-colors">Enter Dashboard</span>
            <RotateCcw size={16} className="group-hover:rotate-180 transition-transform" />
        </div>
      </div>
    </div>
  );
};
