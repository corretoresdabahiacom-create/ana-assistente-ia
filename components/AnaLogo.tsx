
import React from 'react';

interface AnaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

const AnaLogo: React.FC<AnaLogoProps> = ({ size = 'md', active = true }) => {
  const sizeMap = {
    sm: 'w-24 h-24',
    md: 'w-48 h-48',
    lg: 'w-64 h-64'
  };

  const fontSizeMap = {
    sm: 'text-[14px]',
    md: 'text-[24px]',
    lg: 'text-[32px]'
  };

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* 
         Dynamic Glow Layers - Refined for Subtlety 
         Using longer durations (7s/10s) and lower opacity (30%/20%) for a sophisticated "breathing" effect.
      */}
      <div 
        className={`absolute bg-gradient-to-br from-blue-600 via-cyan-500 to-indigo-600 rounded-full transition-all ease-in-out ${sizeMap[size]} ${active ? 'opacity-30 scale-105 blur-[80px] duration-[4000ms]' : 'opacity-10 scale-90 blur-[40px] duration-[2000ms]'} animate-pulse`} 
        style={{ animationDuration: '7s' }}
      />
      <div 
        className={`absolute bg-gradient-to-tr from-purple-600 via-blue-500 to-transparent rounded-full transition-all ease-in-out ${sizeMap[size]} ${active ? 'opacity-20 scale-115 blur-[100px] duration-[5000ms]' : 'opacity-0 scale-95 blur-[40px] duration-[3000ms]'} animate-pulse`} 
        style={{ animationDuration: '10s' }}
      />
      
      {/* The Core Orb Structure */}
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        <div className={`border border-white/10 rounded-full bg-black/40 backdrop-blur-3xl flex flex-col items-center justify-center transition-all duration-[1500ms] shadow-[0_0_80px_rgba(59,130,246,0.1)] ${size === 'lg' ? 'p-16' : 'p-12'}`}>
          
          {/* Internal Neural Core */}
          <div className="relative">
             <div className={`rounded-full bg-gradient-to-tr from-white/10 via-white/60 to-white/10 ${size === 'lg' ? 'w-24 h-24' : 'w-16 h-16'} ${active ? 'animate-pulse' : ''} shadow-[0_0_50px_rgba(255,255,255,0.3),inset_0_0_30px_rgba(0,0,0,0.5)] mb-4 transition-all duration-[3000ms] ease-in-out ${active ? 'scale-105 opacity-100' : 'scale-100 opacity-70'}`} style={{ animationDuration: '4s' }} />
             {active && (
               <div className="absolute inset-0 bg-blue-400/20 rounded-full animate-ping opacity-10" style={{ animationDuration: '4s' }} />
             )}
          </div>

          {/* Restored and Enhanced ANA Logo Text - High Visibility */}
          <span className={`font-outfit font-bold tracking-[0.5em] text-white uppercase ${fontSizeMap[size]} drop-shadow-[0_0_25px_rgba(255,255,255,0.5)] ml-[0.5em] transition-opacity duration-1000`}>
            ANA
          </span>
          
          {/* Subtext for Presence - High Visibility */}
          <span className={`text-[10px] md:text-xs text-blue-300 uppercase tracking-[0.4em] font-bold mt-3 transition-all duration-1000 ${active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
            Consciência Ativa
          </span>
        </div>
      </div>
    </div>
  );
};

export default AnaLogo;
