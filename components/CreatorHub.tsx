
import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, AlertTriangle, Lightbulb, Zap, Rocket, Terminal, Layers, Search, Globe, ShieldAlert } from 'lucide-react';
import { CreatorInsight } from '../types';
import { getCreatorInsights } from '../services/geminiService';

const CreatorHub: React.FC = () => {
  const [insights, setInsights] = useState<CreatorInsight | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getCreatorInsights();
      setInsights(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading || !insights) {
    return (
      <div className="flex flex-col items-center justify-center py-40 animate-pulse space-y-6">
        <Terminal size={64} className="text-purple-500/20" />
        <p className="text-[12px] uppercase tracking-[0.6em] text-white/20 font-bold">Scanning Future AI Landscape...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 pb-40 max-w-6xl mx-auto">
      <header className="text-center space-y-6">
        <div className="inline-flex items-center gap-3 px-5 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full text-purple-400 text-[10px] uppercase tracking-[0.3em] font-bold">
          <Rocket size={14} /> CREATOR VISION AGENT
        </div>
        <h2 className="text-5xl font-outfit font-light tracking-[0.2em] uppercase">Meta-Consciência</h2>
        <p className="text-white/30 text-base font-light italic max-w-2xl mx-auto leading-relaxed">
          O modo criador analisa o próprio sistema ANA, sugerindo expansões baseadas em tendências emergentes e mitigando riscos sistêmicos antes que ocorram.
        </p>
      </header>

      <div className="bg-[#0A0A0A] border border-white/5 p-12 rounded-[3.5rem] relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent opacity-30" />
        <div className="relative z-10 text-center space-y-8">
          <h3 className="text-[10px] uppercase tracking-[0.6em] text-white/20 font-bold">Resumo Estratégico</h3>
          <p className="text-3xl font-outfit font-light italic text-white/90 leading-snug max-w-4xl mx-auto">
            "{insights.strategic_summary}"
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0A0A0A] border border-white/5 p-8 rounded-[2.5rem] space-y-8 hover:bg-white/[0.02] transition-all">
          <div className="flex items-center gap-3 text-emerald-400">
            <Lightbulb size={24} />
            <h3 className="text-[11px] uppercase tracking-widest font-bold">Ideias Emergentes</h3>
          </div>
          <div className="space-y-4">
            {insights.ideas.map((idea, i) => (
              <div key={i} className="p-5 bg-white/5 rounded-2xl border border-white/5 flex gap-4 items-start">
                <span className="text-[10px] font-mono text-emerald-500 mt-1">0{i+1}</span>
                <p className="text-sm text-white/80 font-light leading-relaxed">{idea}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/5 p-8 rounded-[2.5rem] space-y-8 hover:bg-white/[0.02] transition-all">
          <div className="flex items-center gap-3 text-amber-500">
            <ShieldAlert size={24} />
            <h3 className="text-[11px] uppercase tracking-widest font-bold">Riscos & Alertas</h3>
          </div>
          <div className="space-y-4">
            {insights.alerts.map((alert, i) => (
              <div key={i} className="p-5 bg-white/5 rounded-2xl border border-white/5 flex gap-4 items-start">
                <span className="text-[10px] font-mono text-amber-500 mt-1">0{i+1}</span>
                <p className="text-sm text-white/80 font-light leading-relaxed">{alert}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/5 p-8 rounded-[2.5rem] space-y-8 hover:bg-white/[0.02] transition-all">
          <div className="flex items-center gap-3 text-purple-400">
            <Zap size={24} />
            <h3 className="text-[11px] uppercase tracking-widest font-bold">Oportunidades SDK</h3>
          </div>
          <div className="space-y-4">
            {insights.opportunities.map((opp, i) => (
              <div key={i} className="p-5 bg-white/5 rounded-2xl border border-white/5 flex gap-4 items-start">
                <span className="text-[10px] font-mono text-purple-500 mt-1">0{i+1}</span>
                <p className="text-sm text-white/80 font-light leading-relaxed">{opp}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#0A0A0A] border border-white/5 p-12 rounded-[4rem] flex flex-col md:flex-row gap-16 items-center">
         <div className="flex-1 space-y-8">
            <div className="flex items-center gap-4">
              <Layers size={32} className="text-blue-400" />
              <div className="h-px flex-1 bg-white/5" />
            </div>
            <div className="space-y-4">
               <h4 className="text-3xl font-outfit font-light uppercase tracking-widest">Auto-Integração</h4>
               <p className="text-base text-white/40 font-light leading-relaxed">
                  A ANA não depende de uma IA específica. Ela opera como uma meta-camada agnóstica, integrando capacidades de Gemini, Reasoning-O1, Claude e redes locais, filtrando outputs conforme o Core Contract.
               </p>
            </div>
            <div className="flex flex-wrap gap-4">
               {['Agnosticismo', 'Privacidade RLS', 'Neural Bridge', 'Edge Computing'].map(tag => (
                 <span key={tag} className="px-5 py-2.5 bg-white/5 rounded-xl text-[10px] font-bold text-white/30 border border-white/10 uppercase tracking-widest">{tag}</span>
               ))}
            </div>
         </div>
         <div className="w-full md:w-[320px] p-8 bg-black border border-white/10 rounded-[2.5rem] space-y-6 shadow-2xl">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest font-bold text-white/20">
               <span>Bridge Sync</span>
               <span className="text-emerald-400 font-mono">98.4%</span>
            </div>
            <div className="space-y-3">
               <div className="flex items-center justify-between text-[9px] text-white/10 uppercase tracking-widest">
                  <span>Gemini Node</span>
                  <span>Active</span>
               </div>
               <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500/40 w-[92%]" />
               </div>
               <div className="flex items-center justify-between text-[9px] text-white/10 uppercase tracking-widest">
                  <span>Reasoning Bridge</span>
                  <span>Standby</span>
               </div>
               <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500/40 w-[45%]" />
               </div>
               <div className="flex items-center justify-between text-[9px] text-white/10 uppercase tracking-widest">
                  <span>Local LLM</span>
                  <span>Encrypted</span>
               </div>
               <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500/40 w-[100%]" />
               </div>
            </div>
            <div className="pt-4 border-t border-white/5">
              <button className="w-full py-4 bg-white/5 border border-white/10 rounded-xl text-[10px] uppercase tracking-[0.4em] font-bold text-white/40 hover:bg-white/10 hover:text-white transition-all">
                System Audit
              </button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default CreatorHub;
