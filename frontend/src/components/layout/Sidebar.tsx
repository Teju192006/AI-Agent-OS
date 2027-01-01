import React, { useState } from 'react';
import {
  Activity,
  AppWindow,
  BarChart3,
  Bot,
  Brain,
  ChevronDown,
  Cpu,
  FolderOpen,
  Home,
  MessageSquare,
  Monitor,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  ServerCog,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Workflow,
} from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import type { NavGroup, NavPage, ThemeMode } from '../../types';

interface NavEntry {
  id: NavPage;
  label: string;
  group: NavGroup;
  icon: React.ComponentType<{ size?: number }>;
}

const NAV_ENTRIES: NavEntry[] = [
  // Workspace
  { id: 'home', label: 'Home', group: 'Workspace', icon: Home },
  { id: 'files', label: 'File Management', group: 'Workspace', icon: FolderOpen },
  { id: 'apps', label: 'Applications', group: 'Workspace', icon: AppWindow },
  { id: 'generative', label: 'Generative AI', group: 'Workspace', icon: Sparkles },

  // Intelligence
  { id: 'agents', label: 'Agent Center', group: 'Intelligence', icon: Bot },
  { id: 'assistant', label: 'AI Assistant', group: 'Intelligence', icon: MessageSquare },
  { id: 'models', label: 'Model Manager', group: 'Intelligence', icon: Cpu },
  { id: 'memory', label: 'Memory', group: 'Intelligence', icon: Brain },
  { id: 'automation', label: 'Automation', group: 'Intelligence', icon: Workflow },
  { id: 'comms', label: 'Agent Comms', group: 'Intelligence', icon: Network },

  // System
  { id: 'resources', label: 'Resource Manager', group: 'System', icon: BarChart3 },
  { id: 'monitoring', label: 'System Monitor', group: 'System', icon: Activity },
  { id: 'security', label: 'Security Center', group: 'System', icon: Shield },
  { id: 'admin', label: 'System Admin', group: 'System', icon: ServerCog },
  { id: 'settings', label: 'Settings', group: 'System', icon: Settings },
];

const GROUPS: NavGroup[] = ['Workspace', 'Intelligence', 'System'];

export const Sidebar: React.FC = () => {
  const { activePage, setActivePage, sidebarCollapsed, toggleSidebar, theme, setTheme } =
    useAppStore();
  const [themeOpen, setThemeOpen] = useState(false);

  const themeLabel = theme === 'light' ? 'Light' : theme === 'dark' ? 'Dark' : 'System';

  return (
    <aside
      className={`aos-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}
      aria-label="System navigation"
    >
      <div className="sidebar-scroll">
        {GROUPS.map((group) => (
          <div key={group} className="nav-group">
            {!sidebarCollapsed && <div className="nav-group-label">{group}</div>}
            <nav className="nav-list">
              {NAV_ENTRIES.filter((entry) => entry.group === group).map(
                ({ id, label, icon: Icon }) => {
                  const active = activePage === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`nav-item ${active ? 'active' : ''}`}
                      onClick={() => setActivePage(id)}
                      title={label}
                      aria-current={active ? 'page' : undefined}
                    >
                      <span className="nav-icon-wrap">
                        <Icon size={17} />
                      </span>
                      {!sidebarCollapsed && <span className="nav-label">{label}</span>}
                    </button>
                  );
                },
              )}
            </nav>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <button
          type="button"
          className="nav-item"
          onClick={toggleSidebar}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span className="nav-icon-wrap">
            {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </span>
          {!sidebarCollapsed && <span className="nav-label">Collapse</span>}
        </button>

        <div className="theme-select-wrap">
          <button
            type="button"
            className="theme-select-btn"
            onClick={() => setThemeOpen((v) => !v)}
            aria-label="Select appearance theme"
          >
            {theme === 'dark' ? (
              <Moon size={15} color="#A99AFF" />
            ) : theme === 'system' ? (
              <Monitor size={15} color="#246BFD" />
            ) : (
              <Sun size={15} color="#F59E0B" />
            )}
            {!sidebarCollapsed && (
              <>
                <span style={{ flex: 1, textAlign: 'left' }}>{themeLabel}</span>
                <ChevronDown size={14} />
              </>
            )}
          </button>

          {themeOpen && (
            <div className="popover-menu" style={{ bottom: 42, left: 0, minWidth: 164 }}>
              {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`popover-item ${theme === mode ? 'active' : ''}`}
                  onClick={() => {
                    setTheme(mode);
                    setThemeOpen(false);
                  }}
                >
                  <span style={{ textTransform: 'capitalize' }}>{mode}</span>
                  {theme === mode && <span>•</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
