
import React from 'react';
import { CheckCircle2, Zap, Shield, Crown, ArrowRight, Star, Globe, Cpu, Lock, Sparkles, ChevronLeft } from 'lucide-react';

interface LandingPageProps {
  onBack: () => void;
  onSubscribe: (plan: 'annual' | 'monthly') => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onBack, onSubscribe }) => {
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-blue-500/30 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 p-4 md:p-8 flex justify-between items-center backdrop-blur-md bg-black/40 border-b border-white/5">
        <button onClick={onBack} className="flex items-center gap-2 text-white/60 hover:text-white transition-colors group cursor-pointer">
          <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[9px] md:text-[10px] uppercase tracking-[0.2em] font-bold">Voltar</span>
        </button>
        <div className="flex items-center gap-2 md:gap-3">
          <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-[7px] md:text-[8px] font-black">ANA</span>
          </div>
          <span className="text-[8px] md:text-[10px] uppercase tracking-[0.25em] md:tracking-[0.4em] font-black text-white/40">Assinar o Ana</span>
        </div>
        <div className="w-10 sm:w-20" /> {/* Spacer */}
      </nav>

      {/* Hero Section */}
      <section className="pt-28 md:pt-40 pb-12 md:pb-20 px-4 md:px-8 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-blue-500/5 blur-[120px] rounded-full -z-10" />
        <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 animate-in fade-in slide-in-from-top-4 duration-700">
            <Sparkles size={12} className="text-blue-400 shrink-0" />
            <span className="text-[8px] md:text-[10px] uppercase tracking-widest font-bold text-blue-400 text-center">A Próxima Evolução da Inteligência Pessoal</span>
          </div>
          <h1 className="text-3xl sm:text-6xl md:text-8xl font-outfit font-light tracking-tight leading-[1.1] md:leading-[0.9] animate-in fade-in slide-in-from-bottom-8 duration-1000">
            Sua Vida, <span className="text-blue-500 italic">Aumentada</span> por IA.
          </h1>
          <p className="text-sm md:text-xl text-white/40 font-light max-w-2xl mx-auto leading-relaxed">
            ANA não é apenas um assistente. É uma camada de inteligência onisciente que protege, traduz e resolve problemas técnicos em tempo real.
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 md:py-24 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {[
            {
              icon: <Shield className="text-blue-400" />,
              title: "Vigília Ativa",
              desc: "Monitoramento constante do ambiente e análise de prosódia para sua segurança emocional e física."
            },
            {
              icon: <Globe className="text-emerald-400" />,
              title: "Fast Lingo",
              desc: "Aprenda idiomas com IA em tempo recorde através de conversação real e feedback instantâneo."
            },
            {
              icon: <Cpu className="text-purple-400" />,
              title: "Neural Bridge",
              desc: "Acesso direto aos modelos mais avançados do mundo (Gemini, GPT-4) integrados em uma única interface."
            }
          ].map((f, i) => (
            <div key={i} className="p-6 md:p-10 rounded-2xl md:rounded-[3rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
              <div className="p-3 md:p-4 bg-white/5 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform">
                {f.icon}
              </div>
              <h3 className="text-lg md:text-xl font-outfit font-light uppercase tracking-widest mb-3 md:mb-4">{f.title}</h3>
              <p className="text-white/40 text-xs md:text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-12 md:py-24 px-4 md:px-8 relative">
        <div className="max-w-5xl mx-auto space-y-10 md:space-y-16">
          <div className="text-center space-y-3">
            <h2 className="text-2xl md:text-4xl font-outfit font-light uppercase tracking-[0.15em] md:tracking-[0.2em]">Escolha sua Soberania</h2>
            <p className="text-white/30 italic text-xs md:text-sm">Planos desenhados para proteção máxima e aprendizado contínuo</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {/* Annual Plan */}
            <div className="relative group">
              <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-2xl md:rounded-[3rem] opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative p-6 sm:p-12 rounded-2xl md:rounded-[3rem] bg-white/[0.03] border border-blue-500/30 flex flex-col h-full hover:-translate-y-2 transition-all">
                <div className="absolute top-4 right-4 sm:top-8 sm:right-8 px-3 py-1 bg-blue-500 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-black">Melhor Valor</div>
                <div className="space-y-2 mb-8 md:mb-12 mt-6 sm:mt-0">
                  <h3 className="text-[10px] uppercase tracking-[0.35em] md:tracking-[0.5em] text-blue-400 font-bold">Plano Anual</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-5xl font-outfit font-light">R$ 200</span>
                    <span className="text-white/30 text-xs sm:text-sm">/ano à vista</span>
                  </div>
                </div>
                <ul className="space-y-3 sm:space-y-4 mb-8 md:mb-12 flex-1">
                  {['Acesso Vitalício às Atualizações', 'Modo Fast Lingo Ilimitado', 'Suporte Técnico Prioritário', 'Escudo Neural Elite', 'Backup de Consciência'].map((item, i) => (
                    <li key={i} className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-white/60">
                      <CheckCircle2 size={14} className="text-blue-500 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <button 
                  onClick={() => onSubscribe('annual')}
                  className="w-full py-4 md:py-6 bg-white text-black rounded-xl md:rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] md:text-xs hover:bg-blue-50 transition-all active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
                >
                  Assinar Agora <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Monthly Plan */}
            <div className="relative group">
              <div className="relative p-6 sm:p-12 rounded-2xl md:rounded-[3rem] bg-white/[0.02] border border-white/10 flex flex-col h-full hover:-translate-y-2 transition-all">
                <div className="space-y-2 mb-8 md:mb-12">
                  <h3 className="text-[10px] uppercase tracking-[0.35em] md:tracking-[0.5em] text-white/40 font-bold">Plano Parcelado</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-5xl font-outfit font-light">R$ 25</span>
                    <span className="text-white/30 text-xs sm:text-sm">/mês (12x)</span>
                  </div>
                </div>
                <ul className="space-y-3 sm:space-y-4 mb-8 md:mb-12 flex-1">
                  {['Acesso Completo ao App', 'Suporte Técnico Padrão', 'Modo Tradução Ativo', 'Vigília Ambiental', 'Relatórios Mensais'].map((item, i) => (
                    <li key={i} className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-white/60">
                      <CheckCircle2 size={14} className="text-white/20 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <button 
                  onClick={() => onSubscribe('monthly')}
                  className="w-full py-4 md:py-6 bg-white/5 border border-white/10 text-white rounded-xl md:rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] md:text-xs hover:bg-white/10 transition-all active:scale-95 flex items-center justify-center gap-3 cursor-pointer"
                >
                  Assinar 12x R$ 25,00
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 md:py-24 px-4 md:px-8 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-20 items-center">
          <div className="space-y-6 md:space-y-8">
            <h2 className="text-2xl md:text-4xl font-outfit font-light uppercase tracking-widest leading-tight">Por que escolher o <span className="text-blue-500 italic">Protocolo ANA</span>?</h2>
            <div className="space-y-5 md:space-y-6">
              {[
                { title: "Privacidade Soberana", desc: "Seus dados neurais são criptografados e processados localmente sempre que possível." },
                { title: "Inteligência Onisciente", desc: "Conexão em tempo real com as maiores bases de conhecimento do planeta." },
                { title: "Evolução Contínua", desc: "ANA aprende com seus padrões para servir melhor a cada dia." }
              ].map((b, i) => (
                <div key={i} className="flex gap-4 md:gap-6">
                  <div className="p-2.5 bg-blue-500/10 rounded-xl h-fit text-blue-400 shrink-0"><Star size={16} /></div>
                  <div className="space-y-1">
                    <h4 className="font-bold uppercase tracking-wider text-xs md:text-sm">{b.title}</h4>
                    <p className="text-white/40 text-xs md:text-sm leading-relaxed">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative aspect-square max-w-sm mx-auto w-full">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-[2rem] md:rounded-[4rem] blur-3xl animate-pulse" />
            <div className="relative h-full w-full bg-white/[0.02] border border-white/10 rounded-[2rem] md:rounded-[4rem] flex items-center justify-center overflow-hidden">
              <div className="scale-120 md:scale-150 opacity-20">
                <div className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-blue-500/30 animate-[spin_20s_linear_infinite]" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full border-2 border-purple-500/20 animate-[spin_15s_linear_infinite_reverse]" />
                </div>
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 sm:space-y-4">
                <Crown className="w-10 h-10 sm:w-16 sm:h-16 text-blue-500" />
                <span className="text-[8px] sm:text-[10px] uppercase tracking-[0.4em] sm:tracking-[0.5em] font-black text-blue-400">Elite Protocol</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 md:py-20 px-4 md:px-8 text-center border-t border-white/5">
        <p className="text-[8px] md:text-[10px] uppercase tracking-[0.15em] md:tracking-[0.5em] text-white/20 font-bold">© 2026 ANA Tech Ltda. • Todos os Direitos Reservados</p>
      </footer>
    </div>
  );
};

export default LandingPage;
