
import React, { useState } from 'react';
import { InsightEvent } from '../types';
import { Sparkles, AlertCircle, CheckCircle2, Clock, ArrowRight, X, Shield, Zap, Wind } from 'lucide-react';

interface InsightsFeedProps {
  events: InsightEvent[];
  onAction?: (id: string, actionType: string) => void;
  onDismiss?: (id: string) => void;
}

const InsightsFeed: React.FC<InsightsFeedProps> = ({ events, onAction, onDismiss }) => {
  const [animatingId, setAnimatingId] = useState<string | null>(null);

  const handleActionClick = (id: string, type: string) => {
    setAnimatingId(id);
    setTimeout(() => {
      if (onAction) onAction(id, type);
      setAnimatingId(null);
    }, 800);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'emotion': return <Sparkles className="text-blue-400" size={18} />;
      case 'incongruence': return <AlertCircle className="text-rose-400" size={18} />;
      case 'milestone': return <CheckCircle2 className="text-emerald-400" size={18} />;
      case 'neural-sync': return <Shield className="text-purple-400" size={18} />;
      default: return <Clock size={18} />;
    }
  };

  const getActionIcon = (type?: string) => {
    switch(type) {
      case 'regulate-energy': return <Zap size={14} />;
      case 'regulate-focus': return <ArrowRight size={14} />;
      case 'calm-down': return <Wind size={14} />;
      default: return <CheckCircle2 size={14} />;
    }
  };

  const getBorderColor = (type: string) => {
     if (type === 'incongruence') return 'border-rose-500/30 bg-rose-500/5';
     if (type === 'neural-sync') return 'border-emerald-500/30 bg-emerald-500/5';
     return 'border-white/10 bg-white/5';
  };

  return (
    <div className="space-y-8 w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between px-4">
         <h2 className="text-xl font-outfit font-light tracking-widest text-white/60 uppercase">Fluxo de Insights</h2>
         <span className="text-[10px] bg-white/10 px-3 py-1 rounded-full text-white/40 uppercase tracking-wider font-bold">{events.length} Ativos</span>
      </div>
      
      {events.length === 0 ? (
        <div className="text-center p-16 text-white/20 border border-dashed border-white/10 rounded-[3rem] flex flex-col items-center gap-4">
          <Sparkles size={32} className="opacity-50" />
          <p className="uppercase tracking-widest text-xs font-bold">Nenhum padrão detectado no momento.</p>
          <p className="text-xs font-light">Sua mente está em silêncio.</p>
        </div>
      ) : (
        <div className="relative border-l border-white/5 ml-4 pl-8 space-y-8">
          {events.map((event) => (
            <div key={event.id} className={`relative group transition-all duration-500 ${animatingId === event.id ? 'opacity-0 translate-x-10' : 'opacity-100'}`}>
              
              {/* Timeline Icon */}
              <div className={`absolute -left-[41px] top-6 p-2 bg-[#050505] border border-white/10 rounded-full group-hover:scale-110 transition-transform z-10 shadow-[0_0_15px_rgba(0,0,0,0.5)]`}>
                {getIcon(event.type)}
              </div>

              {/* Card */}
              <div className={`p-6 rounded-[2rem] backdrop-blur-md border transition-all hover:translate-x-2 ${getBorderColor(event.type)}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase tracking-widest text-white/30 font-mono">{event.timestamp}</span>
                    {event.type === 'incongruence' && <span className="text-[9px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded uppercase font-bold tracking-wider">Vulnerabilidade</span>}
                    {event.type === 'neural-sync' && <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded uppercase font-bold tracking-wider">Sincronia</span>}
                  </div>
                  {onDismiss && (
                    <button 
                      onClick={() => onDismiss(event.id)}
                      className="text-white/20 hover:text-white transition-colors p-1"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                
                <p className="text-white/90 font-light leading-relaxed text-sm mb-6">
                  {event.message}
                </p>

                {/* Actions Footer */}
                {event.actionLabel && (
                  <div className="pt-4 border-t border-white/5 flex justify-end">
                    <button 
                      onClick={() => handleActionClick(event.id, event.actionType || 'acknowledge')}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] uppercase tracking-[0.2em] font-bold transition-all active:scale-95 ${
                        event.type === 'incongruence' 
                          ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                          : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
                      }`}
                    >
                      {getActionIcon(event.actionType)}
                      {event.actionLabel}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InsightsFeed;
