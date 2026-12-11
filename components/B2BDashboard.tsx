
import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, AlertTriangle, Lightbulb, BarChart3, ShieldCheck, ArrowRight, Zap, Cloud, Activity, MousePointer2 } from 'lucide-react';
import { TeamMetrics } from '../types';
import { aggregateTeamPsych } from '../services/geminiService';

const B2BDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<TeamMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const data = await aggregateTeamPsych([
        "Alta carga cognitiva reportada",
        "Ansiedade latente às 16h",
        "Redução de foco na equipe de dev",
        "Sinais de exaustão silenciosa"
      ]);
      setMetrics(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading || !metrics) {
    return (
      <div className="flex flex-col items-center justify-center py-40 animate-pulse space-y-6">
        <Users size={64} className="text-blue-500/20" />
        <p className="text-[12px] uppercase tracking-[0.6em] text-white/20 font-bold">Sincronizando Nó Psicológico Coletivo...</p>
      </div>
    );
  }

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'critical': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'high': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'moderate': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    }
  };

  const generateSmoothPath = (data: number[]) => {
    if (data.length === 0) return "";
    const step = 100 / (data.length - 1);
    return data.map((v, i) => `${i === 0 ? 'M' : 'L'} ${i * step} ${100 - v}`).join(' ');
  };

  const generateAreaPath = (data: number[]) => {
    if (data.length === 0) return "";
    const linePath = generateSmoothPath(data);
    return `${linePath} L 100 100 L 0 100 Z`;
  };

  const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 max-w-6xl mx-auto pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-white/5">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-[9px] uppercase tracking-widest font-bold">
            <ShieldCheck size={10} /> B2B ENTERPRISE AGENT
          </div>
          <h2 className="text-4xl font-outfit font-light tracking-[0.2em] uppercase">Enterprise Sync</h2>
          <p className="text-white/30 text-sm font-light italic max-w-lg">
            Monitoramento coletivo de carga cognitiva. Privacidade absoluta via RLS.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right px-4 py-2 bg-white/5 border border-white/10 rounded-2xl">
            <span className="text-[8px] text-white/20 uppercase tracking-[0.3em] block mb-1">Cálculo de Risco</span>
            <div className="flex items-center gap-2 text-blue-400 font-mono text-xs">
              <Zap size={12} className="animate-pulse" /> IA Preditiva Ativa
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Estado do Time', value: metrics.team_state, sub: 'Sinal Sistêmico' },
          { label: 'Energia Média', value: `${metrics.average_energy}%`, sub: 'Carga Cognitiva' },
          { label: 'Risco Burnout', value: metrics.burnout_risk, sub: 'Alerta de Saúde' },
          { label: 'Integridade', value: '100%', sub: 'Privacy Level' }
        ].map((item, i) => (
          <div key={i} className="bg-[#0A0A0A] border border-white/5 p-8 rounded-[2rem] space-y-3 hover:bg-white/[0.04] active:scale-[0.98] transition-all cursor-pointer group">
            <span className="text-[10px] uppercase tracking-widest text-white/20 block font-bold">{item.label}</span>
            <p className={`text-2xl font-bold uppercase tracking-wider ${item.label === 'Risco Burnout' ? getRiskColor(metrics.burnout_risk).split(' ')[0] : 'text-white/90'}`}>
              {item.value}
            </p>
            <span className="text-[9px] text-white/10 uppercase font-mono">{item.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#080808] border border-white/5 p-10 rounded-[3rem] space-y-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-30 transition-opacity">
            <Activity size={120} className="text-blue-500" />
          </div>
          
          <div className="flex items-center justify-between relative z-10">
            <div className="space-y-1">
              <h3 className="text-[10px] uppercase tracking-[0.5em] font-bold text-white/40">Tendência Semanal de Tensão</h3>
              <p className="text-[9px] text-white/20 font-mono">DADOS ANONIMIZADOS • MÉDIA MÓVEL</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-[9px] text-white/20 uppercase tracking-widest">
                <div className="w-2 h-2 rounded-full bg-blue-500/40" /> Normal
              </div>
              <div className="flex items-center gap-2 text-[9px] text-white/20 uppercase tracking-widest">
                <div className="w-2 h-2 rounded-full bg-rose-500/40" /> Picos
              </div>
            </div>
          </div>
          
          <div className="h-64 relative mt-10">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between opacity-5">
              {[0, 1, 2, 3, 4].map(i => <div key={i} className="w-full h-px bg-white" />)}
            </div>

            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible z-10">
              <defs>
                <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
              
              <path 
                d={generateAreaPath(metrics.tension_trend)} 
                fill="url(#area-grad)" 
                className="transition-all duration-1000 ease-in-out"
              />
              <path 
                d={generateSmoothPath(metrics.tension_trend)} 
                fill="none" 
                stroke="url(#line-grad)" 
                strokeWidth="1.5" 
                strokeLinecap="round" 
                className="transition-all duration-1000 ease-in-out"
              />
              
              {metrics.tension_trend.map((v, i) => (
                <g key={i} className="cursor-pointer" onMouseEnter={() => setHoverIndex(i)} onMouseLeave={() => setHoverIndex(null)}>
                  <circle 
                    cx={i * (100 / (metrics.tension_trend.length - 1))} 
                    cy={100 - v} 
                    r={hoverIndex === i ? "2.5" : "1.2"} 
                    fill={hoverIndex === i ? "#fff" : (v > 60 ? "#f43f5e" : "#3b82f6")} 
                    className="transition-all duration-300"
                  />
                  {hoverIndex === i && (
                    <foreignObject 
                      x={i * (100 / (metrics.tension_trend.length - 1)) - 10} 
                      y={100 - v - 20} 
                      width="20" 
                      height="15"
                      className="overflow-visible"
                    >
                      <div className="bg-white text-black text-[7px] font-bold px-1 py-0.5 rounded shadow-xl text-center">
                        {v}%
                      </div>
                    </foreignObject>
                  )}
                </g>
              ))}
            </svg>
          </div>

          <div className="flex justify-between px-2 text-[9px] text-white/10 uppercase font-mono tracking-widest pt-4 relative z-10">
            {days.map(d => <span key={d}>{d}</span>)}
          </div>
        </div>

        <div className="bg-blue-500/5 border border-blue-500/20 p-10 rounded-[3rem] flex flex-col justify-between group overflow-hidden relative active:scale-[0.98] transition-all cursor-pointer">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/10 blur-[80px] rounded-full group-hover:scale-150 transition-transform duration-1000" />
          <div className="space-y-6 relative z-10">
            <div className="p-4 bg-blue-500/10 rounded-[1.5rem] w-fit text-blue-400 group-hover:rotate-12 transition-transform">
              <Lightbulb size={28} />
            </div>
            <h3 className="text-[10px] uppercase tracking-[0.5em] font-bold text-blue-400">Diretriz Organizacional</h3>
            <p className="text-xl font-light text-white/90 italic leading-relaxed">
              "{metrics.recommendation}"
            </p>
          </div>
          <button className="mt-10 flex items-center justify-between px-8 py-5 bg-white/5 border border-white/10 rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold hover:bg-white/10 transition-all group relative z-10">
            Protocolo de Ação
            <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default B2BDashboard;
