
import React from 'react';
import { AnaPersonality } from '../types';
import { User, Shield, Moon, Volume2, Crown } from 'lucide-react';

interface SettingsProps {
  currentPersonality: AnaPersonality;
  onPersonalityChange: (p: AnaPersonality) => void;
  isElite: boolean;
  setIsElite: (e: boolean) => void;
}

const Settings: React.FC<SettingsProps> = ({ currentPersonality, onPersonalityChange, isElite, setIsElite }) => {
  const personalities = [
    { id: AnaPersonality.CALM, label: 'Calma', desc: 'Respostas breves e tom pacificador.' },
    { id: AnaPersonality.ANALYTICAL, label: 'Analítica', desc: 'Foco em dados, padrões e lógica.' },
    { id: AnaPersonality.CONVERSATIONAL, label: 'Conversacional', desc: 'Mais amigável, fluida e empática.' },
    { id: AnaPersonality.SILENT, label: 'Silenciosa', desc: 'Intervém apenas quando estritamente necessário.' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-12 pb-24 animate-in fade-in duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-outfit tracking-widest uppercase">Configurações</h2>
        <p className="text-white/30 font-light">Personalize sua experiência com a AURA</p>
      </div>

      <section className="space-y-6">
        <div className="flex items-center gap-3 text-white/60 mb-4">
          <User size={18} />
          <h3 className="text-sm uppercase tracking-widest">Personalidade</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {personalities.map((p) => (
            <button
              key={p.id}
              onClick={() => onPersonalityChange(p.id)}
              className={`text-left p-6 rounded-3xl border transition-all active:scale-[0.98] ${
                currentPersonality === p.id 
                ? 'bg-blue-500/10 border-blue-500/40 shadow-xl text-blue-100' 
                : 'bg-white/5 border-white/5 hover:bg-white/10'
              }`}
            >
              <h4 className="font-medium mb-1">{p.label}</h4>
              <p className="text-xs text-white/40 font-light">{p.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-3 text-white/60 mb-4">
          <Shield size={18} />
          <h3 className="text-sm uppercase tracking-widest">Soberania de Dados</h3>
        </div>
        <button 
          onClick={() => setIsElite(!isElite)}
          className={`w-full p-8 rounded-[2.5rem] border transition-all flex items-center justify-between group active:scale-[0.98] ${isElite ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/30' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
        >
          <div className="flex items-center gap-6">
            <div className={`p-4 rounded-2xl transition-all ${isElite ? 'bg-blue-500 text-black' : 'bg-white/5 text-white/20'}`}>
              <Crown size={24} />
            </div>
            <div className="text-left">
              <h4 className={`font-medium ${isElite ? 'text-white' : 'text-white/80'}`}>Modo Elite</h4>
              <p className="text-xs text-white/40">Processamento local & Modelos Pro</p>
            </div>
          </div>
          <div className={`w-14 h-7 rounded-full p-1 transition-all ${isElite ? 'bg-blue-500' : 'bg-white/10'}`}>
            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${isElite ? 'translate-x-7' : 'translate-x-0'}`} />
          </div>
        </button>
        <p className="px-8 text-[10px] text-white/20 uppercase tracking-widest font-bold text-center">
          O Modo Elite utiliza o modelo Gemini 3 Pro para raciocínio profundo.
        </p>
      </section>
    </div>
  );
};

export default Settings;
