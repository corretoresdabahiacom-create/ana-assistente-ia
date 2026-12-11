
import React from 'react';
import { UserState } from '../types';
import { TrendingUp, BarChart3, Calendar } from 'lucide-react';

interface OverviewProps {
  state: UserState;
}

const Overview: React.FC<OverviewProps> = ({ state }) => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-outfit font-light tracking-[0.2em] text-white/60 uppercase">Panorama Semanal</h2>
        <div className="flex items-center gap-2 text-white/30 text-xs">
          <Calendar size={14} />
          <span>Últimos 7 dias</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-white/5 to-transparent border border-white/10 p-8 rounded-[2rem] space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-white/40 text-sm font-light uppercase tracking-widest">Estabilidade</span>
            <TrendingUp size={18} className="text-emerald-400 opacity-50" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-outfit font-light">84</span>
            <span className="text-white/20">/100</span>
          </div>
          <p className="text-sm text-white/40 leading-relaxed font-light">
            Sua estabilidade emocional aumentou 12% em comparação à semana passada. Seus picos de tensão ocorreram majoritariamente às terças.
          </p>
        </div>

        <div className="bg-gradient-to-br from-white/5 to-transparent border border-white/10 p-8 rounded-[2rem] space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-white/40 text-sm font-light uppercase tracking-widest">Foco Médio</span>
            <BarChart3 size={18} className="text-purple-400 opacity-50" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-outfit font-light">{state.focus}</span>
            <span className="text-white/20">%</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-purple-500/50 w-[72%] rounded-full" />
          </div>
          <p className="text-sm text-white/40 leading-relaxed font-light">
            O foco está consistente. Recomenda-se pausas cognitivas a cada 90 minutos para manter este nível.
          </p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 p-8 rounded-[2rem] text-center">
        <h3 className="text-sm uppercase tracking-widest text-white/40 mb-4">Resumo da Aura</h3>
        <p className="text-xl font-light italic text-white/70">
          "Você está atravessando um período de integração. O silêncio tem sido seu melhor aliado nas últimas 48 horas."
        </p>
      </div>
    </div>
  );
};

export default Overview;
