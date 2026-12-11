
import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, ChevronLeft, Send, Sparkles, Brain, LayoutGrid, Heart, Activity, Info, Quote, MessageCircle, Watch, ShieldAlert, CloudRain, Trees, VolumeX, Volume2, Waves, Volume1, ShieldCheck, UserCheck, Eye, Shield, Wind } from 'lucide-react';
import { analyzeDeepListening, getCognitiveSummary, generateAnaVoice } from '../services/geminiService';
import { ProsodyData } from '../types';
import ManualButton from './ManualButton';

interface DeepListeningProps {
  onBack: () => void;
  onAnalysisUpdate?: (data: { perceivedEmotion?: string, intensity?: number }) => void;
}

type AmbientType = 'none' | 'rain' | 'forest' | 'waves';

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

const DeepListening: React.FC<DeepListeningProps> = ({ onBack, onAnalysisUpdate }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isWatchMode, setIsWatchMode] = useState(false); // Flag for Passive Watch Mode (Sentinela)
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [anaResponse, setAnaResponse] = useState<any | null>(null);
  const [summary, setSummary] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [isHapticPulse, setIsHapticPulse] = useState(false);
  const [isLongPulse, setIsLongPulse] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [liveProsody, setLiveProsody] = useState<string>(''); // For UI feedback
  
  const [isVoiceActive, setIsVoiceActive] = useState(true);
  const [isAnaSpeaking, setIsAnaSpeaking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Ambient Sound State
  const [ambientType, setAmbientType] = useState<AmbientType>('none');
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);

  // Audio Analysis Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioDataRef = useRef<{ volumes: number[], frequencies: number[], startTime: number }>({
    volumes: [],
    frequencies: [],
    startTime: 0
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [anaResponse, transcript, interimTranscript, summary, showOptions]);

  // Ambient Sound Logic
  useEffect(() => {
    if (ambientType !== 'none') {
      if (!ambientAudioRef.current) {
        ambientAudioRef.current = new Audio();
        ambientAudioRef.current.loop = true;
      }
      
      const sources: Record<string, string> = {
        rain: 'https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3', // Gentle Rain
        forest: 'https://assets.mixkit.co/active_storage/sfx/2432/2432-preview.mp3', // Forest Birds
        waves: 'https://assets.mixkit.co/active_storage/sfx/1194/1194-preview.mp3' // Ocean Waves
      };
      
      ambientAudioRef.current.src = sources[ambientType];
      ambientAudioRef.current.volume = 0.2; // Low background volume
      
      if (isAmbientPlaying) {
        ambientAudioRef.current.play().catch(e => console.log("Audio play prevented:", e));
      }
    } else {
      if (ambientAudioRef.current) {
        ambientAudioRef.current.pause();
      }
    }
    
    return () => {
      if (ambientAudioRef.current) ambientAudioRef.current.pause();
    };
  }, [ambientType]);

  useEffect(() => {
    if (ambientAudioRef.current && ambientType !== 'none') {
      if (isAmbientPlaying) ambientAudioRef.current.play().catch(e => console.log(e));
      else ambientAudioRef.current.pause();
    }
  }, [isAmbientPlaying]);

  const toggleAmbient = (type: AmbientType) => {
    if (ambientType === type) {
      setIsAmbientPlaying(!isAmbientPlaying);
    } else {
      setAmbientType(type);
      setIsAmbientPlaying(true);
    }
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'pt-BR';
      recognitionRef.current.onresult = (event: any) => {
        let finalText = '';
        let interimText = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) finalText += event.results[i][0].transcript;
          else interimText += event.results[i][0].transcript;
        }
        if (finalText) {
          setTranscript((prev) => (prev ? `${prev} ${finalText}` : finalText));
          setInterimTranscript('');
        } else setInterimTranscript(interimText);
      };
      recognitionRef.current.onend = () => { if (isRecording) recognitionRef.current?.start(); };
    }
  }, [isRecording]);

  const startAudioAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      
      inputAudioContextRef.current = audioContext;
      analyserRef.current = analyser;
      audioDataRef.current = { volumes: [], frequencies: [], startTime: Date.now() };
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const analyze = () => {
        if (!analyserRef.current || !isRecording) return;
        
        analyserRef.current.getByteFrequencyData(dataArray);
        
        // Calculate RMS (Volume/Energy)
        let sumSquares = 0;
        let weightedSum = 0;
        let sum = 0;
        
        for (let i = 0; i < bufferLength; i++) {
           const val = dataArray[i];
           sumSquares += val * val;
           sum += val;
           weightedSum += val * i;
        }
        
        const rms = Math.sqrt(sumSquares / bufferLength) / 255; // Normalized 0-1
        const centroid = sum > 0 ? weightedSum / sum : 0;
        
        // Push raw data to buffer
        audioDataRef.current.volumes.push(rms);
        audioDataRef.current.frequencies.push(centroid);
        
        // Update UI occasionally with live stats
        if (Math.random() > 0.9) {
           const volPct = (rms * 100).toFixed(0);
           setLiveProsody(`Vol: ${volPct}%`);
        }
        
        if (isRecording) requestAnimationFrame(analyze);
      };
      
      analyze();
    } catch (err) { console.error("Microfone fail:", err); }
  };

  const calculateProsody = (text: string): ProsodyData => {
    const { volumes, frequencies, startTime } = audioDataRef.current;
    const duration = (Date.now() - startTime) / 1000;
    
    // Average Volume
    const averageVolume = volumes.length > 0 ? volumes.reduce((a, b) => a + b) / volumes.length : 0;
    
    // Volume Variance (Stability of emotion)
    const volumeVariance = volumes.length > 0 ? volumes.reduce((a, b) => a + Math.pow(b - averageVolume, 2), 0) / volumes.length : 0;
    
    // Frequency Centroid (Tone - High pitch vs Low pitch)
    const frequencyCentroid = frequencies.length > 0 ? (frequencies.reduce((a, b) => a + b) / frequencies.length) * (44100 / 512) : 0;
    
    // Speech Rate (Words per second)
    const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
    const speechRate = duration > 0 ? wordCount / duration : 0;
    
    // Reset buffers after calculation (Discarding raw audio data)
    audioDataRef.current = { volumes: [], frequencies: [], startTime: Date.now() };

    return { averageVolume, volumeVariance, frequencyCentroid, speechRate, duration };
  };

  const triggerHapticFeedback = (long = false) => {
    if ("vibrate" in navigator) navigator.vibrate(long ? 800 : 50);
    if (long) { setIsLongPulse(true); setTimeout(() => setIsLongPulse(false), 1200); }
    else { setIsHapticPulse(true); setTimeout(() => setIsHapticPulse(false), 800); }
  };

  const playAnaVoice = async (text: string) => {
    if (!isVoiceActive || !audioContextRef.current) return;
    if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
    if (currentVoiceSourceRef.current) try { currentVoiceSourceRef.current.stop(); } catch(e) {}
    try {
      setIsAnaSpeaking(true);
      const base64Audio = await generateAnaVoice(text);
      if (!base64Audio) { setIsAnaSpeaking(false); return; }
      const audioBytes = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => { setIsAnaSpeaking(false); currentVoiceSourceRef.current = null; };
      currentVoiceSourceRef.current = source;
      source.start();
    } catch (e) { setIsAnaSpeaking(false); }
  };

  const toggleRecording = () => {
    if (isRecording) { 
        recognitionRef.current?.stop(); 
        setIsRecording(false);
        setIsWatchMode(false);
        
        // Clean up streams
        if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
        if (inputAudioContextRef.current) inputAudioContextRef.current.close();
    }
    else { 
        setInterimTranscript(''); 
        recognitionRef.current?.start(); 
        setIsRecording(true); 
        setIsWatchMode(true); // Enable Watch Mode visual indicators
        startAudioAnalysis(); 
        triggerHapticFeedback(isWatchMode); 
    }
  };

  const triggerSummary = async (conversationHistory: string[]) => {
    if (conversationHistory.length === 0) return;
    setLoading(true);
    try {
      const result = await getCognitiveSummary(conversationHistory);
      setSummary(result);
      setAnaResponse(null);
      setShowOptions(false);
    } catch (e) {
      console.error("Erro ao gerar sumário:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    const fullText = (transcript + ' ' + interimTranscript).trim();
    if (!fullText) return;
    setLoading(true); 
    triggerHapticFeedback(isWatchMode); 
    setHistory(prev => [...prev, fullText]);
    
    // Calculate prosody before resetting buffers
    const prosody = calculateProsody(fullText);
    
    const result = await analyzeDeepListening(fullText, undefined, isWatchMode, prosody);
    
    setAnaResponse(result); 
    setTranscript(''); 
    setInterimTranscript(''); 
    setLoading(false); 
    setShowOptions(true);
    setLiveProsody(''); // Clear live stats on send
    
    // Update Global App State based on this analysis
    if (onAnalysisUpdate && result) {
      onAnalysisUpdate({
        perceivedEmotion: result.perceivedEmotion,
        intensity: result.intensity
      });
    }

    if (result.reflection) playAnaVoice(result.reflection);
  };

  const getIntensityStyles = (intensity: number, emotion: string) => {
    // Dynamic styling based on intensity
    const normalizedIntensity = Math.min(Math.max(intensity, 0), 1);
    
    // Colors
    let glowColor = "rgba(59, 130, 246, 0.4)"; // Blue default
    let borderColor = "rgba(59, 130, 246, 0.2)";
    let bgColor = "rgba(59, 130, 246, 0.05)";
    
    const lower = (emotion || "").toLowerCase();
    
    if (lower.includes('alerta') || lower.includes('medo') || lower.includes('raiva') || lower.includes('ansiedade')) {
       glowColor = `rgba(244, 63, 94, ${0.4 + normalizedIntensity * 0.4})`; // Red
       borderColor = `rgba(244, 63, 94, ${0.3 + normalizedIntensity * 0.3})`;
       bgColor = "rgba(244, 63, 94, 0.1)";
    } else if (lower.includes('calma') || lower.includes('sereno') || lower.includes('paz')) {
       glowColor = `rgba(16, 185, 129, ${0.4 + normalizedIntensity * 0.2})`; // Emerald
       borderColor = "rgba(16, 185, 129, 0.3)";
       bgColor = "rgba(16, 185, 129, 0.05)";
    }

    // Animation Speed - Higher intensity = Faster pulse
    const duration = Math.max(0.5, 4 - (normalizedIntensity * 3)) + 's';
    
    // Glow Size
    const size = (60 + normalizedIntensity * 150) + 'px';

    return {
      style: { 
        '--glow-duration': duration, 
        '--glow-color': glowColor, 
        '--glow-color-soft': borderColor,
        '--glow-size': size,
        backgroundColor: bgColor,
        borderColor: borderColor
      } as React.CSSProperties,
      className: `empathy-glow border-2 transition-all duration-1000`
    };
  };

  return (
    <div className="fixed inset-0 bg-[#000000] z-50 flex flex-col transition-all duration-1000 overflow-hidden">
      <ManualButton 
        title="Escuta Profunda ANA" 
        description="Monitoramento avançado do ambiente e análise de prosódia em tempo real."
        features={[
          "Vigília Ativa: ANA percebe o ambiente e detecta perigos",
          "Detector de Mentiras: Análise de incongruências na fala de terceiros",
          "Protocolo Sentinela: Proteção máxima durante conversas",
          "Sons Ambientes: Melhore sua concentração ou relaxamento"
        ]}
      />
      <div className={`absolute inset-0 pointer-events-none transition-all duration-[1500ms] bg-blue-500/5 blur-[120px] ${isLongPulse ? 'scale-150 opacity-100' : 'scale-100 opacity-0'}`} />
      
      <header className="p-10 flex items-center justify-between relative z-10">
        <button onClick={onBack} className="p-4 hover:bg-white/10 rounded-full text-white/40 transition-all active:scale-90">
          <ChevronLeft size={32} />
        </button>

        <div className="flex items-center gap-6">
          {/* Ambient Sound Controls */}
          <div className="flex items-center gap-3 bg-white/[0.03] px-6 py-3 rounded-full border border-white/10 backdrop-blur-3xl shadow-xl">
            <button onClick={() => toggleAmbient('rain')} className={`p-2.5 rounded-full transition-all ${ambientType === 'rain' && isAmbientPlaying ? 'text-blue-400 bg-blue-400/20 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'text-white/20 hover:text-white/60'}`} title="Chuva Suave"><CloudRain size={20} /></button>
            <button onClick={() => toggleAmbient('forest')} className={`p-2.5 rounded-full transition-all ${ambientType === 'forest' && isAmbientPlaying ? 'text-emerald-400 bg-emerald-400/20 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'text-white/20 hover:text-white/60'}`} title="Floresta"><Trees size={20} /></button>
            <button onClick={() => toggleAmbient('waves')} className={`p-2.5 rounded-full transition-all ${ambientType === 'waves' && isAmbientPlaying ? 'text-cyan-400 bg-cyan-400/20 shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'text-white/20 hover:text-white/60'}`} title="Ondas"><Waves size={20} /></button>
            <div className="w-[1px] h-6 bg-white/10 mx-1" />
            <button onClick={() => setIsAmbientPlaying(!isAmbientPlaying)} className={`p-2.5 rounded-full transition-all ${isAmbientPlaying ? 'text-white' : 'text-white/10'}`} disabled={ambientType === 'none'}>{isAmbientPlaying ? <Volume2 size={20} /> : <VolumeX size={20} />}</button>
          </div>
        </div>

        <div className="flex items-center gap-5">
           <div className={`flex items-center gap-4 px-8 py-4 rounded-full text-[11px] font-black uppercase tracking-[0.3em] transition-all ${isWatchMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 animate-pulse' : 'bg-white/5 border-white/5 text-white/20'}`}>
            <ShieldCheck size={16} /> Protocolo Sentinela
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-24 flex flex-col items-center justify-center relative z-10 scrollbar-hide pb-40">
        <div className="w-full max-w-4xl text-center space-y-12 md:space-y-20">
          {!anaResponse && !summary && (
            <div className="space-y-8 md:space-y-12 animate-in fade-in duration-1000">
               <div className="relative inline-block w-full">
                 <div className="absolute inset-0 blur-[120px] bg-blue-500/25 rounded-full animate-pulse" />
                 <p className="text-white/20 font-light text-2xl md:text-6xl leading-tight italic font-outfit relative z-10 tracking-wide">
                   "Estou percebendo o ambiente por você. <br className="hidden md:inline"/>Sinta-se em segurança para falar."
                 </p>
                 <div className="flex flex-col items-center gap-6 mt-8 md:mt-16">
                    <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                       <div className={`flex items-center gap-3 text-[10px] uppercase tracking-[0.5em] font-bold transition-colors ${isWatchMode ? 'text-blue-400' : 'text-white/10'}`}><Eye size={14} /> Percepção Ativa</div>
                       <div className={`flex items-center gap-3 text-[10px] uppercase tracking-[0.5em] font-bold transition-colors ${isWatchMode ? 'text-emerald-400' : 'text-white/10'}`}><Shield size={14} /> Análise Prosódica</div>
                    </div>
                    {isWatchMode && liveProsody && (
                       <div className="px-6 py-2 bg-white/5 rounded-full border border-white/10 text-[10px] font-mono text-emerald-400/80 animate-pulse tracking-widest uppercase">
                          Biometria: {liveProsody}
                       </div>
                    )}
                 </div>
               </div>
            </div>
          )}

          {anaResponse && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000 w-full animate-pulse">
              {anaResponse.guardianNote && (
                <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-700">
                  <div className="px-6 md:px-10 py-3.5 bg-rose-500/20 border border-rose-500/40 rounded-full text-rose-500 text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] md:tracking-[0.5em] shadow-[0_0_60px_rgba(244,63,94,0.25)] flex items-center gap-3 text-center">
                    <ShieldAlert size={18} className="animate-pulse shrink-0" /> ALERTA DE VULNERABILIDADE / INCONGRUÊNCIA
                  </div>
                  <p className="text-rose-400/80 text-sm font-medium italic tracking-wide max-w-xl mx-auto leading-relaxed px-4 text-justify">
                    {anaResponse.guardianNote}
                  </p>
                </div>
              )}

              <div 
                className={`p-6 md:p-20 rounded-[2.5rem] md:rounded-[6rem] text-center transition-all duration-1000 relative shadow-3xl ${getIntensityStyles(anaResponse.intensity, anaResponse.perceivedEmotion).className}`}
                style={getIntensityStyles(anaResponse.intensity, anaResponse.perceivedEmotion).style}
              >
                 <div className="mb-6 md:mb-12 flex flex-col items-center gap-4">
                    <div className="flex items-center gap-3 px-6 py-2.5 bg-black/20 rounded-full border border-white/5 backdrop-blur-3xl">
                       <UserCheck size={16} className="text-white/80" />
                       <span className="text-[12px] uppercase tracking-[0.6em] text-white/90 font-black">{anaResponse.perceivedEmotion}</span>
                    </div>
                 </div>
                 <p className={`text-xl md:text-4xl font-light text-white leading-relaxed font-outfit ${anaResponse.cadence === 'slow' ? 'italic' : ''} tracking-wide`}>
                   "{anaResponse.reflection}"
                 </p>
              </div>

              {showOptions && (
                <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-8 animate-in fade-in duration-1000 delay-500 px-4">
                  <button onClick={() => triggerSummary(history)} className="px-6 py-4 md:px-12 md:py-6 bg-white/5 border border-white/10 rounded-[1.5rem] md:rounded-[2.5rem] text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.4em] font-black text-white/45 hover:bg-white/10 hover:text-white transition-all shadow-2xl">Relatório de Vigília</button>
                  <button onClick={() => { setAnaResponse(null); setShowOptions(false); }} className="px-6 py-4 md:px-12 md:py-6 bg-white/5 border border-white/10 rounded-[1.5rem] md:rounded-[2.5rem] text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.4em] font-black text-white/20 hover:text-white transition-all">Continuar Escuta</button>
                </div>
              )}
            </div>
          )}

          {summary && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000 w-full max-w-2xl mx-auto px-2">
              <div className="bg-white/5 border border-white/10 p-6 md:p-12 rounded-[2rem] md:rounded-[4rem] backdrop-blur-3xl space-y-8 text-left">
                <div className="flex items-center gap-4 text-blue-400">
                  <Brain size={24} />
                  <h3 className="text-sm uppercase tracking-[0.4em] font-black">Síntese de Consciência</h3>
                </div>
                <div className="space-y-6">
                  {Object.entries(summary).map(([key, value]: [string, any]) => (
                    <div key={key} className="space-y-2">
                      <span className="text-[10px] text-white/30 uppercase tracking-widest font-bold">{key}</span>
                      <p className="text-white/80 font-light leading-relaxed">
                        {typeof value === 'string' ? value : Array.isArray(value) ? value.join(', ') : JSON.stringify(value)}
                      </p>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => { setSummary(null); setHistory([]); }}
                  className="w-full py-5 md:py-6 bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl text-[10px] uppercase tracking-[0.2em] md:tracking-[0.4em] font-black text-white/40 hover:text-white transition-all"
                >
                  Reiniciar Sincronia
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="p-6 md:p-16 pb-32 max-w-6xl mx-auto w-full relative z-10">
        <div className="flex flex-col gap-10 md:gap-16 items-center">
          <div className="flex justify-center gap-6 md:gap-16 items-center">
             <button onClick={toggleRecording} className={`p-8 md:p-20 rounded-full transition-all transform hover:scale-110 active:scale-90 ${isRecording ? 'bg-rose-600 text-white animate-pulse shadow-[0_0_100px_rgba(225,29,72,0.6)] border-4 border-white/30' : 'bg-white/[0.03] border-2 border-white/10 text-white/20 hover:text-white hover:border-white/40'}`}>
                {isRecording ? <MicOff className="w-12 h-12 md:w-20 md:h-20" /> : <Mic className="w-12 h-12 md:w-20 md:h-20" />}
             </button>
             {(transcript || interimTranscript) && (
               <button onClick={handleSend} disabled={loading} className="p-8 md:p-20 bg-white text-black rounded-full hover:scale-110 active:scale-90 transition-all shadow-[0_30px_100px_rgba(255,255,255,0.25)]">
                 <Send className="w-12 h-12 md:w-20 md:h-20" />
               </button>
             )}
          </div>
          {(transcript || interimTranscript) && (
            <div className="text-center max-w-3xl px-6 md:px-12">
               <p className="text-lg md:text-3xl font-light text-white/30 italic leading-snug tracking-wide">"{transcript} {interimTranscript}"</p>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-5 text-[9px] md:text-[11px] text-white/10 uppercase tracking-[0.5em] md:tracking-[1em] font-black border-t border-white/5 pt-12 w-full justify-center text-center">
             <Activity size={16} className="animate-pulse shrink-0" /> ANA PROTECTION SYSTEM • V.I.S.A. ACTIVE
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DeepListening;
