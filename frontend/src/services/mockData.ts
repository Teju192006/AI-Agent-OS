import type { ActivityEntry, AgentInfo, TelemetryPoint } from '../types';

/**
 * Prototype data for Agent OS frontend.
 * Every value here is simulated until Tauri 2 native commands are connected.
 */
export const MOCK_AGENTS: AgentInfo[] = [
  {
    id: 'generative-ai',
    name: 'Generative AI',
    tagline: 'Create & Summarize',
    description: 'Draft documents, summarize active context, and manage prompt templates inside your workspace.',
    status: 'Active',
    color: '#773BFF',
    gradient: 'linear-gradient(135deg, #773BFF 0%, #5B2AD1 100%)',
    icon: 'sparkles',
    tasksCompleted: 42,
    lastRun: '8 min ago',
    cpuImpact: 'Simulated',
    capabilities: ['Document summarization', 'Drafting & rewriting', 'Prompt templates', 'Context synthesis'],
  },
  {
    id: 'system-optimizer',
    name: 'System Optimizer',
    tagline: 'Performance Tuning',
    description: 'Review startup items, background tasks, and cache cleanup recommendations before executing.',
    status: 'Active',
    color: '#246BFD',
    gradient: 'linear-gradient(135deg, #246BFD 0%, #1746C8 100%)',
    icon: 'gauge',
    tasksCompleted: 18,
    lastRun: '5 min ago',
    cpuImpact: 'Simulated',
    capabilities: ['Cache preview', 'Startup audit', 'Memory pressure hints', 'Power profile rules'],
  },
  {
    id: 'file-guardian',
    name: 'File Guardian',
    tagline: 'Index & Protect',
    description: 'Organize local directories, review duplicate candidates, and enforce protected-folder policies.',
    status: 'Active',
    color: '#16B978',
    gradient: 'linear-gradient(135deg, #16B978 0%, #0E8F5B 100%)',
    icon: 'folder-shield',
    tasksCompleted: 31,
    lastRun: '2 min ago',
    cpuImpact: 'Simulated',
    capabilities: ['Local folder index', 'Duplicate review', 'Protected paths', 'Snapshot rules'],
  },
  {
    id: 'ai-assistant',
    name: 'AI Assistant',
    tagline: 'Context Companion',
    description: 'Persistent operating-system assistant accessible from every module without losing conversation state.',
    status: 'Active',
    color: '#00A6FF',
    gradient: 'linear-gradient(135deg, #00A6FF 0%, #1278C4 100%)',
    icon: 'message-circle',
    tasksCompleted: 64,
    lastRun: 'Ready',
    cpuImpact: 'Simulated',
    capabilities: ['Cross-module context', 'Action suggestions', 'Keyboard invocation', 'Model routing'],
  },
  {
    id: 'device-health',
    name: 'Device Health',
    tagline: 'Diagnostics & Care',
    description: 'Inspect thermal headroom, battery policy, and maintenance checklists once native telemetry is wired.',
    status: 'Idle',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    icon: 'heart-pulse',
    tasksCompleted: 12,
    lastRun: '12 min ago',
    cpuImpact: 'Simulated',
    capabilities: ['Battery policy', 'Thermal alerts', 'Storage overview', 'Driver reminders'],
  },
];

export const MOCK_ACTIVITY: ActivityEntry[] = [
  {
    id: 'act-1',
    agentId: 'file-guardian',
    agentName: 'File Guardian',
    summary: 'Prototype index refreshed (1,248 mock entries)',
    timestamp: '2 min ago',
    dotColor: '#16B978',
    status: 'completed',
  },
  {
    id: 'act-2',
    agentId: 'system-optimizer',
    agentName: 'System Optimizer',
    summary: 'Simulated cache review completed (no files removed)',
    timestamp: '5 min ago',
    dotColor: '#246BFD',
    status: 'completed',
  },
  {
    id: 'act-3',
    agentId: 'generative-ai',
    agentName: 'Generative AI',
    summary: 'Workspace summary template prepared',
    timestamp: '8 min ago',
    dotColor: '#773BFF',
    status: 'completed',
  },
  {
    id: 'act-4',
    agentId: 'device-health',
    agentName: 'Device Health',
    summary: 'Awaiting native battery & thermal telemetry adapter',
    timestamp: '12 min ago',
    dotColor: '#F59E0B',
    status: 'info',
  },
];

export const MOCK_TELEMETRY: TelemetryPoint[] = [
  { time: '14:10', cpu: 20, ram: 7.4, gpu: 22 },
  { time: '14:15', cpu: 28, ram: 7.6, gpu: 26 },
  { time: '14:20', cpu: 18, ram: 7.5, gpu: 19 },
  { time: '14:25', cpu: 31, ram: 7.9, gpu: 34 },
  { time: '14:30', cpu: 25, ram: 8.1, gpu: 28 },
  { time: '14:35', cpu: 22, ram: 8.0, gpu: 32 },
  { time: '14:40', cpu: 29, ram: 8.3, gpu: 38 },
  { time: '14:45', cpu: 24, ram: 8.2, gpu: 36 },
];

export const MOCK_FILES = [
  { id: 'f-1', name: 'AI-Agent-OS', kind: 'Folder', size: '—', modified: 'Today, 3:10 PM', protected: true },
  { id: 'f-2', name: 'Architecture-Notes.md', kind: 'Document', size: '48 KB', modified: 'Today, 1:42 PM', protected: false },
  { id: 'f-3', name: 'Design-Tokens.json', kind: 'Config', size: '12 KB', modified: 'Yesterday', protected: true },
  { id: 'f-4', name: 'System-Audit-Draft.pdf', kind: 'PDF', size: '1.4 MB', modified: 'Dec 29', protected: false },
  { id: 'f-5', name: 'Release-Checklist.txt', kind: 'Document', size: '6 KB', modified: 'Dec 27', protected: false },
];

export const MOCK_APPS = [
  { id: 'calculator', name: 'Calculator', category: 'Utility', status: 'Registry Only' },
  { id: 'notepad', name: 'Notepad', category: 'Productivity', status: 'Registry Only' },
  { id: 'paint', name: 'Paint', category: 'Creative', status: 'Registry Only' },
  { id: 'browser', name: 'Browser', category: 'Network', status: 'Registry Only' },
  { id: 'terminal', name: 'Terminal', category: 'Developer', status: 'Registry Only' },
  { id: 'recycle-bin', name: 'Recycle Bin', category: 'System', status: 'Registry Only' },
];

export const MOCK_MODELS = [
  { id: 'm-1', name: 'Local Ollama Endpoint', provider: 'Localhost', mode: 'Local', status: 'Unconfigured' },
  { id: 'm-2', name: 'Heartcore API Orchestrator', provider: 'Loopback .NET', mode: 'Hybrid', status: 'Check :5180' },
  { id: 'm-3', name: 'Cloud Provider Slot', provider: 'BYOK', mode: 'Cloud', status: 'Awaiting Key' },
];

export const MOCK_AUTOMATIONS = [
  { id: 'au-1', name: 'Low-battery Power Saver prompt', trigger: 'Battery < 25%', enabled: true },
  { id: 'au-2', name: 'Protected folder change alert', trigger: 'File Watcher', enabled: true },
  { id: 'au-3', name: 'Weekly temp-cache review', trigger: 'Every Sunday', enabled: false },
];

export const MOCK_AGENT_MESSAGES = [
  { id: 'c-1', from: 'File Guardian', to: 'Security Center', msg: 'Ready to attach native filesystem watcher via Tauri 2.', time: '2 min ago' },
  { id: 'c-2', from: 'System Optimizer', to: 'Resource Manager', msg: 'Subscribed to prototype CPU/RAM telemetry stream.', time: '6 min ago' },
  { id: 'c-3', from: 'Generative AI', to: 'AI Assistant', msg: 'Shared workspace context schema verified.', time: '14 min ago' },
];

export const MOCK_MEMORY_ITEMS = [
  { id: 'mem-1', title: 'Preferred Power Mode', category: 'Preference', value: 'Balanced on AC, Power Saver on battery', updated: 'Today' },
  { id: 'mem-2', title: 'Protected Project Folder', category: 'Security Rule', value: 'C:\\Users\\sanja\\AI-Agent-OS', updated: 'Yesterday' },
  { id: 'mem-3', title: 'Default Summary Format', category: 'Generative AI', value: 'Concise bullets with action items first', updated: '2 days ago' },
  { id: 'mem-4', title: 'UI Motion Preference', category: 'Accessibility', value: 'Follow operating system reduced-motion setting', updated: 'Today' },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Design system unified',
    body: 'All 15 Agent OS modules now share the same GlassCard and token foundation.',
    time: 'Just now',
    read: false,
  },
  {
    id: 'n-2',
    title: 'Prototype telemetry notice',
    body: 'Hardware metrics and security checks are simulated until Tauri 2 commands are connected.',
    time: '5 min ago',
    read: false,
  },
];

export const QUICK_ACCESS_APPS = MOCK_APPS;

export function buildSimulatedAssistantReply(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('optimize') || lower.includes('pc') || lower.includes('clean')) {
    return 'Preview ready in System Optimizer: no files are modified in this frontend prototype. Connect Tauri 2 commands to perform real cache analysis.';
  }
  if (lower.includes('file') || lower.includes('find')) {
    return 'Open File Management in the sidebar to filter the prototype directory index and protected folder flags.';
  }
  if (lower.includes('battery') || lower.includes('power')) {
    return 'Power Mode controls frontend animation throttling (WebGL frame rate and DPR). Native OS power plans require Tauri 2 permissions.';
  }
  if (lower.includes('model') || lower.includes('ollama') || lower.includes('heartcore')) {
    return 'Open Model Manager to configure Local Ollama, the loopback Heartcore .NET API, or BYOK cloud provider slots.';
  }
  return `Noted: "${prompt}". This assistant stays mounted across all 15 Agent OS modules so your conversation persists during navigation.`;
}
