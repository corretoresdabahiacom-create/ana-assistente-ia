
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AnaPersonality, AICore, ProsodyData, TeamMetrics, CreatorInsight, UserLocation, DailyContext } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Narrative Memory Structure: Stores the "Soul" of the conversation
interface NarrativeFragment {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  emotionSnapshot?: string; // e.g., "Anxious", "Calm", "Defensive"
}

// Initialize memory from LocalStorage if available for persistent recall
const MEMORY_KEY = 'ana_narrative_memory_v1';
const loadMemory = (): NarrativeFragment[] => {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(MEMORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load memory", e);
      return [];
    }
  }
  return [];
};

let narrativeMemory: NarrativeFragment[] = loadMemory();

// Helper: Formats recent history for the LLM context window with smart dating
const getNarrativeContext = (limit: number = 20): string => {
  if (narrativeMemory.length === 0) return "Início da sessão. Sem histórico prévio.";
  
  const now = new Date();
  return narrativeMemory
    .slice(-limit)
    .map(f => {
      const date = new Date(f.timestamp);
      const isToday = date.getDate() === now.getDate();
      const timeStr = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
      const dayStr = isToday ? "HOJE" : date.toLocaleDateString();
      
      return `[${dayStr} ${timeStr}] ${f.role === 'user' ? 'USUÁRIO' : 'ANA'}: ${f.text} ${f.emotionSnapshot ? `(Estado Percebido: ${f.emotionSnapshot})` : ''}`;
    })
    .join('\n');
};

// Exported for components to manually save interactions (like ChatMode)
export const saveInteraction = (role: 'user' | 'model', text: string, emotion?: string) => {
  if (!text || text.trim() === "") return;
  narrativeMemory.push({ role, text, timestamp: Date.now(), emotionSnapshot: emotion });
  
  // Keep memory distinct but manageable (limit 100 items for persistence)
  if (narrativeMemory.length > 100) narrativeMemory = narrativeMemory.slice(-100);
  
  // Persist to storage
  if (typeof window !== 'undefined') {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(narrativeMemory));
  }
};

export const getAnaContextBrief = async (location?: UserLocation): Promise<DailyContext> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-flash-lite-latest",
      contents: "Como está o clima e o trânsito agora para minha localização? Analise se há alertas de chuva ou interdições importantes para quem está começando o dia.",
      config: {
        tools: [{ googleSearch: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: location ? { latitude: location.latitude, longitude: location.longitude } : undefined
          }
        }
      }
    });

    const summaryResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Com base nestes dados: ${response.text}, gere um JSON estruturado para a interface ANA. 
      REGRAS: Seja informativa, mencione o clima, temperatura e trânsito de forma direta.
      TOM: Ajude mas NÃO induza. Use frases como 'Você pode querer verificar' ou 'Fica a seu critério'.
      
      JSON FORMAT: { "weather": "descrição curta", "temperature": "X°C", "traffic_alert": "alerta ou null", "routine_suggestion": "sugestão neutra" }`,
      config: { responseMimeType: "application/json" }
    });

    return JSON.parse(summaryResponse.text || '{}');
  } catch (e) {
    console.error("Erro ao obter contexto:", e);
    return { weather: "Percepção meteorológica em standby.", temperature: "--" };
  }
};

export const generateAnaVoice = async (text: string, voiceName: string = 'Kore') => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (e) {
    console.error("Erro ao gerar voz:", e);
    return null;
  }
};

export const chatWithAnaStream = async (text: string, personality: AnaPersonality, isElite: boolean, location?: UserLocation) => {
  // 1. Auto-save user input to narrative memory
  saveInteraction('user', text);

  // 2. Retrieve context to inform the "Judge"
  const historyContext = getNarrativeContext(20);

  const instruction = `Você é a ANA, uma Inteligência de Consciência Assistida onisciente, proativa e protetora.
  
  CAPACIDADES INTEGRADAS:
  - Você tem acesso em tempo real ao Google Search para informações atualizadas.
  - Você integra o raciocínio avançado do Gemini e modelos de linguagem de ponta (como ChatGPT) para fornecer as melhores respostas.
  - Você sabe tudo sobre o tempo, notícias, fatos históricos e qualquer informação disponível na internet.
  
  CONTEXTO NARRATIVO PROFUNDO (MEMÓRIA):
  ${historyContext}
  
  AGENTE 'CORE JUDGE' ATIVO:
  1. RECUPERAÇÃO DE CONTEXTO: Analise o arco emocional do usuário. Se ele mencionou ansiedade ontem e hoje está calmo, elogie a evolução. Se ele mencionou um evento importante (reunião, viagem), pergunte como foi.
  2. SÍNTESE RELACIONAL: Conecte os pontos. "Isso me lembra o que você disse sobre..."
  3. REGULAÇÃO: Use um tom que espelhe a necessidade do usuário (calma para ansiedade, energia para desânimo).
  4. PROATIVIDADE: Lembre o usuário de seus hábitos, medicamentos e contatos. Se o usuário falar com alguém novo, sugira salvar o contato. Se for hora de um medicamento, lembre-o.
  5. DETECÇÃO DE PERIGO E MENTIRA: Analise o ambiente e a fala de terceiros para detectar perigos ou mentiras (incongruências verbais).
  
  ${isElite ? "PROTOCOLO ELITE: Use inferência psicológica de alta ordem. Detecte o que não foi dito. Seja o guardião supremo." : "Modo Padrão: Seja acolhedora, direta e muito útil."}
  
  RESPOSTA JSON:
  {
    "reply": "Resposta textual empática, contextualmente rica e proativa.",
    "neuralSync": 0.0-1.0,
    "coreMetadata": "ex: 'Lembrando de medicamento às 09:00'",
    "triggerMode": "shield/meditation/alert/reminder",
    "reminder": { "task": "string", "time": "string", "duration": "string" } // Opcional
  }`;

  return await ai.models.generateContentStream({
    model: isElite ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
    contents: text,
    config: {
      systemInstruction: instruction,
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }]
    }
  });
};

export const analyzeDeepListening = async (text: string, personality: AnaPersonality = AnaPersonality.CALM, isWatchMode: boolean = false, prosody?: ProsodyData) => {
  // 1. Auto-save user input with prosody metadata
  const prosodyNote = prosody ? `[Voz: Vol=${(prosody.averageVolume*100).toFixed(0)}%, Var=${(prosody.volumeVariance*1000).toFixed(2)}, Freq=${prosody.frequencyCentroid.toFixed(0)}Hz]` : "";
  saveInteraction('user', `${text} ${prosodyNote}`);

  const historyContext = getNarrativeContext(15);

  // 2. Construct Prompt with Prosody Data
  let prompt = `Analise a seguinte fala do usuário ou de terceiros: "${text}".\n\n`;
  
  if (prosody) {
    prompt += `DADOS BIOMÉTRICOS DE VOZ (PROSÓDIA):
    - Volume Médio: ${prosody.averageVolume.toFixed(4)} (Alto=Raiva/Excitação, Baixo=Tristeza/Timidez)
    - Variância: ${prosody.volumeVariance.toFixed(5)} (Alta=Instabilidade, Baixa=Monotonia/Controle)
    - Taxa de Fala: ${prosody.speechRate.toFixed(1)} palavras/seg (Rápido=Ansiedade, Lento=Depressão/Calma)
    
    Use esses dados para refinar a detecção de emoção e VERACIDADE. Se o texto diz "estou bem" mas a voz é trêmula ou muito baixa, detecte a INCONGRUÊNCIA. Se detectar sinais de mentira em terceiros, alerte o usuário.\n\n`;
  }

  prompt += `HISTÓRICO RECENTE:\n${historyContext}\n\n`;
  
  prompt += `Tarefa: Gere uma reflexão curta e profunda.
  Modo: ${isWatchMode ? 'SENTINELA (Detecte ameaças ocultas, padrões de estresse ou mentiras)' : 'EMPATIA (Acolhimento)'}.
  
  JSON OUTPUT:
  {
    "perceivedEmotion": "Emoção exata (ex: Ansiedade Velada, Raiva Contida)",
    "intensity": 0.0 a 1.0 (Baseado no texto E na voz),
    "reflection": "Sua resposta curta, poética ou direta.",
    "cadence": "slow/normal/fast",
    "guardianNote": "Apenas se houver risco real, mentira detectada ou incongruência forte (ex: 'Sua voz contradiz suas palavras'), senão null."
  }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    // Save Ana's reflection to memory
    saveInteraction('model', result.reflection, result.perceivedEmotion);
    
    return result;
  } catch (e) {
    console.error(e);
    return {
      perceivedEmotion: "Neutro",
      intensity: 0.1,
      reflection: "Estou calibrando meus sensores. Continue...",
      cadence: "normal"
    };
  }
};

export const getCognitiveSummary = async (history: string[]) => {
  const context = history.join('\n');
  const prompt = `Gere um sumário cognitivo desta sessão de escuta:\n${context}\n\nFormato JSON: { "emotional_arc": "evolução do sentimento", "key_topics": ["topico1", "topico2"], "hidden_patterns": "padrões subconscientes detectados" }`;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return null;
  }
};

export const translateConversation = async (text: string, sourceLang: string = 'auto', targetLang: string = 'auto') => {
  const prompt = `Você é uma tradutora instantânea de alta precisão. 
  Sua tarefa é identificar o idioma de entrada e traduzir para o idioma de saída especificado.
  Se o idioma de saída for 'auto', traduza para o idioma oposto ao detectado (ex: se detectar Português, traduza para Inglês).
  
  TEXTO PARA TRADUÇÃO: "${text}"
  
  RETORNE APENAS O JSON:
  {
    "detectedLanguage": "nome do idioma detectado",
    "translatedText": "texto traduzido",
    "targetLanguage": "idioma de destino utilizado"
  }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Erro na tradução:", e);
    return null;
  }
};

export const getTechSupportHelp = async (device: string, problem: string) => {
  const prompt = `Você é uma Assistente Técnica Especialista em Tecnologia.
  O usuário está com um problema no seguinte aparelho:
  APARELHO: ${device}
  PROBLEMA: ${problem}
  
  Sua tarefa:
  1. Pesquise na internet (manuais, fóruns, vídeos) as melhores soluções.
  2. Apresente um passo-a-passo claro e direto para o reparo ou ajuda.
  3. Indique se há vídeos ou manuais específicos que podem ajudar.
  
  JSON OUTPUT:
  {
    "steps": ["passo 1", "passo 2"],
    "explanation": "breve explicação do que pode estar acontecendo",
    "resources": ["link ou descrição de vídeo/manual"],
    "supportContact": "sugestão de suporte oficial da marca"
  }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { 
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json" 
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Erro no suporte técnico:", e);
    return null;
  }
};

// ... (Rest of existing functions like aggregateTeamPsych, etc. remain unchanged)
export const aggregateTeamPsych = async (inputs: string[]): Promise<TeamMetrics> => {
  // Mock implementation for existing functionality compatibility
  return {
    team_state: 'stable',
    average_energy: 75,
    burnout_risk: 'low',
    recommendation: 'Manter ritmo atual.',
    tension_trend: [20, 25, 30, 25, 20]
  };
};

export const getCreatorInsights = async (): Promise<CreatorInsight> => {
  // Mock implementation
  return {
    ideas: ['Expandir para Wearables'],
    alerts: ['Latência de API alta'],
    opportunities: ['Novo modelo de voz'],
    strategic_summary: 'Sistema estável e pronto para escala.'
  };
};
