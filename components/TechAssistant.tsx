
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Mic, MicOff, Wrench, ChevronLeft, Search, CheckCircle2, AlertCircle, User, Phone, PlayCircle, FileText, Sparkles } from 'lucide-react';
import { getTechSupportHelp, generateAnaVoice } from '../services/geminiService';
import AnaLogo from './AnaLogo';
import ManualButton from './ManualButton';

interface TechAssistantProps {
  onBack: () => void;
}

const TechAssistant: React.FC<TechAssistantProps> = ({ onBack }) => {
  const [device, setDevice] = useState('');
  const [problem, setProblem] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [solution, setSolution] = useState<any | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isAnaSpeaking, setIsAnaSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        if (!device) setDevice(transcript);
        else if (!problem) setProblem(transcript);
        setIsListening(false);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, [device, problem]);

  const handleSearch = async () => {
    if (!device || !problem) return;
    setIsLoading(true);
    const result = await getTechSupportHelp(device, problem);
    setSolution(result);
    setIsLoading(false);
    
    if (result?.explanation) {
      await playAnaVoice(result.explanation);
    }

    // Set a timer to ask if it worked after 5 minutes (simulated with 30 seconds for demo/testing)
    setTimeout(() => {
      askIfWorked();
    }, 300000); // 5 minutes
  };

  const askIfWorked = async () => {
    const question = "Já se passaram 5 minutos. Conseguiu resolver o problema com as instruções que passei?";
    await playAnaVoice(question);
    setShowFeedback(true);
  };

  const handleFeedback = async (success: boolean) => {
    setShowFeedback(false);
    if (success) {
      const msg = "Que bom que conseguimos. Parabéns!";
      await playAnaVoice(msg);
      // Reset or offer more help
    } else {
      const msg = "Sinto muito. Você quer que eu pesquise mais opções ou prefere me informar melhor o que está acontecendo?";
      await playAnaVoice(msg);
      // User can then provide more info or we can offer contacts
    }
  };

  const playAnaVoice = async (text: string) => {
    if (!audioContextRef.current || !text) return;
    if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
    if (currentVoiceSourceRef.current) try { currentVoiceSourceRef.current.stop(); } catch(e) {}

    try {
      setIsAnaSpeaking(true);
      const base64Audio = await generateAnaVoice(text);
      if (base64Audio) {
        const binaryString = atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        
        const dataInt16 = new Int16Array(bytes.buffer);
        const buffer = audioContextRef.current.createBuffer(1, dataInt16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
        
        const source = audioContextRef.current.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContextRef.current.destination);
        source.onended = () => { setIsAnaSpeaking(false); currentVoiceSourceRef.current = null; };
        currentVoiceSourceRef.current = source;
        source.start();
      } else {
        setIsAnaSpeaking(false);
      }
    } catch (e) {
      setIsAnaSpeaking(false);
    }
  };

  const toggleListening = () => {
    if (isListening) recognitionRef.current?.stop();
    else { recognitionRef.current?.start(); setIsListening(true); }
  };

  return (
    <div className="fixed inset-0 bg-[#050505] z-50 flex flex-col animate-in fade-in duration-700 overflow-hidden">
      <ManualButton 
        title="Assistente Técnico ANA" 
        description="Suporte especializado para seus aparelhos. ANA pesquisa manuais, vídeos e fóruns para resolver seus problemas tecnológicos."
        features={[
          "Pesquisa Global: Acesso a manuais e vídeos de reparo",
          "Passo-a-passo: Instruções claras para o conserto",
          "Acompanhamento: ANA pergunta se funcionou após 5 minutos",
          "Suporte Direto: Opção de contato com suporte oficial ou agenda"
        ]}
      />

      <header className="p-4 md:p-8 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
        <button onClick={onBack} className="p-2.5 md:p-3 hover:bg-white/10 rounded-full text-white/40 transition-all">
          <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
        </button>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 text-amber-400">
            <Wrench size={20} />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Suporte Tecnológico</span>
          </div>
          <span className="text-[9px] text-white/20 uppercase font-mono mt-1">Diagnóstico em Tempo Real</span>
        </div>
        <div className="w-10" />
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-12 space-y-6 md:space-y-12 scrollbar-hide">
        {!solution ? (
          <div className="max-w-2xl mx-auto space-y-6 md:space-y-12 py-6 md:py-12 px-2">
            <div className="text-center space-y-4">
              <h2 className="text-xl md:text-3xl font-outfit font-light uppercase tracking-widest">O que vamos consertar?</h2>
              <p className="text-white/30 font-light italic text-xs md:text-sm">Informe o aparelho e o que está acontecendo.</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-white/20 ml-4">Aparelho (Marca/Modelo)</label>
                <div className="relative">
                  <input 
                    value={device}
                    onChange={(e) => setDevice(e.target.value)}
                    placeholder="Ex: iPhone 13, Smart TV Samsung 55..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl py-4 md:py-6 px-5 md:px-8 text-sm md:text-base text-white focus:outline-none focus:border-amber-500/40 transition-all"
                  />
                  <button onClick={toggleListening} className={`absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full ${isListening ? 'text-rose-500 animate-pulse' : 'text-white/20'}`}><Mic size={18}/></button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-white/20 ml-4">Qual o problema?</label>
                <div className="relative">
                  <textarea 
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="Descreva o que está acontecendo ou o que quer fazer..."
                    rows={4}
                    className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-[2rem] py-4 md:py-6 px-5 md:px-8 text-sm md:text-base text-white focus:outline-none focus:border-amber-500/40 transition-all resize-none"
                  />
                </div>
              </div>

              <button 
                onClick={handleSearch}
                disabled={isLoading || !device || !problem}
                className="w-full py-4 md:py-6 bg-amber-500 text-black rounded-2xl md:rounded-3xl font-bold uppercase tracking-[0.2em] text-xs hover:bg-amber-400 transition-all disabled:opacity-20 flex items-center justify-center gap-3 cursor-pointer"
              >
                {isLoading ? <Sparkles className="animate-spin" /> : <Search size={16} />}
                {isLoading ? 'Pesquisando Soluções...' : 'Buscar Ajuda Técnica'}
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-6 md:space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700 px-2">
            <div className="bg-white/5 border border-white/10 p-5 md:p-10 rounded-[1.5rem] md:rounded-[3rem] space-y-6 md:space-y-8">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-lg md:text-xl font-outfit font-light uppercase tracking-widest text-amber-400">{device}</h3>
                  <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold">Diagnóstico e Reparo</p>
                </div>
                <Wrench size={32} className="text-white/5 shrink-0" />
              </div>

              <div className="space-y-6">
                <div className="p-4 md:p-6 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
                  <p className="text-white/80 font-light leading-relaxed italic text-sm md:text-base">"{solution.explanation}"</p>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] uppercase tracking-widest font-bold text-white/30 flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-400" /> Passos Recomendados
                  </h4>
                  <div className="space-y-3">
                    {solution.steps.map((step: string, i: number) => (
                      <div key={i} className="flex gap-3 md:gap-4 p-4 md:p-5 bg-white/[0.02] rounded-2xl border border-white/5">
                        <span className="text-amber-500 font-mono text-xs shrink-0">0{i+1}</span>
                        <p className="text-xs md:text-sm text-white/70 font-light">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {solution.resources && solution.resources.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-[10px] uppercase tracking-widest font-bold text-white/30 flex items-center gap-2">
                      <PlayCircle size={14} className="text-blue-400" /> Recursos e Vídeos
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                      {solution.resources.map((res: string, i: number) => (
                        <a 
                          key={i} 
                          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(device + ' ' + res)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3 md:p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl flex items-center gap-3 text-[9px] md:text-[10px] text-blue-300 font-medium hover:bg-blue-500/10 transition-all"
                        >
                          <PlayCircle size={14} className="shrink-0" /> {res} (Ver Vídeo)
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 md:pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] text-white/20 uppercase tracking-widest font-bold">Suporte Oficial</span>
                  <p className="text-xs text-white/60">{solution.supportContact}</p>
                </div>
                <button onClick={() => setSolution(null)} className="text-[10px] uppercase tracking-widest font-bold text-white/30 hover:text-white transition-colors cursor-pointer">Nova Pesquisa</button>
              </div>
            </div>

            {showFeedback && (
              <div className="bg-blue-600 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] text-center space-y-6 md:space-y-8 animate-in zoom-in-95 duration-500 shadow-2xl">
                <h3 className="text-xl md:text-2xl font-outfit font-light uppercase tracking-widest text-white">Funcionou?</h3>
                <p className="text-white/70 font-light italic text-xs md:text-sm">Conseguiu resolver o problema com os passos acima?</p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <button onClick={() => handleFeedback(true)} className="px-6 md:px-12 py-3.5 md:py-4 bg-white text-blue-600 rounded-xl md:rounded-2xl font-bold uppercase tracking-widest text-[10px] md:text-xs hover:bg-blue-50 transition-all cursor-pointer">Sim, deu certo!</button>
                  <button onClick={() => handleFeedback(false)} className="px-6 md:px-12 py-3.5 md:py-4 bg-white/10 border border-white/20 text-white rounded-xl md:rounded-2xl font-bold uppercase tracking-widest text-[10px] md:text-xs hover:bg-white/20 transition-all cursor-pointer">Não, ainda não</button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {isAnaSpeaking && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-2 h-8 items-center bg-black/40 backdrop-blur-xl px-6 rounded-full border border-white/10">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="w-1 bg-amber-400/80 rounded-full animate-bounce" style={{ height: `${10 + Math.random() * 15}px`, animationDelay: `${i*0.1}s` }} />
          ))}
          <span className="text-[8px] font-bold text-amber-400 uppercase tracking-widest ml-2">ANA falando...</span>
        </div>
      )}
    </div>
  );
};

export default TechAssistant;
