export type CategoryId = 'organic' | 'plastic' | 'paper' | 'glass-metal' | 'hazardous';

export interface Category {
  id: CategoryId;
  name: string;
  nameNp: string;
  color: string;
  icon: string;
  instruction: string;
  instructionNp: string;
  gradient: string;
}

export interface Ward {
  id: string;
  name: string;
  organic: string;
  recyclables: string;
  dropoff: string;
  dropoffName: string;
}

export interface SampleItem {
  id: string;
  name: string;
  nameNp: string;
  emoji: string;
  category: CategoryId;
  keywords: string[];
  confidence: number;
}

export interface ClassificationResult {
  item: string;
  categoryId: CategoryId;
  confidence: number;
  source: 'image' | 'text' | 'sample';
}

export interface HistoryEntry {
  id: string;
  item: string;
  categoryId: CategoryId;
  confidence: number;
  timestamp: number;
  source: string;
}

export interface FeedbackEntry {
  item: string;
  category: string;
  rating: 'up' | 'down';
  timestamp: number;
}

export type View = 'home' | 'capture-photo' | 'capture-text' | 'processing' | 'result' | 'schedule';

export type Lang = 'en' | 'np';
