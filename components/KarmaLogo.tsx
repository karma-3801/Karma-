import React from 'react';

interface KarmaLogoProps {
  className?: string;
  size?: number | string;
}

export const KarmaLogo: React.FC<KarmaLogoProps> = ({ className = "", size = "100%" }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xl"
      >
        <defs>
          <linearGradient id="sun-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF9C4" />
            <stop offset="100%" stopColor="#FFD54F" />
          </linearGradient>
          <linearGradient id="petal-purple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E1BEE7" />
            <stop offset="100%" stopColor="#9C27B0" />
          </linearGradient>
          <linearGradient id="petal-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B2EBF2" />
            <stop offset="100%" stopColor="#00BCD4" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          
          {/* Circular path for the background text */}
          <path id="circlePath" d="M 100, 100 m -75, 0 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0" />
        </defs>

        {/* 1. Backward Yoga Text (Subtle Watermark) */}
        <text 
          fill="currentColor" 
          className="opacity-[0.06] font-serif uppercase tracking-[0.3em] select-none"
          fontSize="10"
        >
          <textPath xlinkHref="#circlePath">
            YOGA • BALANCE • MINDFULNESS • ENERGY • PRANA • ZEN •&nbsp;
          </textPath>
        </text>

        {/* 2. Aura / Rays */}
        <g className="animate-pulse-glow" filter="url(#glow)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((rot) => (
            <path
              key={rot}
              d="M100 40 L110 20 L90 20 Z"
              fill="#FFD54F"
              transform={`rotate(${rot} 100 100)`}
              className="opacity-40"
            />
          ))}
        </g>

        {/* 3. Lotus Petals - Back Layer */}
        <path d="M100 100 C70 60 40 80 40 110 C40 140 100 160 100 160 C100 160 160 140 160 110 C160 80 130 60 100 100Z" fill="url(#petal-purple)" opacity="0.6" />
        
        {/* 4. Lotus Petals - Front Layer */}
        <path d="M100 170 C60 170 30 140 40 110 C50 80 100 100 100 100 C100 100 150 80 160 110 C170 140 140 170 100 170Z" fill="url(#petal-cyan)" opacity="0.8" />

        {/* 5. The Sun Character */}
        <g className="animate-float">
          <circle cx="100" cy="100" r="40" fill="url(#sun-grad)" stroke="#F9A825" strokeWidth="2" />
          {/* Eyes */}
          <path d="M85 95 C85 95 90 90 95 95" stroke="#5D4037" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M105 95 C105 95 110 90 115 95" stroke="#5D4037" strokeWidth="2.5" strokeLinecap="round" />
          {/* Smile */}
          <path d="M92 110 C92 110 100 118 108 110" stroke="#5D4037" strokeWidth="2.5" strokeLinecap="round" />
          {/* Star on Forehead */}
          <path d="M100 70 L103 77 L110 77 L105 82 L105 82 L107 89 L100 85 L93 89 L95 82 L90 77 L97 77 Z" fill="white" />
        </g>

        {/* 6. Lower Leaf Detail */}
        <path d="M70 165 C70 165 85 185 100 185 C115 185 130 165 130 165" stroke="#4CAF50" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      </svg>
      
      {/* Karma Text Shadow/Reflection */}
      <div className="absolute -bottom-10 w-full text-center">
         <span className="font-serif text-3xl italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 opacity-90 drop-shadow-sm">Karma</span>
      </div>
    </div>
  );
};