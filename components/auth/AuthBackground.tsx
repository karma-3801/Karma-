import React from 'react';

export const AuthBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-zinc-950 -z-10 overflow-hidden">
        {/* Static gradient mesh instead of heavy animated blur for performance */}
        <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-[radial-gradient(circle_at_center,_rgba(39,39,42,0.4)_0%,_transparent_60%)]"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-[100%] h-[100%] bg-[radial-gradient(circle_at_center,_rgba(24,24,27,0.8)_0%,_transparent_60%)]"></div>
        
        {/* Noise texture */}
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none"></div>
    </div>
  );
};