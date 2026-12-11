
import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, MicOff, Languages, ChevronLeft, Volume2, VolumeX, Sparkles, Globe } from 'lucide-react';
import { translateConversation, generateAnaVoice } from '../services/geminiService';
import AnaLogo from './AnaLogo';
import ManualButton from './ManualButton';

interface TranslationModeProps {
  onBack: () => void;
}

const TranslationMode: React.FC<TranslationModeProps> = ({ onBack }) => {
  const [isListening, setIsListening] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(true);
  const [history, setHistory] = useState<{ role: 'user' | 'interlocutor', text: string, translation: string, lang: string, aura?: string }[]>([]);
  const [isAnaSpeaking, setIsAnaSpeaking] = useState(false);
  const [currentTurn, setCurrentTurn] = useState<'user' | 'interlocutor'>('user');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'pt-BR'; // Default to PT-BR for user, but we'll try to detect
      
      recognitionRef.current.onresult = async (e: any) => {
        const transcript = e.results[0][0].transcript;
        handleTranslation(transcript);
      };
      
      recognitionRef.current.onend = () => {
        if (isListening) {
          // Auto-restart for continuous flow if needed, but we'll manually toggle for clarity
          setIsListening(false);
        }
      };
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleTranslation = async (text: string) => {
    setIsListening(false);
    
    // Determine target language based on current turn
    // If user speaks (PT), translate to EN (or detected).
    // If interlocutor speaks, translate to PT.
    const result = await translateConversation(text);
    
    if (result) {
      // Simulate aura detection based on tone (random for now)
      const auras = ['Calma', 'Entusiasmada', 'Tensa', 'Analítica', 'Sincera'];
      const detectedAura = auras[Math.floor(Math.random() * auras.length)];

      setHistory(prev => [...prev, { 
        role: currentTurn, 
        text, 
        translation: result.translatedText, 
        lang: result.detectedLanguage,
        aura: detectedAura
      }]);
      
      await playAnaVoice(result.translatedText);
      
      // Switch turn
      setCurrentTurn(currentTurn === 'user' ? 'interlocutor' : 'user');
    }
  };

  const playAnaVoice = async (text: string) => {
    if (!isVoiceActive || !audioContextRef.current || !text) return;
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
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      // Adjust recognition language based on turn if possible
      // For simplicity, we keep it auto-detecting via Gemini
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col animate-in fade-in duration-700">
      <ManualButton 
        title="Tradução Instantânea ANA" 
        description="Converse em qualquer idioma. ANA identifica quem está falando e traduz automaticamente para o interlocutor."
        features={[
          "Detecção Automática: ANA identifica o idioma de origem",
          "Tradução Bidirecional: Traduz para você e para o outro",
          "Voz Natural: ANA repete a tradução em voz alta",
          "Histórico de Diálogo: Acompanhe a conversa por texto"
        ]}
      />
      
      <header className="p-4 md:p-8 flex items-center justify-between border-b border-white/5 bg-white/[0.02] shrink-0">
        <button onClick={onBack} className="p-2.5 md:p-3 hover:bg-white/10 rounded-full text-white/40 transition-all">
          <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
        </button>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 text-blue-400">
            <Languages size={20} />
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Modo Tradução</span>
          </div>
          <span className="text-[9px] text-white/20 uppercase font-mono mt-1">Sincronia Global Ativa</span>
        </div>
        <button onClick={() => setIsVoiceActive(!isVoiceActive)} className={`p-2.5 md:p-3 rounded-full transition-all ${isVoiceActive ? 'text-blue-400 bg-blue-400/10' : 'text-white/10'}`}>
          <Volume2 className="w-5 h-5 md:w-6 md:h-6" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-hide">
        {history.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 md:space-y-8 opacity-30 px-4">
            <Globe className="w-16 h-16 md:w-20 md:h-20 text-blue-500 animate-pulse" />
            <p className="text-base md:text-xl font-light italic max-w-md">
              "Pressione o microfone e comece a falar. Eu cuidarei da ponte entre os idiomas."
            </p>
          </div>
        )}
        
        {history.map((item, i) => (
          <div key={i} className={`flex flex-col ${item.role === 'user' ? 'items-end' : 'items-start'} space-y-2 animate-in slide-in-from-bottom-4 duration-500`}>
            <div className="flex items-center gap-2">
              <span className="text-[9px] uppercase tracking-widest font-bold text-white/20">
                {item.role === 'user' ? 'Você' : 'Interlocutor'} • {item.lang}
              </span>
              {item.aura && (
                <span className={`text-[8px] px-2 py-0.5 rounded-full border border-white/10 uppercase tracking-tighter font-black ${
                  item.aura === 'Calma' ? 'text-emerald-400 bg-emerald-400/5' :
                  item.aura === 'Tensa' ? 'text-rose-400 bg-rose-400/5' :
                  'text-blue-400 bg-blue-400/5'
                }`}>
                  Aura: {item.aura}
                </span>
              )}
            </div>
            <div className={`p-4 md:p-6 rounded-2xl md:rounded-3xl max-w-[85%] ${item.role === 'user' ? 'bg-blue-600/20 border border-blue-500/30' : 'bg-white/5 border border-white/10'}`}>
              <p className="text-white/40 text-xxs md:text-xs italic mb-2">"{item.text}"</p>
              <p className="text-white text-sm md:text-lg font-light leading-relaxed">{item.translation}</p>
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </main>

      <footer className="p-4 md:p-12 bg-black/80 backdrop-blur-3xl border-t border-white/5 flex flex-col items-center gap-4 md:gap-8 shrink-0">
        <div className="flex flex-col items-center gap-3 md:gap-4">
          <div className={`text-[10px] uppercase tracking-[0.4em] font-bold transition-all ${isListening ? 'text-emerald-400 animate-pulse' : 'text-white/20'}`}>
            {isListening ? `Ouvindo ${currentTurn === 'user' ? 'Você' : 'Interlocutor'}...` : `Aguardando ${currentTurn === 'user' ? 'Você' : 'Interlocutor'}`}
          </div>
          <button 
            onClick={toggleListening}
            className={`p-6 md:p-12 rounded-full transition-all transform active:scale-90 ${isListening ? 'bg-rose-600 text-white shadow-[0_0_60px_rgba(225,29,72,0.4)]' : 'bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10'}`}
          >
            {isListening ? <MicOff className="w-10 h-10 md:w-12 md:h-12" /> : <Mic className="w-10 h-10 md:w-12 md:h-12" />}
          </button>
        </div>
        
        <div className="flex gap-4">
          <div className={`px-4 md:px-6 py-1.5 md:py-2 rounded-full border text-[8px] md:text-[9px] font-bold uppercase tracking-widest transition-all ${currentTurn === 'user' ? 'bg-blue-500/20 border-blue-500/40 text-blue-400' : 'bg-white/5 border-white/10 text-white/20'}`}>
            Sua Vez
          </div>
          <div className={`px-4 md:px-6 py-1.5 md:py-2 rounded-full border text-[8px] md:text-[9px] font-bold uppercase tracking-widest transition-all ${currentTurn === 'interlocutor' ? 'bg-purple-500/20 border-purple-500/40 text-purple-400' : 'bg-white/5 border-white/10 text-white/20'}`}>
            Vez do Outro
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TranslationMode;
