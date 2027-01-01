import React, { useEffect, useRef } from 'react';
import { TopNav } from './components/layout/TopNav';
import { Sidebar } from './components/layout/Sidebar';
import { BottomDock } from './components/layout/BottomDock';
import { FloatingAssistant } from './components/assistant/FloatingAssistant';
import { SearchModal } from './components/shared/SearchModal';
import { ConfirmDialog } from './components/shared/ConfirmDialog';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { WebGLBackdrop } from './components/webgl/WebGLBackdrop';
import { HomePage } from './pages/Home/HomePage';
import {
  AgentCenterPage,
  AgentCommsPage,
  AppManagerPage,
  AssistantPage,
  AutomationPage,
  FileManagementPage,
  GenerativePage,
  MemoryPage,
  ModelManagerPage,
  ResourceManagerPage,
  SecurityPage,
  SettingsPage,
  SystemAdminPage,
} from './pages/AllModules';
import { useAppStore } from './stores/useAppStore';
import { useReducedMotion } from './hooks/useReducedMotion';
import { animateModuleEnter } from './utils/animations';

export const App: React.FC = () => {
  const { activePage, theme, searchOpen, setSearchOpen, toast } = useAppStore();
  const reducedMotion = useReducedMotion();
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const applyTheme = () => {
      const resolved =
        theme === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : theme;
      document.documentElement.setAttribute('data-theme', resolved);
    };
    applyTheme();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [theme]);

  useEffect(() => {
    animateModuleEnter(mainRef.current, reducedMotion);
  }, [activePage, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const renderPage = () => {
    switch (activePage) {
      case 'agents':
        return <AgentCenterPage />;
      case 'assistant':
        return <AssistantPage />;
      case 'memory':
        return <MemoryPage />;
      case 'resources':
        return <ResourceManagerPage />;
      case 'monitoring':
        return (
          <ResourceManagerPage
            title="System Monitoring"
            desc="Continuous performance monitoring view (prototype data awaiting Tauri 2 native collectors)."
          />
        );
      case 'security':
        return <SecurityPage />;
      case 'settings':
        return <SettingsPage />;
      case 'files':
        return <FileManagementPage />;
      case 'generative':
        return <GenerativePage />;
      case 'apps':
        return <AppManagerPage />;
      case 'models':
        return <ModelManagerPage />;
      case 'automation':
        return <AutomationPage />;
      case 'comms':
        return <AgentCommsPage />;
      case 'admin':
        return <SystemAdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="aos-shell">
        <WebGLBackdrop />

        <div className="aos-frame">
          <TopNav />
          <div className="shell-body">
            <Sidebar />
            <main className="main-content">
              <div ref={mainRef} className="module-viewport">
                {renderPage()}
              </div>
            </main>
          </div>
          <BottomDock />
        </div>

        <FloatingAssistant />
        <SearchModal />
        <ConfirmDialog />

        {toast && (
          <div className="toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default App;
