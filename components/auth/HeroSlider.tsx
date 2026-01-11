import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=800&auto=format&fit=crop",
    alt: "Anime Fighter",
    quote: "Awaken Your Power",
    subtext: "Consistency is the key that unlocks potential.",
    style: { filter: 'grayscale(100%) contrast(1.3) brightness(0.8)', objectPosition: 'center' }
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop",
    alt: "Gym Silhouette",
    quote: "Forge Your Discipline",
    subtext: "The pain you feel today is the strength you feel tomorrow.",
    style: { filter: 'grayscale(100%) contrast(1.2) brightness(0.7)', objectPosition: 'center' }
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1434494878567-0d71996136f4?q=80&w=800&auto=format&fit=crop",
    alt: "Mountain Peak",
    quote: "Conquer Your Peaks",
    subtext: "Small daily steps lead to massive transformations.",
    style: { filter: 'grayscale(100%) contrast(1.1) brightness(0.6)', objectPosition: 'center' }
  }
];

export const HeroSlider: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    // Optimized interval: Longer duration, simple state switch
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex w-full md:w-7/12 min-h-[300px] md:min-h-full bg-zinc-950 items-center justify-center relative overflow-hidden">
        {/* Background Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-zinc-900/50 to-zinc-950/50 opacity-90 z-10 pointer-events-none"></div>

        {/* Slides */}
        <div className="relative z-0 w-full h-full flex items-center justify-center overflow-hidden">
            {SLIDES.map((slide, index) => (
                <div 
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                    style={{ willChange: 'opacity' }}
                >
                    <img 
                        src={slide.url} 
                        alt={slide.alt} 
                        className="object-cover h-full w-full"
                        style={{ 
                            ...slide.style,
                            // Static mask is cheaper than animating mask
                            maskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)',
                            WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)',
                        }}
                    />
                </div>
            ))}
        </div>
        
        {/* Slider Indicators & Text */}
        <div className="absolute bottom-8 md:bottom-12 text-center z-20 w-full px-6 md:px-8">
            <div key={currentSlide} className="mb-6 md:mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex justify-center mb-3 md:mb-4">
                    <Sparkles className="text-zinc-500 w-5 h-5 md:w-6 md:h-6" />
                </div>
                <h3 className="text-white text-2xl md:text-3xl font-black uppercase tracking-widest drop-shadow-2xl mb-2">
                    {SLIDES[currentSlide].quote}
                </h3>
                <p className="text-zinc-300 text-xs md:text-sm font-medium opacity-90 max-w-sm mx-auto leading-relaxed">
                    {SLIDES[currentSlide].subtext}
                </p>
            </div>

            <div className="flex gap-2 justify-center mb-4 md:mb-6">
                {SLIDES.map((_, idx) => (
                    <button 
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`h-1.5 rounded-full transition-all duration-500 ${currentSlide === idx ? 'bg-white w-6 md:w-8' : 'bg-white/30 w-2 hover:bg-white/50'}`}
                        aria-label={`Go to slide ${idx + 1}`}
                    />
                ))}
            </div>
        </div>
    </div>
  );
};