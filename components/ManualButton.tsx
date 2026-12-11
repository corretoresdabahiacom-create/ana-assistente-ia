import React, { useState } from 'react';
import { Info, X } from 'lucide-react';

interface ManualButtonProps {
  title: string;
  description: string;
  features: string[];
}

const ManualButton: React.FC<ManualButtonProps> = ({ title, description, features }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed top-24 right-8 z-50 p-3 bg-blue-500/20 border border-blue-500/30 rounded-full text-blue-400 hover:bg-blue-500/40 transition-all shadow-lg backdrop-blur-md"
        title="Manual da Tela"
      >
        <Info size={20} />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] p-8 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <button onClick={() => setIsOpen(false)} className="p-2 text-white/40 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-outfit font-light tracking-widest uppercase text-blue-400">{title}</h2>
              <p className="text-white/60 text-sm leading-relaxed">{description}</p>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/40">Funcionalidades Principais</h3>
              <ul className="space-y-3">
                {features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-white/80">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <button 
              onClick={() => setIsOpen(false)}
              className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ManualButton;
