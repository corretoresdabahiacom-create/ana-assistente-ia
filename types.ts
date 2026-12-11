
export type AnaMode = 'dashboard' | 'deep-listening' | 'insights' | 'overview' | 'onboarding' | 'settings' | 'chat' | 'neural-bridge' | 'pricing' | 'b2b-dashboard' | 'creator-hub' | 'translation' | 'tech-assistant' | 'landing-page' | 'fast-lingo';

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface UserState {
  emotion: string;
  energy: number;
  focus: number;
  stability: 'stable' | 'tense' | 'low';
  guardianActive?: boolean;
  location?: UserLocation;
  environmentalSecurity?: 'secure' | 'notified' | 'alert';
}

export interface DailyContext {
  weather: string;
  traffic_alert?: string;
  routine_suggestion?: string;
  temperature?: string;
}

export interface TeamMetrics {
  team_state: 'vibrant' | 'strained' | 'stable' | 'exhausted';
  average_energy: number;
  burnout_risk: 'low' | 'moderate' | 'high' | 'critical';
  recommendation: string;
  tension_trend: number[];
}

export interface CreatorInsight {
  ideas: string[];
  alerts: string[];
  opportunities: string[];
  strategic_summary: string;
}

export interface InsightEvent {
  id: string;
  timestamp: string;
  type: 'emotion' | 'incongruence' | 'milestone' | 'neural-sync' | 'relational' | 'team-alert' | 'context' | 'security';
  message: string;
  confidence: number;
  // New action properties
  actionLabel?: string;
  actionType?: 'regulate-energy' | 'regulate-focus' | 'calm-down' | 'dismiss' | 'acknowledge';
}

export enum AnaPersonality {
  CALM = 'calma',
  ANALYTICAL = 'analítica',
  CONVERSATIONAL = 'conversacional',
  SILENT = 'silenciosa',
  NEURAL = 'neural',
  GUARDIAN = 'protetora'
}

export type AICore = 'Ana-Primary' | 'Reasoning-O1' | 'Claude-Ethical' | 'Gemini-Search' | 'Neural-Vision';

export interface ProsodyData {
  averageVolume: number;
  volumeVariance: number;
  frequencyCentroid: number;
  speechRate: number;
  duration: number;
}
