
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Mic, MicOff, Sparkles, Cpu, ShieldCheck, Search, Zap, Volume2, VolumeX, Crown } from 'lucide-react';
import { chatWithAnaStream, generateAnaVoice, saveInteraction } from '../services/geminiService';
import { AnaPersonality, AnaMode, AICore, UserLocation } from '../types';
import AnaLogo from './AnaLogo';
import ManualButton from './ManualButton';

interface ChatModeProps {
  onClose: () => void;
  onModeChange: (mode: AnaMode) => void;
  personality: AnaPersonality;
  isElite: boolean;
  location?: UserLocation;
}

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number = 24000) {
  const dataInt16 = new Int16Array(data.buffer);
  const buffer = ctx.createBuffer(1, dataInt16.length, sampleRate);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < dataInt16.length; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

const ChatMode: React.FC<ChatModeProps> = ({ onClose, onModeChange, personality, isElite, location }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ana', text: string, metadata?: string }[]>([
    { role: 'ana', text: 'Oi. Estou aqui presente com você. O que vamos perceber agora?' }
  ]);
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [isVoiceActive, setIsVoiceActive] = useState(true);
  const [isAnaSpeaking, setIsAnaSpeaking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const extractReply = (text: string) => {
    try {
        const replyMatch = text.match(/"reply":\s*"((?:[^"\\]|\\.)*)/);
        if (replyMatch) {
            return replyMatch[1]
                .replace(/\\n/g, '\n')
                .replace(/\\"/g, '"')
                .replace(/\\u([\dA-F]{4})/gi, (m) => String.fromCharCode(parseInt(m.replace(/\\u/g, ''), 16)));
        }
    } catch(e) {}
    
    if (text.length > 5 && !text.includes('"reply"')) {
       const clean = text.replace(/\{|\}|"|reply:|neuralSync:.*|coreMetadata:.*|triggerMode:.*|"/g, '').trim();
       if (clean) return clean;
    }
    return "";
  };

  const playAnaVoice = async (text: string) => {
    if (!isVoiceActive || !audioContextRef.current || !text) return;
    
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    if (currentVoiceSourceRef.current) {
      try { currentVoiceSourceRef.current.stop(); } catch(e) {}
    }

    try {
      setIsAnaSpeaking(true);
      const base64Audio = await generateAnaVoice(text);
      if (!base64Audio) {
        setIsAnaSpeaking(false);
        return;
      }

      const audioBytes = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => { setIsAnaSpeaking(false); currentVoiceSourceRef.current = null; };
      currentVoiceSourceRef.current = source;
      source.start();
    } catch (e) {
      console.error("Voz Ana falhou:", e);
      setIsAnaSpeaking(false);
    }
  };

  const processInput = async (textToProcess: string) => {
    if (!textToProcess.trim() || isLoading) return;
    
    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    if (currentVoiceSourceRef.current) {
      try { currentVoiceSourceRef.current.stop(); } catch(e) {}
    }

    const lowerText = textToProcess.toLowerCase();
    if (lowerText.includes('outra língua') || lowerText.includes('conversar em outra língua')) {
      onModeChange('translation');
      return;
    }
    if (lowerText.includes('problema técnico') || lowerText.includes('consertar') || lowerText.includes('ajuda técnica')) {
      onModeChange('tech-assistant');
      return;
    }

    setIsLoading(true);
    setMessages(prev => [...prev, { role: 'user', text: textToProcess }]);
    setInput('');
    setMessages(prev => [...prev, { role: 'ana', text: "", metadata: isElite ? "Elite Intelligence Processing..." : "Sincronizando com Memória..." }]);

    try {
      const streamResponse = await chatWithAnaStream(textToProcess, personality, isElite, location);
      let fullContent = "";
      let lastExtractedReply = "";

      for await (const chunk of streamResponse) {
        fullContent += chunk.text;
        const currentReply = extractReply(fullContent);
        
        if (currentReply) {
          lastExtractedReply = currentReply;
          setMessages(prev => {
            const newMsgs = [...prev];
            const lastMsg = newMsgs[newMsgs.length - 1];
            if (lastMsg && lastMsg.role === 'ana') {
              lastMsg.text = currentReply;
            }
            return [...newMsgs];
          });
        }
      }

      if (!lastExtractedReply && fullContent.trim().length > 0) {
        const cleanRawText = fullContent.replace(/\{|\}|"reply":|"neuralSync":.*|"coreMetadata":.*|"/g, '').trim();
        if (cleanRawText) {
          lastExtractedReply = cleanRawText;
          setMessages(prev => {
            const newMsgs = [...prev];
            const lastMsg = newMsgs[newMsgs.length - 1];
            if (lastMsg && lastMsg.role === 'ana') lastMsg.text = cleanRawText;
            return [...newMsgs];
          });
        }
      }

      if (lastExtractedReply) {
        // Critical: Save the AI's final response to the narrative memory so the "Judge" knows what Ana said.
        saveInteraction('model', lastExtractedReply);
        await playAnaVoice(lastExtractedReply);
      }

    } catch (error) {
      console.error("Erro na Ponte Neural:", error);
      const errorMsg = "Houve uma pequena oscilação na ponte neural. Pode repetir o que disse?";
      setMessages(prev => {
        const newMsgs = [...prev];
        const lastMsg = newMsgs[newMsgs.length - 1];
        if (lastMsg && lastMsg.role === 'ana') lastMsg.text = errorMsg;
        return [...newMsgs];
      });
      playAnaVoice(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.onresult = (e: any) => {
        setIsListening(false);
        processInput(e.results[0][0].transcript);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) recognitionRef.current?.stop();
    else { setInput(''); recognitionRef.current?.start(); setIsListening(true); }
  };

  return (
    <div className={`fixed inset-0 bg-[#020202]/98 z-[60] backdrop-blur-3xl flex flex-col items-center p-4 md:p-8 animate-in fade-in duration-700 ${isElite ? 'shadow-[inset_0_0_100px_rgba(59,130,246,0.1)]' : ''}`}>
      <ManualButton 
        title="Ponte Neural ANA" 
        description="ANA é onisciente. Ela utiliza Gemini, ChatGPT e Google Search para responder sobre tempo, notícias e qualquer informação da internet."
        features={[
          "Conhecimento Infinito: Respostas via Gemini, ChatGPT e Google",
          "Lembretes Proativos: ANA lembrará de medicamentos e hábitos",
          "Análise de Contexto: ANA entende o que você disse anteriormente",
          "Voz Dinâmica: Respostas faladas ou por texto"
        ]}
      />
      <header className="w-full max-w-5xl flex justify-between items-center mb-4 md:mb-8 z-10">
        <div className="flex items-center gap-3 md:gap-6">
          <button onClick={() => setIsVoiceActive(!isVoiceActive)} className={`p-2.5 md:p-3.5 rounded-full border transition-all ${isVoiceActive ? 'bg-blue-500/10 border-blue-500/30 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-white/5 border-white/5 text-white/20'}`}>
            <Volume2 className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className={`text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] transition-colors ${isListening ? 'text-emerald-400' : 'text-white/30'}`}>
                {isListening ? 'ANA está ouvindo...' : 'Neural Bridge'}
              </span>
              {isElite && <Crown size={12} className="text-blue-400 animate-pulse" />}
            </div>
            <span className="text-[8px] md:text-[9px] font-mono text-emerald-400 opacity-60 uppercase tracking-widest">{isElite ? 'Elite Sincronia Alpha' : 'Sincronia Estável'}</span>
          </div>
        </div>
        <button onClick={onClose} className="p-2.5 md:p-4 bg-white/5 rounded-full text-white/20 hover:text-white transition-colors hover:bg-white/10"><X className="w-5 h-5 md:w-6 md:h-6" /></button>
      </header>

      <div className="flex-1 w-full max-w-4xl flex flex-col justify-end pb-8 md:pb-16 space-y-6 md:space-y-10 relative z-10 overflow-hidden">
        <div className="flex flex-col items-center mb-2 md:mb-6 shrink-0">
           <AnaLogo size="sm" active={isListening || isLoading || isAnaSpeaking} />
           {isAnaSpeaking && (
              <div className="flex gap-1.5 mt-4 md:mt-8 h-8 items-center">
                {[1,2,3,4,5,6,7].map(i => (
                  <div key={i} className="w-1 md:w-1.5 bg-blue-400/80 rounded-full animate-bounce" style={{ height: `${10 + Math.random() * 15}px`, animationDelay: `${i*0.08}s` }} />
                ))}
              </div>
           )}
        </div>

        <div className="space-y-4 md:space-y-8 overflow-y-auto max-h-[50vh] pr-2 md:pr-6 scrollbar-hide pb-2 md:pb-6 flex-1">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
              <div className="max-w-[85%] md:max-w-[80%] space-y-2 md:space-y-3">
                <div className={`p-4 md:p-8 rounded-[1.5rem] md:rounded-[3rem] shadow-[0_10px_40px_rgba(0,0,0,0.5)] ${m.role === 'user' ? 'bg-white/5 text-blue-100 border border-white/10 text-sm md:text-base' : 'bg-white/[0.03] text-white/90 font-light leading-relaxed backdrop-blur-3xl border border-white/10 italic text-sm md:text-lg font-outfit'}`}>
                  {m.text || <span className="opacity-30 animate-pulse italic">ANA está percebendo...</span>}
                </div>
              </div>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>

        <div className="relative group max-w-3xl mx-auto w-full px-2 md:px-0 shrink-0">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && processInput(input)}
            placeholder={`O que você percebe agora?`}
            disabled={isLoading}
            className="w-full bg-[#0A0A0A] border border-white/10 rounded-full py-4 md:py-8 px-6 md:px-12 pr-28 md:pr-40 focus:outline-none focus:border-blue-500/40 transition-all text-sm md:text-xl font-light placeholder:text-white/5 shadow-[0_20px_80px_rgba(0,0,0,0.6)]"
          />
          <div className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 flex gap-2 md:gap-3">
            <button onClick={toggleListening} className={`p-2.5 md:p-5 rounded-full transition-all ${isListening ? 'bg-rose-500 text-white shadow-[0_0_40px_rgba(244,63,94,0.6)] scale-110' : 'bg-white/5 text-white/20 hover:text-white'}`}>
              <Mic className="w-5 h-5 md:w-6 md:h-6" />
            </button>
            <button onClick={() => processInput(input)} disabled={isLoading || !input.trim()} className="p-2.5 md:p-5 bg-white text-black rounded-full hover:scale-105 active:scale-95 transition-all shadow-2xl">
              <Send className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMode;
