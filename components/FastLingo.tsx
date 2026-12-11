
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Globe, Star, Play, CheckCircle2, Mic, Volume2, ArrowRight, BookOpen, Trophy, Calendar, Sparkles, GraduationCap, Lock } from 'lucide-react';
import { generateAnaVoice } from '../services/geminiService';

interface FastLingoProps {
  onBack: () => void;
}

type Level = 'básico' | 'intermediário' | 'avançado';
type Reason = 'viagem' | 'cultura' | 'conhecimento' | 'negócios';
type Language = 'inglês' | 'francês' | 'alemão' | 'espanhol' | 'italiano';

interface CourseConfig {
  language: Language;
  level: Level;
  reason: Reason;
  time: string;
}

interface Lesson {
  id: number;
  title: string;
  content: string;
  audioText: string;
  question: string;
  correctAnswer: string;
  completed: boolean;
  score?: number;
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

const FastLingo: React.FC<FastLingoProps> = ({ onBack }) => {
  const [step, setStep] = useState<'register' | 'course' | 'lessons-month'>('register');
  const [config, setConfig] = useState<CourseConfig>({
    language: 'inglês',
    level: 'básico',
    reason: 'viagem',
    time: '30 min/dia'
  });
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ score: number, message: string } | null>(null);
  const [isAnaSpeaking, setIsAnaSpeaking] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const currentVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  const handleRegister = () => {
    // Generate initial lessons based on config
    const generatedLessons: Lesson[] = [
      {
        id: 1,
        title: `Introdução ao ${config.language} para ${config.reason}`,
        content: `Bem-vindo ao seu curso de ${config.language}. Hoje vamos focar em expressões essenciais para ${config.reason}.`,
        audioText: `Hello! Welcome to your first lesson. Let's start with the basics.`,
        question: `Como se diz 'Olá' em ${config.language}?`,
        correctAnswer: config.language === 'inglês' ? 'hello' : 'hola', // Simplified for demo
        completed: false
      },
      {
        id: 2,
        title: `Vocabulário de ${config.reason}`,
        content: `Nesta lição, exploraremos termos específicos que você usará em situações de ${config.reason}.`,
        audioText: `Vocabulary is the key to communication. Listen carefully.`,
        question: `Qual é a palavra mais importante para ${config.reason}?`,
        correctAnswer: 'comunicação',
        completed: false
      }
    ];
    setLessons(generatedLessons);
    setStep('course');
  };

  const playLessonAudio = async (text: string) => {
    if (!audioContextRef.current) return;
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }
    if (currentVoiceSourceRef.current) {
      try { currentVoiceSourceRef.current.stop(); } catch(e) {}
    }

    setIsAnaSpeaking(true);
    try {
      const base64 = await generateAnaVoice(text);
      if (base64) {
        const audioBytes = decodeBase64(base64);
        const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.onended = () => {
          setIsAnaSpeaking(false);
          currentVoiceSourceRef.current = null;
        };
        currentVoiceSourceRef.current = source;
        source.start();
      } else {
        setIsAnaSpeaking(false);
      }
    } catch (err) {
      console.error("Audio failed:", err);
      setIsAnaSpeaking(false);
    }
  };

  const handleSubmitAnswer = () => {
    const currentLesson = lessons[currentLessonIndex];
    // Simple score simulation
    const isCorrect = userAnswer.toLowerCase().trim() === currentLesson.correctAnswer.toLowerCase().trim();
    const score = isCorrect ? 10 : 4;
    
    setFeedback({
      score,
      message: score >= 7 ? "Excelente! Você dominou esta lição." : "Ainda não foi dessa vez. Tente novamente para atingir a nota mínima de 7."
    });

    if (score >= 7) {
      const updatedLessons = [...lessons];
      updatedLessons[currentLessonIndex].completed = true;
      updatedLessons[currentLessonIndex].score = score;
      setLessons(updatedLessons);
    }
  };

  const nextLesson = () => {
    if (currentLessonIndex < lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
      setFeedback(null);
      setUserAnswer('');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8 animate-in fade-in duration-700 overflow-x-hidden">
      {/* Header */}
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row gap-4 justify-between items-center mb-6 md:mb-12">
        <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-4">
          <button onClick={onBack} className="p-2.5 md:p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all text-white/40 hover:text-white">
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <div className="flex items-center gap-3">
            <div className="p-2.5 md:p-3 bg-emerald-500/20 rounded-2xl text-emerald-400">
              <Globe className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <h1 className="text-lg md:text-xl font-outfit font-light uppercase tracking-[0.3em]">Fast Lingo</h1>
          </div>
          <div className="w-10 sm:hidden" /> {/* Spacer */}
        </div>
        <button 
          onClick={() => setStep('lessons-month')}
          className="w-full sm:w-auto px-6 py-2.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Calendar size={14} /> Lições do Mês
        </button>
      </div>

      {step === 'register' && (
        <div className="max-w-2xl mx-auto space-y-6 md:space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-xl md:text-3xl font-outfit font-light uppercase tracking-widest">Inicie sua Jornada</h2>
            <p className="text-white/40 italic text-xs md:text-sm">Personalize seu curso com Inteligência Artificial</p>
          </div>

          <div className="bg-white/[0.02] border border-white/10 p-5 md:p-10 rounded-[1.5rem] md:rounded-[3rem] space-y-6 md:space-y-8">
            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 px-2">Língua que deseja aprender</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {['inglês', 'francês', 'alemão', 'espanhol', 'italiano'].map((lang) => (
                  <button 
                    key={lang}
                    onClick={() => setConfig({...config, language: lang as Language})}
                    className={`py-3 md:py-4 rounded-xl md:rounded-2xl text-[10px] md:text-xs font-bold uppercase tracking-widest border transition-all cursor-pointer ${config.language === lang ? 'bg-emerald-500 border-emerald-400 text-black' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 px-2">Seu nível atual</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {['básico', 'intermediário', 'avançado'].map((lvl) => (
                  <button 
                    key={lvl}
                    onClick={() => setConfig({...config, level: lvl as Level})}
                    className={`py-3 md:py-4 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-bold uppercase tracking-widest border transition-all cursor-pointer ${config.level === lvl ? 'bg-blue-500 border-blue-400 text-black' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 px-2">Motivo do aprendizado</label>
              <div className="grid grid-cols-2 gap-2.5">
                {['viagem', 'cultura', 'conhecimento', 'negócios'].map((r) => (
                  <button 
                    key={r}
                    onClick={() => setConfig({...config, reason: r as Reason})}
                    className={`py-3 md:py-4 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-bold uppercase tracking-widest border transition-all cursor-pointer ${config.reason === r ? 'bg-purple-500 border-purple-400 text-black' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-widest font-bold text-white/30 px-2">Tempo disponível</label>
              <input 
                type="text" 
                value={config.time} 
                onChange={(e) => setConfig({...config, time: e.target.value})}
                placeholder="Ex: 30 min/dia"
                className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl py-4 md:py-5 px-5 md:px-8 text-sm md:text-base text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
              />
            </div>

            <button 
              onClick={handleRegister}
              className="w-full py-4 md:py-6 bg-white text-black rounded-2xl md:rounded-[2rem] font-bold uppercase tracking-[0.2em] md:tracking-[0.3em] text-[10px] md:text-xs hover:bg-emerald-50 transition-all active:scale-95 flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.1)] cursor-pointer"
            >
              Gerar Curso Didático <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {step === 'course' && lessons.length > 0 && (
        <div className="max-w-3xl mx-auto space-y-6 md:space-y-8">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between px-6 py-4 bg-white/5 rounded-2xl md:rounded-full border border-white/10">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400"><BookOpen size={16} /></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Lição {currentLessonIndex + 1} de {lessons.length}</span>
            </div>
            <div className="flex items-center gap-2">
              {lessons.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === currentLessonIndex ? 'bg-emerald-400 w-6' : i < currentLessonIndex ? 'bg-emerald-400/40' : 'bg-white/10'}`} />
              ))}
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 p-5 md:p-12 rounded-[1.5rem] md:rounded-[3rem] space-y-8 md:space-y-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 md:p-8">
               <Sparkles className="text-emerald-500/10 md:text-emerald-500/20 w-8 h-8 md:w-12 md:h-12" />
            </div>

            <div className="space-y-4 md:space-y-6">
              <h3 className="text-lg md:text-2xl font-outfit font-light uppercase tracking-widest text-emerald-400 pr-10">{lessons[currentLessonIndex].title}</h3>
              <p className="text-sm md:text-lg text-white/60 font-light leading-relaxed text-justify">{lessons[currentLessonIndex].content}</p>
              <div>
                <a 
                  href={`https://www.youtube.com/results?search_query=learning+${config.language}+${encodeURIComponent(lessons[currentLessonIndex].title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[9px] md:text-[10px] text-blue-400 hover:text-white transition-colors uppercase font-bold tracking-widest bg-blue-500/10 px-4 py-2.5 rounded-lg border border-blue-500/20 cursor-pointer"
                >
                  <Play size={10} /> Ver Vídeo de Apoio
                </a>
              </div>
            </div>

            <div className="p-4 md:p-8 bg-white/5 rounded-2xl md:rounded-3xl border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 group">
              <div className="flex items-center gap-4 md:gap-6">
                <button 
                  onClick={() => playLessonAudio(lessons[currentLessonIndex].audioText)}
                  disabled={isAnaSpeaking}
                  className={`p-4 md:p-6 rounded-full transition-all active:scale-90 cursor-pointer shrink-0 ${isAnaSpeaking ? 'bg-emerald-500 text-black animate-pulse' : 'bg-white text-black hover:bg-emerald-50'}`}
                >
                  <Volume2 className="w-5 h-5 md:w-6 md:h-6" />
                </button>
                <div className="space-y-1">
                  <span className="text-[9px] md:text-[10px] uppercase tracking-widest font-bold text-white/30">Escuta Ativa</span>
                  <p className="text-xs md:text-sm font-medium">Ouça a pronúncia da ANA</p>
                </div>
              </div>
              {isAnaSpeaking && <div className="flex gap-1 items-end h-4 self-center"><div className="w-1 bg-emerald-400 animate-[bounce_1s_infinite_0.1s] h-3" /><div className="w-1 bg-emerald-400 animate-[bounce_1s_infinite_0.2s] h-4" /><div className="w-1 bg-emerald-400 animate-[bounce_1s_infinite_0.3s] h-2" /></div>}
            </div>

            <div className="space-y-6 pt-6 md:pt-8 border-t border-white/5">
              <div className="flex items-center gap-3 text-blue-400">
                <Mic size={18} />
                <h4 className="text-xs md:text-sm uppercase tracking-widest font-bold">Sua vez: Teste de Pronúncia</h4>
              </div>
              <p className="text-white/80 font-medium text-sm md:text-base">{lessons[currentLessonIndex].question}</p>
              <input 
                type="text" 
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Digite ou fale sua resposta..."
                className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl py-4 md:py-6 px-6 md:px-8 text-sm md:text-xl text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                onKeyPress={(e) => e.key === 'Enter' && handleSubmitAnswer()}
              />
              
              {!feedback ? (
                <button 
                  onClick={handleSubmitAnswer}
                  disabled={!userAnswer}
                  className={`w-full py-4 md:py-5 rounded-xl md:rounded-2xl font-bold uppercase tracking-widest text-[10px] md:text-xs transition-colors cursor-pointer ${userAnswer ? 'bg-blue-500 text-black hover:bg-blue-400' : 'bg-white/5 text-white/20 cursor-not-allowed'}`}
                >
                  Avaliar Pronúncia
                </button>
              ) : (
                <div className={`p-5 md:p-8 rounded-2xl md:rounded-3xl border animate-in zoom-in-95 duration-500 ${feedback.score >= 7 ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {feedback.score >= 7 ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Trophy size={16} className="text-rose-400" />}
                      <span className={`text-xs font-bold uppercase tracking-widest ${feedback.score >= 7 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        Nota: {feedback.score}/10
                      </span>
                    </div>
                    {feedback.score >= 7 && <span className="text-[10px] font-black text-emerald-400 uppercase tracking-tighter">Aprovado</span>}
                  </div>
                  <p className="text-xs md:text-sm text-white/80 leading-relaxed mb-6">{feedback.message}</p>
                  
                  {feedback.score >= 7 ? (
                    <button 
                      onClick={nextLesson}
                      className="w-full py-4 bg-emerald-500 text-black rounded-xl font-bold uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-emerald-400 transition-all cursor-pointer"
                    >
                      {currentLessonIndex < lessons.length - 1 ? 'Próxima Lição' : 'Concluir Módulo'}
                    </button>
                  ) : (
                    <button 
                      onClick={() => { setFeedback(null); setUserAnswer(''); }}
                      className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-xl font-bold uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-white/10 transition-all cursor-pointer"
                    >
                      Tentar Novamente
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 'lessons-month' && (
        <div className="max-w-4xl mx-auto space-y-6 md:space-y-12 px-2">
          <div className="text-center space-y-3">
            <h2 className="text-xl md:text-3xl font-outfit font-light uppercase tracking-widest">Lições do Mês</h2>
            <p className="text-white/40 italic text-xs md:text-sm">Seu progresso de aprendizado em Fevereiro 2026</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {[
              { date: '01 Fev', title: 'Fundamentos de Viagem', score: 9.5, status: 'completed' },
              { date: '05 Fev', title: 'Vocabulário de Aeroporto', score: 8.0, status: 'completed' },
              { date: '12 Fev', title: 'Check-in no Hotel', score: 7.2, status: 'completed' },
              { date: '20 Fev', title: 'Pedindo em Restaurantes', score: null, status: 'pending' },
              { date: '28 Fev', title: 'Emergências e Direções', score: null, status: 'locked' },
            ].map((lesson, i) => (
              <div key={i} className={`p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border transition-all ${lesson.status === 'completed' ? 'bg-white/5 border-emerald-500/20' : lesson.status === 'pending' ? 'bg-blue-500/5 border-blue-500/20' : 'bg-white/[0.01] border-white/5 opacity-40'}`}>
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <span className="text-[9px] md:text-[10px] font-bold text-white/30 uppercase tracking-widest">{lesson.date}</span>
                    <h4 className="text-base md:text-lg font-outfit font-light uppercase tracking-wider">{lesson.title}</h4>
                  </div>
                  {lesson.status === 'completed' ? (
                    <div className="p-2 bg-emerald-500/20 rounded-full text-emerald-400 shrink-0"><CheckCircle2 size={16} /></div>
                  ) : lesson.status === 'pending' ? (
                    <div className="p-2 bg-blue-500/20 rounded-full text-blue-400 animate-pulse shrink-0"><Play size={16} /></div>
                  ) : (
                    <div className="p-2 bg-white/5 rounded-full text-white/20 shrink-0"><Lock size={16} /></div>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star size={12} className={lesson.score ? 'text-amber-400' : 'text-white/10'} />
                    <span className="text-xs font-bold">{lesson.score ? `Nota: ${lesson.score}` : '---'}</span>
                  </div>
                  {lesson.status === 'pending' && (
                    <button onClick={() => setStep('course')} className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-white transition-colors cursor-pointer">Iniciar Agora</button>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-6 md:p-12 bg-gradient-to-br from-blue-500/10 to-purple-600/10 rounded-[1.5rem] md:rounded-[3rem] border border-white/5 text-center space-y-4 md:space-y-6">
            <Trophy className="mx-auto text-amber-400" size={32} />
            <div className="space-y-2">
              <h3 className="text-lg md:text-xl font-outfit font-light uppercase tracking-widest">Desempenho Geral</h3>
              <p className="text-white/40 text-xs md:text-sm">Você completou 60% das metas deste mês. Continue assim!</p>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 w-[60%]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FastLingo;
