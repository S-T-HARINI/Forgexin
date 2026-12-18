import type { CategoryId, DifficultyLevel } from './specimen';

export interface LessonModule {
  id: string;
  title: string;
  category: CategoryId;
  difficulty: DifficultyLevel;
  durationMin: number;
  summary: string;
  objectives: string[];
  linkedSpecimenSlug: string;
  keyFormula: string;
  contentSections: {
    heading: string;
    body: string;
  }[];
  takeaway: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: CategoryId;
  difficulty: DifficultyLevel;
  relatedSlug?: string;
}

export interface GlossaryEntry {
  term: string;
  symbol?: string;
  definition: string;
  category: CategoryId;
  relatedSlug?: string;
}

export interface FormulaDefinition {
  id: string;
  name: string;
  expression: string;
  description: string;
  unitResult: string;
  category: CategoryId;
  relatedSlug: string;
  inputs: {
    key: string;
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
  }[];
  compute: (values: Record<string, number>) => { value: number; interpretation: string };
}

export type GraphNodeType = 'specimen' | 'category' | 'principle' | 'component';

export interface GraphNode {
  id: string;
  label: string;
  type: GraphNodeType;
  color: string;
  x: number;
  y: number;
  slug?: string;
  category?: CategoryId;
  description: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relation: string;
}

export interface AssistantAction {
  label: string;
  href: string;
  type: 'specimen' | 'lab' | 'learn' | 'discover' | 'explore';
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actions?: AssistantAction[];
  referencedFormula?: string;
}
