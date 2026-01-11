
import React, { useEffect, useState } from 'react';

interface IdentityWelcomeProps {
  userName: string;
  onComplete: () => void;
}

export const IdentityWelcome: React.FC<IdentityWelcomeProps> = ({ userName, onComplete }) => {
  const [phase, setPhase] = useState<'reveal' | 'blur' | 'exit'>('reveal');

  useEffect(() => {
    // Reveal for 0.8 seconds (faster initial look)
    const blurTimer = setTimeout(() => setPhase('blur'), 800);
    
    // Stay blurred/welcome for 1 second (total 1.8s)
    const exitTimer = setTimeout(() => setPhase('exit'), 1800);
    
    // Complete and remove (total 2.2s)
    const completeTimer = setTimeout(() => onComplete(), 2200);

    return () => {
      clearTimeout(blurTimer);
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[11000] bg-zinc-950 flex flex-col items-center justify-center transition-opacity duration-500 ${phase === 'exit' ? 'opacity-0' : 'opacity-100'}`}>
      
      {/* Background Aura */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-white/5 rounded-full blur-[150px] transition-transform duration-[2000ms] ${phase !== 'reveal' ? 'scale-150' : 'scale-100'}`}></div>
        <div className="sub-pixel-mesh opacity-20"></div>
      </div>

      <div className="relative text-center px-6">
        {/* The Name - Animating Blur and Scale */}
        <h1 
          className={`text-6xl md:text-9xl font-black tracking-tighter text-white transition-all duration-[1000ms] ease-out select-none
            ${phase === 'reveal' ? 'opacity-100 scale-100 blur-0' : 'opacity-40 scale-125 blur-[40px]'}
          `}
        >
          {userName}
        </h1>

        {/* The Welcome Message - Fading In as the name blurs */}
        <div 
          className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-[600ms] delay-200
            ${phase !== 'reveal' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
          `}
        >
          <p className="text-zinc-500 font-sans tracking-[0.5em] uppercase text-[10px] md:text-xs mb-2">
            Identity Verified
          </p>
          <h2 className="text-4xl md:text-6xl font-serif text-white liquid-crystal">
            Welcome to Karma
          </h2>
          
          <div className="mt-8 w-10 h-[1px] bg-white/20 relative overflow-hidden">
             <div className="absolute inset-0 bg-white animate-shimmer" style={{ width: '100%' }}></div>
          </div>
        </div>
      </div>

      {/* Atmospheric corner text */}
      <div className="absolute bottom-12 left-12 flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
        <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Neural Link Established</span>
      </div>
    </div>
  );
};
