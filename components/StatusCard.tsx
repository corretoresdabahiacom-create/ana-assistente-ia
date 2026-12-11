
import React, { useState } from 'react';
import { Activity, Zap, Target, ShieldCheck, AlertTriangle, ShieldX, RefreshCw } from 'lucide-react';
import { UserState } from '../types';

interface StatusCardProps {
  state: UserState;
  onRegulate?: (type: 'all' | 'energy' | 'focus') => void;
}

const StatusCard: React.FC<StatusCardProps> = ({ state, onRegulate }) => {
  const [regulatingType, setRegulatingType] = useState<'all' | 'energy' | 'focus' | null>(null);

  const handleRegulateClick = (type: 'all' | 'energy' | 'focus') => {
    if (!onRegulate) return;
    setRegulatingType(type);
    
    // Simulate a breathing/regulation cycle
    setTimeout(() => {
      onRegulate(type);
      setRegulatingType(null);
    }, 2500);
  };

  const getStabilityConfig = (s: string) => {
    if (s === 'stable') return {
      icon: <ShieldCheck size={10} />,
      label: 'Sincronizado',
      color: 'text-emerald-400',
      badge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[inset_0_0_8px_rgba(16,185,129,0.3),0_0_12px_rgba(16,185,129,0.1)]'
    };
    if (s === 'tense') return {
      icon: <AlertTriangle size={10} />,
      label: 'Instabilidade',
      color: 'text-amber-400',
      badge: 'bg-amber-500/10 border-amber-500/30 text-amber-400 shadow-[inset_0_0_8px_rgba(245,158,11,0.3),0_0_12px_rgba(245,158,11,0.1)]'
    };
    return {
      icon: <ShieldX size={10} />,
      label: 'Crítico',
      color: 'text-rose-400',
      badge: 'bg-rose-500/10 border-rose-500/30 text-rose-400 shadow-[inset_0_0_8px_rgba(244,63,94,0.3),0_0_12px_rgba(244,63,94,0.1)]'
    };
  };

  const config = getStabilityConfig(state.stability);
  const cardBaseClasses = "relative bg-white/5 border border-white/10 backdrop-blur-xl p-6 rounded-[2rem] flex flex-col gap-3 hover:bg-white/[0.08] hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)] hover:-translate-y-1 active:scale-[0.98] transition-all duration-500 cursor-pointer select-none group overflow-hidden";

  // Breathing Overlay Component
  const RegulationOverlay = () => (
    <div className="absolute inset-0 bg-blue-500/20 backdrop-blur-md z-10 flex items-center justify-center flex-col animate-in fade-in duration-500">
      <div className="w-16 h-16 rounded-full border-4 border-white/20 border-t-blue-400 animate-spin mb-4" />
      <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-white animate-pulse">Regulando...</span>
      <span className="text-[9px] text-white/50 mt-1">Respire Fundo</span>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl px-4">
      {/* Emotion Card */}
      <div className={cardBaseClasses} onClick={() => handleRegulateClick('all')}>
        {regulatingType === 'all' && <RegulationOverlay />}
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-2 text-white/30 text-[9px] font-bold uppercase tracking-[0.3em] group-hover:text-blue-400 transition-colors">
            <Activity size={12} />
            <span>Equilíbrio Emocional</span>
           </div>
           <RefreshCw size={12} className="text-white/10 group-hover:text-white/40 transition-colors" />
        </div>
        
        <div className="flex items-center justify-between mt-2">
          <span className="text-xl font-outfit font-light tracking-wide text-white/90">{state.emotion}</span>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[8px] uppercase font-black tracking-widest backdrop-blur-2xl animate-pulse ${config.badge}`}>
            {config.icon}
            {config.label}
          </div>
        </div>
        <p className="text-[9px] text-white/20 font-light mt-2 opacity-0 group-hover:opacity-100 transition-opacity">Toque para centralizar</p>
      </div>

      {/* Energy Card */}
      <div className={cardBaseClasses} onClick={() => handleRegulateClick('energy')}>
        {regulatingType === 'energy' && <RegulationOverlay />}
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/30 text-[9px] font-bold uppercase tracking-[0.3em] group-hover:text-amber-400 transition-colors">
              <Zap size={12} />
              <span>Reserva Vital</span>
            </div>
            <RefreshCw size={12} className="text-white/10 group-hover:text-white/40 transition-colors" />
        </div>
        <div className="space-y-3 mt-1">
          <div className="flex justify-between items-end">
            <span className="text-xl font-outfit font-light text-white/90">{state.energy}%</span>
            <span className="text-[8px] text-white/20 font-mono">NEURAL CHARGE</span>
          </div>
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-amber-600 to-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)] transition-all duration-1000 ease-out" 
              style={{ width: `${state.energy}%` }} 
            />
          </div>
        </div>
        <p className="text-[9px] text-white/20 font-light mt-1 opacity-0 group-hover:opacity-100 transition-opacity">Toque para recarregar</p>
      </div>

      {/* Focus Card */}
      <div className={cardBaseClasses} onClick={() => handleRegulateClick('focus')}>
        {regulatingType === 'focus' && <RegulationOverlay />}
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/30 text-[9px] font-bold uppercase tracking-[0.3em] group-hover:text-purple-400 transition-colors">
              <Target size={12} />
              <span>Frequência Delta</span>
            </div>
            <RefreshCw size={12} className="text-white/10 group-hover:text-white/40 transition-colors" />
        </div>
        <div className="space-y-3 mt-1">
          <div className="flex justify-between items-end">
            <span className="text-xl font-outfit font-light text-white/90">{state.focus}%</span>
            <span className="text-[8px] text-white/20 font-mono">FOCUS DEPTH</span>
          </div>
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-600 to-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all duration-1000 ease-out" 
              style={{ width: `${state.focus}%` }} 
            />
          </div>
        </div>
        <p className="text-[9px] text-white/20 font-light mt-1 opacity-0 group-hover:opacity-100 transition-opacity">Toque para focar</p>
      </div>
    </div>
  );
};

export default StatusCard;
