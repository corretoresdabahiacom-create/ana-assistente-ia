
import React from 'react';
import { X, Shield, Book, Scale, Lock, FileText, CheckCircle2, AlertTriangle, Database, Settings, Activity, Mic, BarChart3, Zap, Crown, UserCog } from 'lucide-react';

interface TermsModalProps {
  onClose: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-500">
      <div className="bg-[#050505] border border-white/10 w-full max-w-4xl h-[90vh] rounded-[3rem] overflow-hidden shadow-2xl flex flex-col relative">
        
        {/* Header */}
        <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
          <div className="space-y-1">
            <h2 className="text-xl font-outfit font-light uppercase tracking-[0.2em] text-white">Termos e Condições</h2>
            <div className="flex items-center gap-2 text-[10px] text-blue-400 font-bold uppercase tracking-widest">
              <Shield size={12} /> Documento Legal ANA v4.0 (LGPD & Consentimento)
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all text-white/40 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-16 text-white/80 font-light leading-relaxed scrollbar-hide">
          
          {/* Section 1: Objectives */}
          <section className="space-y-6 border-b border-white/5 pb-12">
            <div className="flex items-center gap-3 text-blue-400 mb-2">
              <Book size={20} />
              <h3 className="text-sm uppercase tracking-[0.3em] font-black">1. Objetivo e Propósito</h3>
            </div>
            <div className="p-8 bg-white/5 rounded-[2rem] border border-white/5">
              <p className="mb-4 text-justify">
                O ANA (Assisted Neural Agent) é uma plataforma avançada de <strong>Inteligência Artificial Onisciente para Proteção e Assistência</strong>. Nosso objetivo é atuar como uma camada de inteligência integrada, processando informações globais e locais para servir ao usuário.
              </p>
              <h4 className="text-xs uppercase tracking-widest font-bold text-white/40 mb-3 mt-6">Funcionalidades Ativas:</h4>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-white/60">
                <li className="flex gap-3 items-start"><CheckCircle2 size={14} className="mt-1 text-blue-500 shrink-0"/> <strong>Vigília Ativa:</strong> Monitoramento de segurança e prosódia.</li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={14} className="mt-1 text-blue-500 shrink-0"/> <strong>Ponte Neural:</strong> Chat onisciente via Gemini, ChatGPT e Google.</li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={14} className="mt-1 text-blue-500 shrink-0"/> <strong>Tradução Instantânea:</strong> Conversação bilíngue em tempo real.</li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={14} className="mt-1 text-blue-500 shrink-0"/> <strong>Assistente Técnico:</strong> Suporte especializado para tecnologias e reparos.</li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={14} className="mt-1 text-blue-500 shrink-0"/> <strong>Enterprise Sync:</strong> Gestão de bem-estar para equipes (B2B).</li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={14} className="mt-1 text-blue-500 shrink-0"/> <strong>Creator Hub:</strong> Visão estratégica e auditoria de sistema.</li>
              </ul>
            </div>
          </section>

          {/* Section 2: User Manual */}
          <section className="space-y-8 border-b border-white/5 pb-12">
            <div className="flex items-center gap-3 text-emerald-400 mb-2">
              <FileText size={20} />
              <h3 className="text-sm uppercase tracking-[0.3em] font-black">2. Manual de Uso Completo</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/[0.02] p-6 rounded-3xl border border-white/5 flex gap-4 hover:bg-white/[0.04] transition-colors">
                 <div className="p-3 bg-blue-500/10 rounded-xl h-fit text-blue-400 shrink-0"><Mic size={20}/></div>
                 <div className="space-y-2">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider">Modo Vigília (Deep Listening)</h4>
                    <p className="text-[11px] text-white/50 text-justify leading-relaxed">
                      Escuta passiva do ambiente. Analisa a <strong>prosódia</strong> (tom, ritmo) para identificar ameaças ou estresse oculto. O áudio é processado em tempo real e descartado, mantendo apenas os metadados emocionais.
                    </p>
                 </div>
              </div>

              <div className="bg-white/[0.02] p-6 rounded-3xl border border-white/5 flex gap-4 hover:bg-white/[0.04] transition-colors">
                 <div className="p-3 bg-purple-500/10 rounded-xl h-fit text-purple-400 shrink-0"><Settings size={20}/></div>
                 <div className="space-y-2">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider">Neural Bridge (Chat)</h4>
                    <p className="text-[11px] text-white/50 text-justify leading-relaxed">
                      Interface conversacional direta. A ANA mantém uma <strong>memória narrativa local</strong> para dar continuidade às conversas anteriores, funcionando como um diário cognitivo inteligente.
                    </p>
                 </div>
              </div>

              <div className="bg-white/[0.02] p-6 rounded-3xl border border-white/5 flex gap-4 hover:bg-white/[0.04] transition-colors">
                 <div className="p-3 bg-amber-500/10 rounded-xl h-fit text-amber-400 shrink-0"><BarChart3 size={20}/></div>
                 <div className="space-y-2">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider">Dashboards & Biometria</h4>
                    <p className="text-[11px] text-white/50 text-justify leading-relaxed">
                      Painéis visuais que mostram sua Emoção Dominante, Energia Vital e Foco. Use-os para auto-regulação rápida durante o dia.
                    </p>
                 </div>
              </div>

              <div className="bg-white/[0.02] p-6 rounded-3xl border border-white/5 flex gap-4 hover:bg-white/[0.04] transition-colors">
                 <div className="p-3 bg-emerald-500/10 rounded-xl h-fit text-emerald-400 shrink-0"><Zap size={20}/></div>
                 <div className="space-y-2">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider">Feed de Insights</h4>
                    <p className="text-[11px] text-white/50 text-justify leading-relaxed">
                      Notificações inteligentes baseadas em padrões. A ANA detecta momentos de "Sincronia" ou "Vulnerabilidade" e sugere ações corretivas.
                    </p>
                 </div>
              </div>

              <div className="bg-white/[0.02] p-6 rounded-3xl border border-white/5 flex gap-4 hover:bg-white/[0.04] transition-colors col-span-1 md:col-span-2">
                 <div className="p-3 bg-rose-500/10 rounded-xl h-fit text-rose-400 shrink-0"><UserCog size={20}/></div>
                 <div className="space-y-2">
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider">Configurações & Personalidade</h4>
                    <p className="text-[11px] text-white/50 text-justify leading-relaxed">
                      Personalize como a ANA interage com você (Calma, Analítica, Direta). Ative o <strong>Modo Elite</strong> para processamento local aprimorado e maior privacidade de dados sensíveis.
                    </p>
                 </div>
              </div>
            </div>
          </section>

          {/* Section 3: Legal & Disclaimer */}
          <section className="space-y-6 border-b border-white/5 pb-12">
            <div className="flex items-center gap-3 text-rose-400 mb-2">
              <Scale size={20} />
              <h3 className="text-sm uppercase tracking-[0.3em] font-black">3. Jurídico e Isenção de Responsabilidade</h3>
            </div>
            
            <div className="space-y-6 text-sm text-justify bg-rose-500/5 p-8 rounded-3xl border border-rose-500/10">
              <div className="flex items-start gap-4">
                <AlertTriangle size={24} className="text-rose-500 shrink-0 mt-1" />
                <div className="space-y-4">
                  <p>
                    <strong>NATUREZA DO SERVIÇO E SUGESTÕES:</strong> A ANA utiliza modelos probabilísticos de Inteligência Artificial para gerar <strong>sugestões</strong>. O usuário compreende que o aplicativo <strong>apenas sugere</strong> caminhos, e que a <strong>decisão final e soberana a todo momento é do usuário</strong>.
                  </p>
                  <p>
                    <strong>ISENÇÃO DE RESPONSABILIDADE:</strong> O aplicativo e seus desenvolvedores <strong>não se responsabilizam</strong> por quaisquer decisões tomadas pelo usuário, ainda que baseadas em sugestões fornecidas pela IA. O usuário tem total liberdade para <strong>não realizar</strong> o que foi sugerido.
                  </p>
                  <p>
                    <strong>CIÊNCIA DE ERROS DA IA:</strong> O usuário declara estar ciente de que o aplicativo utiliza Inteligência Artificial e que esta <strong>pode cometer erros ou alucinações</strong>. O uso das informações é de inteira responsabilidade do usuário.
                  </p>
                  <p>
                    <strong>NÃO É UM DISPOSITIVO MÉDICO:</strong> Este aplicativo <strong>não substitui</strong> o julgamento profissional de médicos, psicólogos ou psiquiatras. Em emergências, contate as autoridades.
                  </p>
                  <p className="text-justify">
                    <strong>APRENDIZADO DE IDIOMAS (FAST LINGO):</strong> O usuário compreende que o aprendizado de uma nova língua <strong>depende exclusivamente do seu esforço, dedicação e prática constante</strong>. O aplicativo e seus desenvolvedores <strong>não garantem</strong> que o usuário irá aprender o idioma, sendo as ferramentas fornecidas apenas como auxílio didático.
                  </p>
                  <p className="text-justify">
                    <strong>ASSISTENTE TÉCNICO E RISCOS:</strong> O suporte técnico fornecido pela ANA é estritamente <strong>sugestivo</strong> e informativo. O usuário reconhece que:
                    <br />1. O aplicativo <strong>não substitui</strong> o profissional técnico competente.
                    <br />2. Intervenções em aparelhos elétricos ou eletrônicos envolvem <strong>riscos reais de morte por choque elétrico</strong>.
                    <br />3. O aplicativo e seus desenvolvedores <strong>não se responsabilizam</strong> por danos à integridade física ou mental do usuário, nem por danos causados aos aparelhos ou propriedades resultantes da aplicação das sugestões.
                  </p>
                  <div className="p-6 bg-rose-500/10 rounded-2xl border border-rose-500/20 text-rose-200">
                    <strong className="block mb-2 uppercase tracking-widest text-[10px]">Cláusula de Proteção e Consentimento de Dados</strong>
                    <p className="mb-4">
                       Ao aceitar estes termos, o usuário concorda expressamente que os criadores, desenvolvedores, investidores e parceiros da ANA Tech <strong>estão isentos de qualquer responsabilidade</strong> por danos resultantes do uso do aplicativo.
                     </p>
                    <p className="font-bold text-rose-400">
                       DECLARAÇÃO DE CONSENTIMENTO LGPD: Eu autorizo expressamente o aplicativo ANA a coletar meus dados e acessar minha Câmera, Microfone (incluindo gravações de áudio), Agenda de Contatos e Localização para o pleno funcionamento das ferramentas de vigília, tradução, assistência técnica e aprendizado.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: LGPD */}
          <section className="space-y-6">
            <div className="flex items-center gap-3 text-purple-400 mb-2">
              <Database size={20} />
              <h3 className="text-sm uppercase tracking-[0.3em] font-black">4. Lei Geral de Proteção de Dados (LGPD)</h3>
            </div>
            <div className="space-y-4 text-sm bg-purple-500/5 p-8 rounded-3xl border border-purple-500/10 text-justify">
              <p>
                Em estrita conformidade com a <strong>Lei Federal nº 13.709/2018 (LGPD)</strong>, estabelecemos os seguintes direitos e deveres:
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <li className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <strong className="text-purple-300 block mb-1">Minimização de Dados</strong>
                  <span className="text-white/60 text-xs">Coletamos apenas o estritamente necessário para a execução do protocolo neural.</span>
                </li>
                <li className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <strong className="text-purple-300 block mb-1">Processamento Local</strong>
                  <span className="text-white/60 text-xs">Priorizamos o processamento no dispositivo (Edge AI) para garantir que seus pensamentos não deixem seu controle.</span>
                </li>
                <li className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <strong className="text-purple-300 block mb-1">Soberania do Usuário</strong>
                  <span className="text-white/60 text-xs">Você pode solicitar a exclusão completa (Direito ao Esquecimento) de seus logs e perfil neural a qualquer momento.</span>
                </li>
                <li className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <strong className="text-purple-300 block mb-1">Não Comercialização</strong>
                  <span className="text-white/60 text-xs">ANA Tech Ltda. garante que seus dados emocionais e de voz <strong>jamais serão vendidos</strong> a terceiros.</span>
                </li>
              </ul>
            </div>
          </section>

        </div>

        {/* Footer Action */}
        <div className="p-8 border-t border-white/5 bg-black/40 flex justify-end">
          <button 
            onClick={onClose}
            className="px-10 py-4 bg-white text-black rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white/90 transition-all active:scale-95 flex items-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
          >
            <CheckCircle2 size={16} /> Declaro que Li e Concordo
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
