import { create } from 'zustand';
import type {
  AgentId,
  AIMode,
  ChatMessage,
  ConfirmDialogConfig,
  NavPage,
  PlatformOS,
  PowerMode,
  ThemeMode,
} from '../types';
import {
  buildSimulatedAssistantReply,
  INITIAL_NOTIFICATIONS,
} from '../services/mockData';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

interface AppState {
  activePage: NavPage;
  selectedAgentId: AgentId;
  sidebarCollapsed: boolean;
  theme: ThemeMode;
  powerMode: PowerMode;
  aiMode: AIMode;
  platform: PlatformOS;
  searchOpen: boolean;
  assistantOpen: boolean;
  assistantMessages: ChatMessage[];
  notifications: NotificationItem[];
  toast: string | null;
  confirmDialog: ConfirmDialogConfig | null;

  setActivePage: (page: NavPage) => void;
  openAgent: (agentId: AgentId) => void;
  toggleSidebar: () => void;
  setTheme: (theme: ThemeMode) => void;
  setPowerMode: (mode: PowerMode) => void;
  setAIMode: (mode: AIMode) => void;
  setPlatform: (platform: PlatformOS) => void;
  setSearchOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean) => void;
  sendAssistantMessage: (text: string) => void;
  markAllNotificationsRead: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;
  openConfirmDialog: (config: ConfirmDialogConfig) => void;
  closeConfirmDialog: () => void;
}

const initialMessages: ChatMessage[] = [
  {
    id: 'welcome-1',
    role: 'assistant',
    content:
      "Ready when you are. I can help navigate any of the 15 Agent OS modules, summarize workspace context, or preview optimization actions. (Prototype mode — native telemetry requires Tauri 2.)",
    timestamp: 'Ready',
  },
];

let toastTimer: number | undefined;

export const useAppStore = create<AppState>((set, get) => ({
  activePage: 'home',
  selectedAgentId: 'system-optimizer',
  sidebarCollapsed: false,
  theme: 'light',
  powerMode: 'balanced',
  aiMode: 'local-cloud',
  platform: 'windows',
  searchOpen: false,
  assistantOpen: false,
  assistantMessages: initialMessages,
  notifications: INITIAL_NOTIFICATIONS,
  toast: null,
  confirmDialog: null,

  setActivePage: (page) => set({ activePage: page }),
  openAgent: (agentId) => set({ selectedAgentId: agentId, activePage: 'agents' }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setTheme: (theme) => set({ theme }),
  setPowerMode: (powerMode) => set({ powerMode }),
  setAIMode: (aiMode) => set({ aiMode }),
  setPlatform: (platform) => set({ platform }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setAssistantOpen: (assistantOpen) => set({ assistantOpen }),
  sendAssistantMessage: (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const contextPage = get().activePage;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: now,
      contextPage,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      content: buildSimulatedAssistantReply(trimmed),
      timestamp: now,
      contextPage,
    };
    set((s) => ({
      assistantOpen: true,
      assistantMessages: [...s.assistantMessages, userMsg, replyMsg],
    }));
  },
  markAllNotificationsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    })),
  showToast: (message) => {
    if (toastTimer) window.clearTimeout(toastTimer);
    set({ toast: message });
    toastTimer = window.setTimeout(() => set({ toast: null }), 2800);
  },
  clearToast: () => set({ toast: null }),
  openConfirmDialog: (confirmDialog) => set({ confirmDialog }),
  closeConfirmDialog: () => set({ confirmDialog: null }),
}));
