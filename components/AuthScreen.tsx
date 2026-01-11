import React from 'react';
import { AuthBackground } from './auth/AuthBackground';
import { LoginForm } from './auth/LoginForm';
import { HeroSlider } from './auth/HeroSlider';

export const AuthScreen: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4 relative overflow-hidden font-sans">
      <AuthBackground />
      
      <div className="w-full max-w-5xl relative z-20">
        <div className="bg-zinc-900/40 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/10 overflow-hidden flex flex-col-reverse md:flex-row min-h-[650px] relative">
            <LoginForm />
            <HeroSlider />
        </div>
      </div>
    </div>
  );
};