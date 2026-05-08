// ─── Task & Workflow ──────────────────────────────────────────────────────────

export interface Task {
  id: string;
  name: string;
  icon: string;
  category: TaskCategory;
}

export type TaskCategory =
  | 'tiling'
  | 'brickwork'
  | 'plastering'
  | 'drywall'
  | 'concrete'
  | 'finishing';

export interface Workflow {
  taskId: string;
  taskName: string;
  materials: string[];
  tools: string[];
  steps: string[];
  tips: string[];
  safety: string[];
  cachedAt?: number;
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export type MessageRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  hasImage?: boolean;
  imageUri?: string;
  hasVoice?: boolean;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

// ─── Profile / Settings ───────────────────────────────────────────────────────

export type SupportedLanguage = 'en' | 'es';

export interface UserProfile {
  name: string;
  role: string;
  language: SupportedLanguage;
  offlineModeEnabled: boolean;
  apiKey?: string;
}

export interface OfflineCacheInfo {
  taskId: string;
  taskName: string;
  cachedAt: number;
  sizeKb: number;
}

// ─── Navigation ───────────────────────────────────────────────────────────────

export type RootTabParamList = {
  Tasks: undefined;
  AskAI: undefined;
  Profile: undefined;
};

export type TasksStackParamList = {
  TaskList: undefined;
  WorkflowDetail: { task: Task };
};
