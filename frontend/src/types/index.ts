export type NavPage =
  | 'home'
  | 'agents'
  | 'assistant'
  | 'memory'
  | 'resources'
  | 'security'
  | 'settings'
  | 'files'
  | 'generative'
  | 'apps'
  | 'monitoring'
  | 'models'
  | 'automation'
  | 'comms'
  | 'admin';

export type NavGroup = 'Workspace' | 'Intelligence' | 'System';

export type AgentId =
  | 'system-optimizer'
  | 'file-guardian'
  | 'generative-ai'
  | 'ai-assistant'
  | 'device-health';

export type AgentStatus = 'Active' | 'Idle' | 'Working' | 'Error';

export type ThemeMode = 'light' | 'dark' | 'system';

export type PowerMode = 'balanced' | 'performance' | 'power-saver';

export type AIMode = 'local-cloud' | 'local-only' | 'cloud-only';

export type PlatformOS = 'windows' | 'macos' | 'linux';

export type GlassVariant =
  | 'primary'
  | 'secondary'
  | 'floating'
  | 'button'
  | 'modal'
  | 'nav';

export interface AgentInfo {
  id: AgentId;
  name: string;
  tagline: string;
  description: string;
  status: AgentStatus;
  color: string;
  gradient: string;
  icon: 'gauge' | 'folder-shield' | 'sparkles' | 'message-circle' | 'heart-pulse';
  tasksCompleted: number;
  lastRun: string;
  cpuImpact: string;
  capabilities: string[];
}

export interface ActivityEntry {
  id: string;
  agentId: AgentId;
  agentName: string;
  summary: string;
  timestamp: string;
  dotColor: string;
  status: 'completed' | 'info' | 'warning';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  contextPage?: NavPage;
}

export interface TelemetryPoint {
  time: string;
  cpu: number;
  ram: number;
  gpu: number;
}

export interface ConfirmDialogConfig {
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void;
}
