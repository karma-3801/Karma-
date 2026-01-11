import React, { useEffect, useState } from 'react';
import { KarmaLogo } from './KarmaLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(true);
  const [animatingOut, setAnimatingOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatingOut(true);
      setTimeout(() => {
        setVisible(false);
        onComplete();
      }, 800);
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div 
      className={`fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-zinc-950 transition-all duration-1000 ease-in-out ${
        animatingOut ? 'opacity-0 scale-110 blur-2xl' : 'opacity-100'
      }`}
    >
      {/* Background Refraction & Star Field */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-500/10 via-amber-500/10 to-emerald-500/10 rounded-full blur-[150px] animate-pulse"></div>
        <div className="sub-pixel-mesh opacity-30"></div>
        
        {/* Twinkling particles */}
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              top: Math.random() * 100 + '%',
              left: Math.random() * 100 + '%',
              animationDelay: Math.random() * 5 + 's',
              opacity: Math.random() * 0.5
            }}
          />
        ))}
      </div>

      {/* Animated Logo Container */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative">
          {/* Radiant Backlight */}
          <div className="absolute inset-0 bg-gradient-to-tr from-pink-400/20 via-yellow-300/20 to-cyan-400/20 blur-[80px] rounded-full animate-float scale-150"></div>
          
          <div className="relative animate-bounce-slow">
            <KarmaLogo size={280} />
          </div>
        </div>

        <div className="mt-16 overflow-hidden text-center">
          <p className="text-zinc-400 font-sans tracking-[0.4em] uppercase text-[10px] md:text-xs animate-text-slide-up opacity-0 [animation-fill-mode:forwards] [animation-delay:0.8s]">
            Restoring Universal Equilibrium
          </p>
        </div>
      </div>

      {/* Progress Line */}
      <div className="absolute bottom-16 w-32 h-[1px] bg-zinc-800 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer" style={{ width: '100%', animationDuration: '1.5s' }}></div>
      </div>
    </div>
  );
};