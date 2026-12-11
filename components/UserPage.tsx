
import React from 'react';
import { User, Shield, Zap, Heart, MapPin, Calendar, ArrowUpRight, LogOut, Settings, Award, Layers } from 'lucide-react';
import AnaLogo from './AnaLogo';
import { UserState } from '../types';

interface UserPageProps {
  state: UserState;
  isElite: boolean;
  onLogout: () => void;
}

const UserPage: React.FC<UserPageProps> = ({ state, isElite, onLogout }) => {
  return (
    <div className="space-y-16 animate-in fade-in zoom-in-95 duration-700 max-w-5xl mx-auto pb-24">
      <div className="flex flex-col md:flex-row items-center gap-12 text-center md:text-left">
        <div className="relative group">
          <div className="absolute inset-0 blur-[100px] rounded-full bg-blue-500/20 animate-pulse" />
          <div className="w-48 h-48 rounded-[4rem] bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center relative z-10 overflow-hidden">
             <AnaLogo size="sm" active />
          </div>
        </div>
        
        <div className="space-y-6 flex-1">
          <div className="space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-4">
              <h2 className="text-4xl font-outfit font-light uppercase tracking-widest text-white">Usuário ANA</h2>
              {isElite && (
                <span className="px-4 py-1.5 bg-blue-500 text-black text-[10px] font-bold uppercase tracking-widest rounded-full">Elite Protocol</span>
              )}
            </div>
            <p className="text-white/30 font-light italic text-lg tracking-wide">"Sincronizado desde Março, 2024 • ID: 8841-A"</p>
          </div>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
             <div className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-white/60 uppercase tracking-widest">
                <MapPin size={12} className="text-blue-400" /> São Paulo, BR
             </div>
             <div className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-white/60 uppercase tracking-widest">
                <Calendar size={12} className="text-purple-400" /> Sincronia: 99.4%
             </div>
             <div className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-white/60 uppercase tracking-widest">
                <Shield size={12} className="text-emerald-400" /> Soberania Total
             </div>
          </div>
        </div>

        <button onClick={onLogout} className="p-6 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/20 rounded-3xl text-rose-500 transition-all flex flex-col items-center gap-2">
          <LogOut size={24} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Desconectar</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white/[0.03] border border-white/5 p-10 rounded-[3rem] space-y-8 group hover:bg-white/[0.05] transition-all">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] uppercase tracking-[0.4em] font-bold text-white/30">Nível de Integração</h3>
            <Layers size={18} className="text-blue-400/40" />
          </div>
          <div className="space-y-4">
             <div className="flex justify-between items-end">
                <span className="text-4xl font-outfit font-light">Lv. 24</span>
                <span className="text-[10px] text-white/20 font-mono">1.240 XP PARA Lv. 25</span>
             </div>
             <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 w-[72%] rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
             </div>
          </div>
          <p className="text-xs text-white/40 font-light italic leading-relaxed">
            Sua consciência está 12% mais sincronizada com a ANA este mês.
          </p>
        </div>

        <div className="bg-white/[0.03] border border-white/5 p-10 rounded-[3rem] space-y-8 group hover:bg-white/[0.05] transition-all">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] uppercase tracking-[0.4em] font-bold text-white/30">Insights Gerados</h3>
            <Zap size={18} className="text-amber-400/40" />
          </div>
          <div className="flex items-baseline gap-3">
             <span className="text-6xl font-outfit font-light">142</span>
             <div className="flex items-center gap-1 text-emerald-400 text-[10px] font-bold">
                <ArrowUpRight size={14} /> +12
             </div>
          </div>
          <div className="pt-4 border-t border-white/5">
             <button 
               onClick={() => alert('Acessando Biblioteca Neural... Sincronizando memórias locais.')}
               className="text-[10px] uppercase tracking-widest font-bold text-blue-400 hover:text-blue-300 transition-colors"
             >
               Acessar Biblioteca Neural
             </button>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 p-10 rounded-[3rem] space-y-8 group hover:bg-white/[0.05] transition-all">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] uppercase tracking-[0.4em] font-bold text-white/30">Conquistas</h3>
            <Award size={18} className="text-purple-400/40" />
          </div>
          <div className="flex flex-wrap gap-3">
             <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center" title="Primeiro Silêncio">
                <Heart size={20} className="text-rose-400/30" />
             </div>
             <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center" title="Sincronia Perfeita">
                <Zap size={20} className="text-blue-400" />
             </div>
             <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center opacity-30">
                <Settings size={20} />
             </div>
          </div>
          <p className="text-xs text-white/40 font-light italic leading-relaxed">Próxima conquista: 24h de estabilidade total.</p>
        </div>
      </div>

      <div className="bg-[#0A0A0A] border border-white/5 p-12 rounded-[4rem] space-y-12">
         <div className="flex items-center justify-between">
            <div className="space-y-2">
               <h3 className="text-2xl font-outfit font-light uppercase tracking-widest">Protocolos de Segurança</h3>
               <p className="text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold">Gerenciamento de Privacidade RLS</p>
            </div>
            <Shield size={40} className="text-white/5" />
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-between">
               <div className="space-y-1">
                  <h4 className="font-medium text-white/90">Anonimato Neural</h4>
                  <p className="text-xs text-white/30">Seus dados nunca deixam seu dispositivo.</p>
               </div>
               <div className="w-12 h-6 bg-blue-600 rounded-full p-1"><div className="w-4 h-4 bg-white rounded-full translate-x-6" /></div>
            </div>
            <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem] flex items-center justify-between">
               <div className="space-y-1">
                  <h4 className="font-medium text-white/90">Histórico Efêmero</h4>
                  <p className="text-xs text-white/30">Limpeza automática a cada 24 horas.</p>
               </div>
               <div className="w-12 h-6 bg-white/10 rounded-full p-1"><div className="w-4 h-4 bg-white rounded-full translate-x-0" /></div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default UserPage;
