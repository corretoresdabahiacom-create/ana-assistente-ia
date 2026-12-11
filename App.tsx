
import React, { useState, useEffect, useRef } from 'react';
import { Brain, List, Settings as SettingsIcon, Bell, Eye, EyeOff, Target, BarChart3, Heart, Network, Cpu, ShieldCheck, Apple, ArrowRight, Shield, Zap, Check, Lock, Mail, Key, Info, Scale, X, Users, Terminal, CloudSun, MapPin, Navigation, Volume2, User as UserIcon, ShieldAlert, ChevronLeft, Crown, FileText, ArrowLeft, Sun, Moon, Languages, Wrench, Globe } from 'lucide-react';
import AnaLogo from './components/AnaLogo';
import StatusCard from './components/StatusCard';
import DeepListening from './components/DeepListening';
import InsightsFeed from './components/InsightsFeed';
import Overview from './components/Overview';
import Settings from './components/Settings';
import ChatMode from './components/ChatMode';
import B2BDashboard from './components/B2BDashboard';
import CreatorHub from './components/CreatorHub';
import AdminDashboard from './components/AdminDashboard';
import UserPage from './components/UserPage';
import TranslationMode from './components/TranslationMode';
import TechAssistant from './components/TechAssistant';
import LandingPage from './components/LandingPage';
import FastLingo from './components/FastLingo';
import TermsModal from './components/TermsModal'; // Import TermsModal
import ManualButton from './components/ManualButton';
import { AnaMode, UserState, AnaPersonality, InsightEvent, UserLocation, DailyContext } from './types';
import { getAnaContextBrief, generateAnaVoice, analyzeDeepListening } from './services/geminiService';
import { db, auth, OperationType, handleFirestoreError } from './src/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, collection, deleteDoc, onSnapshot } from 'firebase/firestore';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';

const App: React.FC = () => {
  const [mode, setMode] = useState<AnaMode>('onboarding');
  const [onboardingSubMode, setOnboardingSubMode] = useState<'welcome' | 'login'>('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isBooting, setIsBooting] = useState(false);
  const [shakeTerms, setShakeTerms] = useState(false); // State for shake animation
  const [isDarkMode, setIsDarkMode] = useState(true); // Theme state
  const [isSilentMode, setIsSilentMode] = useState(false); // Silent mode state
  
  const [personality, setPersonality] = useState<AnaPersonality>(AnaPersonality.NEURAL);
  const [userState, setUserState] = useState<UserState>({
    emotion: 'Estável',
    energy: 72,
    focus: 94,
    stability: 'stable',
    guardianActive: true
  });
  const [dailyBrief, setDailyBrief] = useState<DailyContext | null>(null);
  const [reminders, setReminders] = useState<any[]>([]);

  const [insights, setInsights] = useState<InsightEvent[]>([
    { 
      id: '1', 
      timestamp: 'Agora', 
      type: 'neural-sync', 
      message: 'Malha de Proteção ANA ativa. Ambiente seguro detectado. Sugiro manter o foco atual.', 
      confidence: 0.99,
      actionLabel: 'Manter Frequência',
      actionType: 'regulate-focus'
    },
    { 
      id: '2', 
      timestamp: 'Há 15 min', 
      type: 'incongruence', 
      message: 'Leve oscilação de energia detectada. Uma micro-pausa pode restaurar seu estado.', 
      confidence: 0.88,
      actionLabel: 'Recalibrar Energia',
      actionType: 'regulate-energy'
    },
  ]);
  const [isElite, setIsElite] = useState(false);
  const [isPrivacyMasked, setIsPrivacyMasked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const startupSoundRef = useRef<HTMLAudioElement | null>(null);
  const loginSuccessSoundRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Sci-fi hum/startup - Lower frequency for guardian feel
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
    audio.volume = 0.4;
    audio.preload = 'auto';
    startupSoundRef.current = audio;

    // Sweet success chime - login refined
    const successAudio = new Audio('https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3');
    successAudio.volume = 0.35;
    successAudio.preload = 'auto';
    loginSuccessSoundRef.current = successAudio;

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        const loc = { latitude: position.coords.latitude, longitude: position.coords.longitude };
        setUserState(prev => ({ ...prev, location: loc }));
        getAnaContextBrief(loc).then(setDailyBrief);
      });
    }

    // Natural fluctuation simulation
    const interval = setInterval(() => {
      setUserState(prev => {
        if (Math.random() > 0.7) {
          return {
            ...prev,
            energy: Math.max(10, Math.min(100, prev.energy + (Math.random() > 0.5 ? -1 : 0))),
            focus: Math.max(10, Math.min(100, prev.focus + (Math.random() > 0.5 ? -1 : 1)))
          };
        }
        return prev;
      });
    }, 15000);

    if (mode === 'dashboard' && !isListening) {
      startContinuousListening();
    }

    return () => {
      clearInterval(interval);
      if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, [mode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        try {
          const userDoc = await getDoc(userRef);
          if (!userDoc.exists()) {
            const initialProfile = {
              userId: user.uid,
              email: user.email || 'usuario@ana.com',
              name: user.displayName || (user.email === 'admin@ana.com' ? 'Administrador' : 'Usuário ANA'),
              emotion: 'Estável',
              energy: 72,
              focus: 94,
              stability: 'stable',
              guardianActive: true,
              isElite: false,
              isAdmin: user.email === 'admin@ana.com',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            await setDoc(userRef, initialProfile);
            setUserState({
              name: initialProfile.name,
              emotion: initialProfile.emotion,
              energy: initialProfile.energy,
              focus: initialProfile.focus,
              stability: initialProfile.stability as any,
              guardianActive: initialProfile.guardianActive
            });
            setIsElite(initialProfile.isElite);
            setIsAdmin(initialProfile.isAdmin);
          } else {
            const data = userDoc.data();
            setUserState({
              name: data.name,
              emotion: data.emotion || 'Estável',
              energy: data.energy ?? 72,
              focus: data.focus ?? 94,
              stability: (data.stability as any) || 'stable',
              guardianActive: data.guardianActive ?? true
            });
            setIsElite(data.isElite ?? false);
            setIsAdmin(data.isAdmin ?? false);
          }
        } catch (err) {
          console.error("Error loading user profile:", err);
        }

        const insightsRef = collection(db, 'users', user.uid, 'insights');
        const unsubInsights = onSnapshot(insightsRef, (snapshot) => {
          const loadedInsights: InsightEvent[] = [];
          snapshot.forEach((d) => {
            loadedInsights.push(d.data() as InsightEvent);
          });
          if (loadedInsights.length > 0) {
            setInsights(loadedInsights);
          } else {
            const defaultInsights: InsightEvent[] = [
              { 
                id: '1', 
                timestamp: 'Agora', 
                type: 'neural-sync', 
                message: 'Malha de Proteção ANA ativa. Ambiente seguro detectado. Sugiro manter o foco atual.', 
                confidence: 0.99,
                actionLabel: 'Manter Frequência',
                actionType: 'regulate-focus'
              },
              { 
                id: '2', 
                timestamp: 'Há 15 min', 
                type: 'incongruence', 
                message: 'Leve oscilação de energia detectada. Uma micro-pausa pode restaurar seu estado.', 
                confidence: 0.88,
                actionLabel: 'Recalibrar Energia',
                actionType: 'regulate-energy'
              }
            ];
            defaultInsights.forEach(async (ins) => {
              try {
                await setDoc(doc(db, 'users', user.uid, 'insights', ins.id), {
                  ...ins,
                  userId: user.uid,
                  createdAt: new Date().toISOString()
                });
              } catch (e) {
                console.error("Error seeding insight", e);
              }
            });
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, `/users/${user.uid}/insights`);
        });

        return () => unsubInsights();
      }
    });

    return () => unsubscribe();
  }, []);

  const startContinuousListening = async () => {
    if (isListening) return;
    setIsListening(true);

    // Wake word detection using Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'pt-BR';

      recognition.onresult = async (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('')
          .toLowerCase();

        if (transcript.includes('é aí ana') || transcript.includes('e aí ana')) {
          recognition.stop();
          const query = transcript.split(/é aí ana|e aí ana/i).pop()?.trim();
          if (query) {
            handleVoiceQuery(query);
          } else {
            speakResponse("Sim, estou ouvindo. O que você precisa?");
          }
        }
      };

      recognition.onend = () => {
        if (mode === 'dashboard') recognition.start();
      };

      recognitionRef.current = recognition;
      recognition.start();
    }

    // Continuous environment monitoring
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          // Send to Gemini for environment analysis
          // This is a simplified version, in a real app we'd send chunks periodically
        }
      };
      mediaRecorder.start(5000); // Check every 5 seconds
      mediaRecorderRef.current = mediaRecorder;
    } catch (err) {
      console.error("Microphone access denied:", err);
    }
  };

  const handleVoiceQuery = async (query: string) => {
    if (query.includes('outra língua') || query.includes('conversar em outra língua')) {
      setMode('translation');
      return;
    }
    if (query.includes('problema técnico') || query.includes('consertar') || query.includes('ajuda técnica')) {
      setMode('tech-assistant');
      return;
    }
    setMode('chat');
    // The ChatMode component will handle the query
  };

  const speakResponse = async (text: string) => {
    if (isSilentMode) {
      const newInsight: InsightEvent = {
        id: Date.now().toString(),
        timestamp: 'Agora',
        type: 'context',
        message: text,
        confidence: 1.0
      };
      setInsights(prev => [newInsight, ...prev]);
      return;
    }

    try {
      const base64Audio = await generateAnaVoice(text);
      if (base64Audio && audioContextRef.current) {
        const audioBytes = decodeBase64(base64Audio);
        const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start();
      }
    } catch (err) {
      console.error("Voice output failed:", err);
    }
  };

  const decodeBase64 = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number = 24000) => {
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, sampleRate);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  };

  const playWelcomeSpeech = async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const welcomeText = isAdmin 
        ? "Protocolo Administrador Ativado. Sensores ambientais em prontidão máxima." 
        : isElite 
          ? "Sua Inteligência Elite está ativa. Nenhuma interferência externa permitida. Como posso proteger seu silêncio hoje?"
          : "Protocolo de Segurança ativo. Estou vigiando o ambiente por você. O que vamos perceber hoje?";
        
      const base64Audio = await generateAnaVoice(welcomeText);
      
      if (base64Audio && audioContextRef.current) {
        const audioBytes = decodeBase64(base64Audio);
        const audioBuffer = await decodeAudioData(audioBytes, audioContextRef.current);
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        source.start();
      }
    } catch (err) {
      console.error("Voz proativa falhou:", err);
    }
  };

  const initAudio = async () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      // Only play sound if it's a direct consequence of user interaction
      if (startupSoundRef.current) {
        startupSoundRef.current.currentTime = 0;
        const playPromise = startupSoundRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(e => {
            if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') {
              console.error("Audio playback error:", e);
            }
          });
        }
      }
    } catch (err) {
      console.warn("Audio initialization failed:", err);
    }
  };

  const playSuccessSound = () => {
    if (loginSuccessSoundRef.current) {
      loginSuccessSoundRef.current.currentTime = 0;
      const playPromise = loginSuccessSoundRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => {
          if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') {
            console.error("Success sound error:", e);
          }
        });
      }
    }
  };

  // Renamed to clarify this is the final success sequence, NOT the button handler
  const executeLoginSequence = (role: 'admin' | 'user') => {
    setIsAdmin(role === 'admin');
    setIsBooting(true);
    setLoginError('');
    
    // Automatically trigger permissions on login
    navigator.mediaDevices.getUserMedia({ audio: true, video: true }).catch(() => {});

    setTimeout(() => {
      playSuccessSound();
      setMode('dashboard');
      setIsBooting(false);
      setTimeout(() => playWelcomeSpeech(), 1200);
    }, 1800);
  };

  // New handler for the Welcome screen buttons: Redirects to Login Form instead of logging in
  const handleRoleSelection = (role: 'admin' | 'user') => {
    if (role === 'admin') {
      setEmail('admin@ana.com');
      setPassword('admin2130');
    } else {
      setEmail('usuario@ana.com');
      setPassword('usuario2130');
    }
    // Force user to go through the form to accept terms
    setOnboardingSubMode('login');
    setAgreedToTerms(false); // Ensure terms are unchecked initially
    setLoginError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) {
      setLoginError('É obrigatório ler e aceitar o Protocolo de Proteção e Uso.');
      setShakeTerms(true);
      setTimeout(() => setShakeTerms(false), 500);
      return;
    }
    
    initAudio(); // User interacted, safe to play audio
    setIsBooting(true);

    try {
      let userCredential;
      try {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } catch (signInErr: any) {
        // Self-healing: if login fails or account doesn't exist, register them automatically!
        if (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential' || signInErr.code === 'auth/invalid-email') {
          try {
            userCredential = await createUserWithEmailAndPassword(auth, email, password);
          } catch (signUpErr: any) {
            console.error("Firebase auto signup failed: ", signUpErr);
            throw new Error(signUpErr.message || 'Erro ao registrar credenciais neurais.');
          }
        } else {
          throw signInErr;
        }
      }

      if (userCredential && userCredential.user) {
        const role = email.includes('admin') ? 'admin' : 'user';
        executeLoginSequence(role);
      }
    } catch (err: any) {
      setIsBooting(false);
      setLoginError(err.message || 'Credenciais neurais inválidas.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("SignOut failed:", err);
    }
    setMode('onboarding');
    setOnboardingSubMode('welcome');
    setIsAdmin(false);
    setEmail('');
    setPassword('');
    setIsElite(false);
    setAgreedToTerms(false); // Reset terms agreement
  };
  
  const handleChangeAccount = () => {
       handleLogout();
       setOnboardingSubMode('welcome');
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  // --- Logic for State Regulation and Updates ---

  const handleRegulateState = async (type: 'all' | 'energy' | 'focus') => {
    // Simulates a "Breathing" or "Focusing" exercise result
    setUserState(prev => {
      let newState = { ...prev };
      if (type === 'all' || type === 'energy') {
        newState.energy = Math.min(100, prev.energy + 15);
        newState.stability = 'stable';
      }
      if (type === 'all' || type === 'focus') {
        newState.focus = Math.min(100, prev.focus + 12);
      }
      if (type === 'all') {
        newState.emotion = 'Sereno';
      }

      // Sync state to Firestore
      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        updateDoc(userRef, {
          emotion: newState.emotion,
          energy: newState.energy,
          focus: newState.focus,
          stability: newState.stability,
          updatedAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${auth.currentUser?.uid}`));
      }

      return newState;
    });
  };

  const handleInsightAction = async (id: string, actionType: string) => {
    // Execute the action
    if (actionType === 'regulate-energy') await handleRegulateState('energy');
    else if (actionType === 'regulate-focus') await handleRegulateState('focus');
    else if (actionType === 'calm-down') await handleRegulateState('all');
    
    // Remove the insight from the feed after action is taken
    setInsights(prev => prev.filter(i => i.id !== id));

    if (auth.currentUser) {
      try {
        await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'insights', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${auth.currentUser.uid}/insights/${id}`);
      }
    }
  };

  const handleDismissInsight = async (id: string) => {
    setInsights(prev => prev.filter(i => i.id !== id));
    if (auth.currentUser) {
      try {
        await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'insights', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${auth.currentUser.uid}/insights/${id}`);
      }
    }
  };

  const handleAnalysisUpdate = async (data: { perceivedEmotion?: string, intensity?: number }) => {
    if (!data) return;
    
    let newInsight: InsightEvent | null = null;
    // Generate new Insight based on analysis
    if (data.intensity && data.intensity > 0.75) {
      newInsight = {
        id: Date.now().toString(),
        timestamp: 'Agora',
        type: 'incongruence',
        message: `Detectei um pico de intensidade (${(data.intensity * 100).toFixed(0)}%) na sua voz. Parece haver tensão não verbalizada.`,
        confidence: 0.95,
        actionLabel: 'Iniciar Protocolo de Calma',
        actionType: 'calm-down'
      };
    } else if (data.perceivedEmotion && ['Calma', 'Serenidade', 'Foco'].some(e => data.perceivedEmotion?.includes(e))) {
       newInsight = {
        id: Date.now().toString(),
        timestamp: 'Agora',
        type: 'neural-sync',
        message: `Sincronia estável identificada. Estado de ${data.perceivedEmotion} está otimizado.`,
        confidence: 0.92,
        actionLabel: 'Reforçar Estado',
        actionType: 'regulate-focus'
      };
    }

    if (newInsight) {
      setInsights(prev => [newInsight!, ...prev]);
      if (auth.currentUser) {
        try {
          await setDoc(doc(db, 'users', auth.currentUser.uid, 'insights', newInsight.id), {
            ...newInsight,
            userId: auth.currentUser.uid,
            createdAt: new Date().toISOString()
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${auth.currentUser.uid}/insights/${newInsight.id}`);
        }
      }
    }

    setUserState(prev => {
      let newEnergy = prev.energy;
      let newFocus = prev.focus;
      let newStability = prev.stability;

      // Logic: High intensity interactions might drain energy but increase focus (adrenaline)
      // Low intensity interactions might restore energy
      if (data.intensity) {
        if (data.intensity > 0.7) {
          newEnergy = Math.max(0, newEnergy - 5);
          newFocus = Math.min(100, newFocus + 5);
          newStability = 'tense';
        } else {
          newEnergy = Math.min(100, newEnergy + 2);
          newStability = 'stable';
        }
      }

      const updatedState = {
        ...prev,
        emotion: data.perceivedEmotion || prev.emotion,
        energy: newEnergy,
        focus: newFocus,
        stability: newStability
      };

      if (auth.currentUser) {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        updateDoc(userRef, {
          emotion: updatedState.emotion,
          energy: updatedState.energy,
          focus: updatedState.focus,
          stability: updatedState.stability,
          updatedAt: new Date().toISOString()
        }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${auth.currentUser?.uid}`));
      }

      return updatedState;
    });
  };

  // ---------------------------------------------

  useEffect(() => {
    if (mode === 'dashboard' && userState.name) {
      const greeting = `Olá ${userState.name}, estou aqui e à disposição para ajudar. O que vamos fazer hoje?`;
      console.log("ANA:", greeting);
    }
  }, [mode, userState.name]);

  const renderContent = () => {
    switch (mode) {
      case 'dashboard':
        return (
          <div className="space-y-12 animate-in fade-in zoom-in-95 duration-1000">
             <ManualButton 
               title="Painel de Controle ANA" 
               description="Sua central de inteligência onisciente. ANA utiliza Gemini, ChatGPT e Google Search para responder qualquer dúvida em tempo real."
               features={[
                 "Vigília Ativa: Monitoramento contínuo do ambiente",
                 "Conhecimento Global: Acesso a tempo, notícias e internet",
                 "Tradução Instantânea: Conversação bilíngue em tempo real",
                 "Suporte Técnico: Diagnóstico e reparo de aparelhos",
                 "Wake Word: Diga 'E aí, Ana' para interagir",
                 "Proteção Elite: Escudo neural avançado"
               ]}
             />
             <div className="flex flex-col items-center text-center space-y-8">
              <div className="relative group cursor-pointer" onClick={() => setMode('chat')}>
                <div className={`absolute inset-0 blur-[150px] rounded-full transition-all duration-1000 ${isListening ? 'bg-emerald-500/40 scale-110' : isElite ? 'bg-blue-600/30' : 'bg-blue-500/10'} animate-pulse`} />
                <AnaLogo size="md" active={isListening || !isPrivacyMasked} />
                {isListening && (
                  <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-1.5 bg-emerald-500/20 border border-emerald-500/40 rounded-full">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">ANA está ouvindo</span>
                  </div>
                )}
                {isElite && <div className="absolute -top-4 -right-4 bg-blue-500 text-black p-2 rounded-full shadow-xl"><Crown size={20} /></div>}
              </div>
              
              <div className={`space-y-6 transition-all duration-700 ${isPrivacyMasked ? 'blur-md opacity-20' : 'opacity-100'}`}>
                {dailyBrief && (
                  <div className={`max-w-xl mx-auto border p-6 md:p-8 rounded-[2.5rem] md:rounded-[3rem] backdrop-blur-3xl animate-in slide-in-from-top-4 duration-700 shadow-3xl ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-black/5 border-black/10'}`}>
                    <div className="flex items-center justify-center gap-4 md:gap-8 mb-6">
                      <div className="flex items-center gap-2 md:gap-3 text-blue-400">
                        <CloudSun size={18} />
                        <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest">{dailyBrief.temperature} • {dailyBrief.weather}</span>
                      </div>
                      <div className={`w-[1px] h-6 ${isDarkMode ? 'bg-white/10' : 'bg-black/10'}`} />
                      <div className="flex items-center gap-2 md:gap-3 text-amber-400">
                        <Navigation size={18} />
                        <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest">Sensores</span>
                      </div>
                    </div>
                    <p className={`text-base md:text-lg font-light leading-relaxed italic font-outfit text-justify ${isDarkMode ? 'text-white/80' : 'text-slate-700'}`}>
                      "{dailyBrief.traffic_alert || "Caminhos livres."} {dailyBrief.routine_suggestion}"
                    </p>
                  </div>
                )}

                {/* Info Grid - Kept static/informational, interactive cards below */}
                <div className={`grid grid-cols-3 gap-4 md:gap-12 text-left border-y py-8 md:py-12 px-4 md:px-12 ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}>
                  <div className="space-y-1 md:space-y-2">
                    <div className={`text-[8px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.4em] font-bold flex items-center gap-1 md:gap-2 ${isDarkMode ? 'text-white/30' : 'text-black/30'}`}>
                      <Heart size={10} className="text-blue-400" /> Bio
                    </div>
                    <div className={`text-sm md:text-base font-light ${isDarkMode ? 'text-white/90' : 'text-slate-800'}`}>{userState.emotion.toLowerCase()}</div>
                  </div>
                  <div className="space-y-1 md:space-y-2">
                    <div className={`text-[8px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.4em] font-bold flex items-center gap-1 md:gap-2 ${isDarkMode ? 'text-white/30' : 'text-black/30'}`}>
                      <Zap size={10} className="text-amber-400" /> Energia
                    </div>
                    <div className={`text-sm md:text-base font-light ${isDarkMode ? 'text-white/90' : 'text-slate-800'}`}>{userState.energy}%</div>
                  </div>
                  <div className="space-y-1 md:space-y-2">
                    <div className={`text-[8px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.4em] font-bold flex items-center gap-1 md:gap-2 ${isDarkMode ? 'text-white/30' : 'text-black/30'}`}>
                      <Target size={10} className="text-purple-400" /> Foco
                    </div>
                    <div className={`text-sm md:text-base font-light ${isDarkMode ? 'text-white/90' : 'text-slate-800'}`}>{userState.focus}%</div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap justify-center gap-6">
                <button onClick={() => setMode('deep-listening')} className={`flex items-center gap-4 px-10 py-5 border rounded-2xl transition-all active:scale-95 group ${isDarkMode ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-black/5 border-black/5 hover:bg-black/10'}`}>
                  <Shield size={24} className="text-blue-400 group-hover:scale-110 transition-transform" />
                  <span className={`text-xs font-bold tracking-[0.3em] uppercase ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Vigília Ativa</span>
                </button>
                <button onClick={() => setMode('translation')} className={`flex items-center gap-4 px-10 py-5 border rounded-2xl transition-all active:scale-95 group ${isDarkMode ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-black/5 border-black/5 hover:bg-black/10'}`}>
                  <Languages size={24} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span className={`text-xs font-bold tracking-[0.3em] uppercase ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Tradução</span>
                </button>
                <button onClick={() => setMode('tech-assistant')} className={`flex items-center gap-4 px-10 py-5 border rounded-2xl transition-all active:scale-95 group ${isDarkMode ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-black/5 border-black/5 hover:bg-black/10'}`}>
                  <Wrench size={24} className="text-amber-400 group-hover:scale-110 transition-transform" />
                  <span className={`text-xs font-bold tracking-[0.3em] uppercase ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Suporte Técnico</span>
                </button>
                <button onClick={() => setMode('fast-lingo')} className={`flex items-center gap-4 px-10 py-5 border rounded-2xl transition-all active:scale-95 group ${isDarkMode ? 'bg-white/5 border-white/10 hover:bg-white/10' : 'bg-black/5 border-black/5 hover:bg-black/10'}`}>
                  <Globe size={24} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span className={`text-xs font-bold tracking-[0.3em] uppercase ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Fast Lingo</span>
                </button>
              </div>
            </div>

            <div className={`transition-all duration-1000 ${isPrivacyMasked ? 'blur-xl opacity-10 pointer-events-none' : 'opacity-100'}`}>
              <StatusCard state={userState} onRegulate={handleRegulateState} />
            </div>
          </div>
        );
      case 'insights': 
        return (
          <>
            <ManualButton 
              title="Feed de Percepções" 
              description="ANA processa o ambiente e sua voz para identificar padrões e incongruências."
              features={[
                "Detecção de Mentira: Alertas sobre falas de terceiros",
                "Sincronia Neural: Confirmação de estados estáveis",
                "Alertas de Segurança: Notificações sobre o ambiente",
                "Ações Rápidas: Regule seu estado com um toque"
              ]}
            />
            <InsightsFeed events={insights} onAction={handleInsightAction} onDismiss={handleDismissInsight} />
          </>
        );
      case 'overview': 
        return (
          <>
            <ManualButton 
              title="Visão Geral Biométrica" 
              description="Análise profunda dos seus dados de energia, foco e estabilidade emocional ao longo do tempo."
              features={[
                "Gráficos de Tendência: Visualize sua evolução",
                "Métricas de Foco: Entenda seus picos de produtividade",
                "Histórico de Bio-Estado: Registro de variações emocionais"
              ]}
            />
            <Overview state={userState} />
          </>
        );
      case 'settings': 
        return (
          <>
            <ManualButton 
              title="Configurações de Núcleo" 
              description="Personalize a personalidade da ANA e gerencie seu nível de proteção e privacidade."
              features={[
                "Personalidade: Escolha entre Protetora, Analítica, etc.",
                "Modo Elite: Ative o escudo neural máximo",
                "Privacidade: Mascare seus dados sensíveis",
                "Modo Silencioso: ANA responderá apenas por texto"
              ]}
            />
            <Settings currentPersonality={personality} onPersonalityChange={setPersonality} isElite={isElite} setIsElite={setIsElite} />
          </>
        );
      case 'chat': return <ChatMode personality={personality} isElite={isElite} location={userState.location} onModeChange={setMode} onClose={() => { setMode('dashboard'); startContinuousListening(); }} />;
      case 'deep-listening': return <DeepListening onBack={() => { setMode('dashboard'); startContinuousListening(); }} onAnalysisUpdate={handleAnalysisUpdate} />;
      case 'translation': return <TranslationMode onBack={() => { setMode('dashboard'); startContinuousListening(); }} />;
      case 'tech-assistant': return <TechAssistant onBack={() => { setMode('dashboard'); startContinuousListening(); }} />;
      case 'landing-page': return <LandingPage onBack={() => setMode('onboarding')} onSubscribe={(plan) => { console.log('Subscribed to', plan); setMode('onboarding'); }} />;
      case 'fast-lingo': return <FastLingo onBack={() => setMode('dashboard')} />;
      case 'admin-dashboard': 
        return (
          <>
            <ManualButton 
              title="Painel Administrativo" 
              description="Gestão de alto nível do ecossistema ANA. Monitore métricas globais e gerencie contas."
              features={[
                "Métricas de Sistema: Saúde da rede neural",
                "Gestão de Usuários: Controle de acessos e permissões",
                "Logs de Segurança: Auditoria de eventos críticos",
                "Configurações Globais: Ajustes de protocolo do sistema"
              ]}
            />
            <AdminDashboard onLogout={handleLogout} onChangeAccount={handleChangeAccount} />
          </>
        );
      case 'user-page': 
        return (
          <>
            <ManualButton 
              title="Perfil de Consciência" 
              description="Seu espaço pessoal de integração. Visualize seu histórico e gerencie sua identidade neural."
              features={[
                "Histórico de Estados: Linha do tempo emocional",
                "Preferências Pessoais: Ajustes finos de interação",
                "Sincronização de Dispositivos: Gerencie seus wearables",
                "Dados de Segurança: Resumo de proteções ativas"
              ]}
            />
            <UserPage state={userState} isElite={isElite} onLogout={handleLogout} />
          </>
        );
      case 'b2b-dashboard':
        return (
          <>
            <ManualButton 
              title="Enterprise Sync" 
              description="Monitoramento de bem-estar e produtividade para equipes de alto desempenho."
              features={[
                "Team Psych: Visão agregada do estado da equipe",
                "Métricas de Burnout: Alertas preventivos de exaustão",
                "Sincronia de Grupo: Otimização de fluxos de trabalho",
                "Privacidade Corporativa: Dados protegidos por RLS"
              ]}
            />
            <B2BDashboard />
          </>
        );
      case 'creator-hub':
        return (
          <>
            <ManualButton 
              title="Creator Vision" 
              description="Ferramentas avançadas para criadores e desenvolvedores do ecossistema ANA."
              features={[
                "Neural Bridge SDK: Integração com novas arquiteturas",
                "Meta-Consciência: Análise do próprio sistema",
                "Oportunidades Emergentes: Tendências detectadas pela IA",
                "System Audit: Auditoria profunda de processos"
              ]}
            />
            <CreatorHub />
          </>
        );
      case 'pricing':
        return (
          <div className="max-w-4xl mx-auto space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <ManualButton 
              title="Planos de Soberania" 
              description="Escolha o nível de integração e proteção que melhor se adapta às suas necessidades de segurança neural."
              features={[
                "Plano Padrão: Proteção essencial e monitoramento",
                "Plano Elite: Escudo neural máximo e processamento local",
                "Privacidade Total: Seus dados nunca saem do dispositivo no modo Elite",
                "Suporte Prioritário: Atendimento dedicado 24/7"
              ]}
            />
            <div className="text-center space-y-4">
              <h2 className={`text-3xl font-outfit font-light tracking-widest uppercase ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Níveis de Proteção</h2>
              <p className="text-white/30 font-light italic">Escolha o seu grau de soberania neural</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white/5 border border-white/10 p-10 rounded-[2.5rem] flex flex-col space-y-8 hover:-translate-y-2 transition-all">
                <div className="space-y-2">
                  <h3 className="text-xs uppercase tracking-[0.5em] text-blue-400 font-bold">PLANO PADRÃO</h3>
                  <div className="text-3xl font-outfit font-light">R$ 49<span className="text-sm text-white/30">/mês</span></div>
                </div>
                <button onClick={() => { setIsElite(false); setMode('dashboard'); }} className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-all">Ativar Proteção Padrão</button>
              </div>
              <div className="bg-white/5 border border-blue-500/30 p-10 rounded-[2.5rem] flex flex-col space-y-8 hover:-translate-y-2 transition-all relative">
                <div className="absolute top-0 right-0 bg-blue-500 px-6 py-1.5 text-[9px] uppercase tracking-widest font-bold text-black rotate-45 translate-x-8 translate-y-4">SOBERANIA</div>
                <div className="space-y-2">
                  <h3 className="text-xs uppercase tracking-[0.5em] text-purple-400 font-bold">PLANO ELITE</h3>
                  <div className="text-3xl font-outfit font-light">R$ 149<span className="text-sm text-white/30">/mês</span></div>
                </div>
                <button onClick={() => { setIsElite(true); setMode('dashboard'); }} className="w-full py-4 bg-white text-black rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-white/90 transition-all">Ativar Escudo Máximo</button>
              </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className={`min-h-screen pb-40 transition-all duration-1000 ${isDarkMode ? 'bg-[#050505] text-white shadow-[inset_0_0_200px_rgba(59,130,246,0.05)]' : 'bg-[#e2e8f0] text-slate-900'}`}>
      {/* Terms Modal Overlay */}
      {showTermsModal && <TermsModal onClose={() => {
        setShowTermsModal(false);
        setAgreedToTerms(true); // Auto-check upon closing modal if they clicked "I Agree"
      }} />}

      <nav className={`p-8 flex items-center justify-between sticky top-0 z-40 backdrop-blur-3xl border-b transition-colors ${isDarkMode ? 'bg-[#050505]/90 border-white/5' : 'bg-white/80 border-slate-200'}`}>
        <div className="flex items-center gap-4">
          {mode !== 'dashboard' && mode !== 'onboarding' && (
             <button 
               onClick={() => setMode('dashboard')}
               className={`p-2.5 rounded-full transition-all mr-2 ${isDarkMode ? 'hover:bg-white/10 text-white/60 hover:text-white' : 'hover:bg-black/5 text-slate-500 hover:text-slate-900'}`}
               title="Voltar ao Início"
             >
               <ArrowLeft size={20} />
             </button>
          )}
          <div className="flex items-center gap-4">
            <div className="relative w-10 h-10">
              <div className={`absolute inset-0 rounded-full blur-[2px] bg-gradient-to-br ${isElite ? 'from-blue-400 to-purple-600' : 'from-blue-500 to-indigo-600'} shadow-[0_0_20px_rgba(59,130,246,0.6)]`} />
              <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-[8px] font-bold tracking-tighter text-white">ANA</span>
              </div>
            </div>
            <span className={`font-outfit tracking-[0.5em] text-[10px] uppercase font-bold hidden md:block ${isDarkMode ? 'text-white/60' : 'text-slate-500'}`}>Assisted Intelligence {isElite && 'Elite'}</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
           {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            className={`p-2.5 rounded-full transition-all active:scale-95 ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-yellow-400' : 'bg-black/5 hover:bg-black/10 text-indigo-500'}`}
            title="Alternar Tema"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Neural Bridge Button REMOVED here */}
          {isElite && <Crown size={18} className="text-blue-400 animate-pulse" />}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-8 pt-16 relative">
        {mode === 'onboarding' ? (
          <div className={`min-h-screen flex flex-col items-center justify-center p-8 space-y-12 transition-all duration-1000 relative overflow-hidden bg-black text-white ${isBooting ? 'brightness-150' : 'brightness-100'}`}>
            <div className={`absolute inset-0 bg-blue-500/10 transition-opacity duration-1000 ${isBooting ? 'opacity-100' : 'opacity-0'}`} />
            <div className={`relative flex flex-col items-center transition-all duration-1000 ${isBooting ? 'scale-110 blur-sm opacity-50' : 'scale-100'}`}>
              <div className="absolute inset-0 bg-blue-500/20 blur-[150px] rounded-full animate-pulse" />
              <AnaLogo size="lg" />
            </div>

            {onboardingSubMode === 'welcome' ? (
              <div className="w-full max-w-sm space-y-8 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 px-4">
                
                <div className="grid grid-cols-1 gap-4">
                  {/* High Contrast Button for Admin */}
                  <button onClick={() => handleRoleSelection('admin')} className="group w-full py-5 bg-blue-900/20 border border-blue-500/50 rounded-[2rem] flex items-center justify-between px-8 hover:bg-blue-500/30 transition-all active:scale-[0.98]">
                    <div className="flex items-center gap-4">
                      <ShieldAlert className="text-blue-400" size={20} />
                      <div className="text-left">
                        <span className="block text-[8px] font-bold text-blue-300 uppercase tracking-widest">Acesso Alpha</span>
                        <span className="text-white font-outfit uppercase tracking-[0.15em] text-xs font-bold">Administrador</span>
                      </div>
                    </div>
                    <ArrowRight size={18} className="text-blue-400 group-hover:translate-x-2 transition-transform" />
                  </button>

                  {/* High Contrast Button for User */}
                  <button onClick={() => handleRoleSelection('user')} className="group w-full py-5 bg-white/10 border border-white/20 rounded-[2rem] flex items-center justify-between px-8 hover:bg-white/20 transition-all active:scale-[0.98]">
                    <div className="flex items-center gap-4">
                      <UserIcon className="text-white" size={20} />
                      <div className="text-left">
                        <span className="block text-[8px] font-bold text-white/70 uppercase tracking-widest">Sincronização Segura</span>
                        <span className="text-white font-outfit uppercase tracking-[0.15em] text-xs font-bold">Usuário</span>
                      </div>
                    </div>
                    <ArrowRight size={18} className="text-white group-hover:translate-x-2 transition-transform" />
                  </button>
                </div>

                <div className="flex flex-col items-center gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setMode('landing-page')}
                    className="text-[10px] uppercase tracking-[0.2em] font-bold text-blue-400 hover:text-white transition-all group flex items-center gap-2"
                  >
                    Não tem uma conta? <span className="underline underline-offset-4">Assine agora</span>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => alert('Um link de recuperação foi enviado para o seu e-mail de segurança.')}
                    className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40 hover:text-white transition-all"
                  >
                    Esqueci minha senha
                  </button>
                </div>

                {/* Highly Visible Terms Button */}
                <button onClick={() => setOnboardingSubMode('login')} className="w-full py-4 text-[10px] text-blue-300 border border-blue-500/30 rounded-2xl bg-blue-500/5 uppercase tracking-[0.2em] font-bold hover:bg-blue-500/20 hover:text-white transition-all active:scale-95 shadow-[0_0_20px_rgba(59,130,246,0.1)] flex items-center justify-center gap-4">
                  <div className="w-4 h-4 border-2 border-blue-400/50 rounded flex-shrink-0" />
                  Li e concordo com os Termos
                </button>
              </div>
            ) : (
              <div className="w-full max-w-md space-y-8 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700 px-4">
                <header className="text-center space-y-2 relative">
                  <button onClick={() => setOnboardingSubMode('welcome')} className="absolute -left-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"><ChevronLeft size={28} /></button>
                  <h2 className="text-xl font-outfit font-light uppercase tracking-[0.4em] text-white">Neural Gate</h2>
                </header>
                <form onSubmit={handleLogin} className="bg-white/[0.03] p-6 md:p-10 rounded-[2.5rem] border border-white/10 backdrop-blur-3xl shadow-3xl space-y-6">
                  <div className="space-y-4">
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="usuario@ana.com" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors" required />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="usuário" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors" required />
                  </div>
                  
                  {/* Enhanced High Visibility Terms Box */}
                  <div className={`flex items-start gap-4 p-5 rounded-xl border-2 transition-all duration-300 ${shakeTerms ? 'bg-rose-500/10 border-rose-500' : 'bg-white/10 border-white/20 hover:border-blue-400'}`} style={shakeTerms ? { animation: 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both', transform: 'translate3d(0, 0, 0)' } : {}}>
                    <style>{`
                      @keyframes shake {
                        10%, 90% { transform: translate3d(-1px, 0, 0); }
                        20%, 80% { transform: translate3d(2px, 0, 0); }
                        30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
                        40%, 60% { transform: translate3d(4px, 0, 0); }
                      }
                    `}</style>
                    <input 
                      type="checkbox" 
                      checked={agreedToTerms} 
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-1 w-5 h-5 rounded border-white/20 bg-white/5 text-blue-500 focus:ring-blue-500/50 cursor-pointer"
                    />
                    <div className="text-xs text-white/60 leading-relaxed select-none">
                      Li e concordo plenamente com os <button type="button" onClick={() => setShowTermsModal(true)} className="text-blue-400 hover:text-white cursor-pointer font-bold underline underline-offset-4 decoration-blue-500 transition-colors">Termos de Uso, Cláusula de Proteção e Política LGPD</button> do Protocolo ANA.
                    </div>
                  </div>

                  {loginError && <p className="text-rose-500 text-[10px] uppercase text-center font-bold animate-pulse tracking-widest bg-rose-500/10 py-2 rounded-lg border border-rose-500/20">{loginError}</p>}
                  
                  <button 
                    type="submit" 
                    className={`w-full py-5 font-bold uppercase tracking-[0.4em] text-[10px] rounded-2xl transition-all duration-500 ${agreedToTerms ? 'bg-white text-black hover:bg-white/90 active:scale-[0.98] shadow-[0_0_30px_rgba(255,255,255,0.1)] cursor-pointer' : 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5 opacity-50'}`}
                  >
                    {agreedToTerms ? 'Vincular Consciência' : 'Aceite os Termos'}
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          renderContent()
        )}
      </main>

      {mode !== 'onboarding' && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-30">
          <div className={`border backdrop-blur-3xl p-3 rounded-full flex gap-2 shadow-[0_20px_80px_rgba(0,0,0,0.8)] ${isDarkMode ? 'bg-black/90 border-white/10' : 'bg-white/90 border-black/5'}`}>
            <button onClick={() => setMode('dashboard')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'dashboard' ? (isDarkMode ? 'bg-white text-black' : 'bg-slate-900 text-white') + ' shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><Brain size={28} /></button>
            <button onClick={() => setMode('insights')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'insights' ? (isDarkMode ? 'bg-white text-black' : 'bg-slate-900 text-white') + ' shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><Cpu size={28} /></button>
            <button onClick={() => setMode('overview')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'overview' ? (isDarkMode ? 'bg-white text-black' : 'bg-slate-900 text-white') + ' shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><BarChart3 size={28} /></button>
            <div className={`w-[1px] mx-2 ${isDarkMode ? 'bg-white/10' : 'bg-black/10'}`} />
            <button onClick={() => setMode('user-page')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'user-page' ? (isDarkMode ? 'bg-white text-black' : 'bg-slate-900 text-white') + ' shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><UserIcon size={28} /></button>
            {isAdmin && (
              <>
                <button onClick={() => setMode('b2b-dashboard')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'b2b-dashboard' ? 'bg-blue-500 text-white shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><Users size={28} /></button>
                <button onClick={() => setMode('creator-hub')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'creator-hub' ? 'bg-purple-500 text-white shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><Terminal size={28} /></button>
                <button onClick={() => setMode('admin-dashboard')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'admin-dashboard' ? 'bg-blue-600 text-white shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><ShieldCheck size={28} /></button>
              </>
            )}
            <button onClick={() => setMode('settings')} className={`p-5 rounded-full transition-all active:scale-95 ${mode === 'settings' ? (isDarkMode ? 'bg-white text-black' : 'bg-slate-900 text-white') + ' shadow-lg scale-110' : (isDarkMode ? 'text-white/40 hover:text-white/60' : 'text-black/40 hover:text-black/60')}`}><SettingsIcon size={28} /></button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
