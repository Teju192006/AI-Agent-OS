import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AppWindow,
  Cpu,
  FolderOpen,
  Lock,
  Network,
  Plus,
  RefreshCw,
  Search,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { GlassCard } from '../components/shared/GlassCard';
import { ModuleHeader } from '../components/shared/ModuleHeader';
import { EmptyState } from '../components/shared/EmptyState';
import { AICoreWebGL } from '../components/webgl/AICoreWebGL';
import { useAppStore } from '../stores/useAppStore';
import {
  MOCK_ACTIVITY,
  MOCK_AGENTS,
  MOCK_AGENT_MESSAGES,
  MOCK_APPS,
  MOCK_AUTOMATIONS,
  MOCK_FILES,
  MOCK_MEMORY_ITEMS,
  MOCK_MODELS,
  MOCK_TELEMETRY,
} from '../services/mockData';
import { staggerReveal, scrollReveal } from '../utils/animations';

export const AgentCenterPage: React.FC = () => {
  const { selectedAgentId, openAgent, sendAssistantMessage, openConfirmDialog, showToast } =
    useAppStore();
  const activeAgent = MOCK_AGENTS.find((a) => a.id === selectedAgentId) ?? MOCK_AGENTS[0];
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .agents-row > *, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    const sectionEls = containerRef.current?.querySelectorAll('.panel-card');
    if (sectionEls?.length) {
      Array.from(sectionEls).forEach((el, i) => {
        scrollReveal({ target: el as HTMLElement, delay: i * 0.06, duration: 0.6, y: 20 });
      });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Agent Center"
        description="Inspect specialized agents, capabilities, and simulated workspace execution state."
        badge="5 Registered"
        actions={
          <button
            type="button"
            className="aos-btn aos-btn--primary"
            onClick={() => sendAssistantMessage(`Inspect ${activeAgent.name}`)}
          >
            Query Active Agent
          </button>
        }
      />

      <div className="agents-row">
        {MOCK_AGENTS.map((agent) => (
          <GlassCard
            key={agent.id}
            as="button"
            variant={agent.id === activeAgent.id ? 'primary' : 'secondary'}
            interactive
            className={`agent-tile ${agent.id === activeAgent.id ? 'is-selected' : ''}`}
            onClick={() => openAgent(agent.id)}
          >
            <div className="agent-tile-head">
              <strong style={{ fontSize: 13.5 }}>{agent.name}</strong>
              <span className={`agent-pill ${agent.status === 'Active' ? 'ok' : 'idle'}`}>
                {agent.status}
              </span>
            </div>
            <div className="agent-tile-tagline">{agent.tagline}</div>
            <div className="meta-caption">Last run: {agent.lastRun}</div>
          </GlassCard>
        ))}
      </div>

      <GlassCard variant="primary" className="panel-card">
        <div className="panel-head">
          <h2 className="panel-title">{activeAgent.name} Workspace</h2>
          <span className="status-tag">Impact: {activeAgent.cpuImpact}</span>
        </div>
        <p className="body-copy">{activeAgent.description}</p>
        <div className="chip-row">
          {activeAgent.capabilities.map((cap) => (
            <span key={cap} className="status-tag">{cap}</span>
          ))}
        </div>
        <div className="button-row">
          <button
            type="button"
            className="aos-btn aos-btn--primary"
            onClick={() =>
              openConfirmDialog({
                title: `Run ${activeAgent.name} Preview`,
                description:
                  'This triggers a safe prototype preview only. No files or OS settings will be altered.',
                confirmLabel: 'Run Preview',
                onConfirm: () => showToast(`${activeAgent.name} preview completed (simulated)`),
              })
            }
          >
            Run Safe Preview
          </button>
          <button
            type="button"
            className="aos-btn aos-btn--ghost"
            onClick={() => showToast('Agent permissions require Tauri 2 native backend')}
          >
            Permissions
          </button>
        </div>
      </GlassCard>

      <GlassCard variant="secondary" className="panel-card">
        <h2 className="panel-title">Recent Agent Events</h2>
        <div className="activity-list">
          {MOCK_ACTIVITY.map((entry) => (
            <div key={entry.id} className="activity-row">
              <span className="activity-dot" style={{ background: entry.dotColor }} />
              <span className="activity-text">{entry.summary}</span>
              <span className="activity-time">{entry.timestamp}</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export const AssistantPage: React.FC = () => {
  const { setAssistantOpen, sendAssistantMessage } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .companion-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="AI Assistant"
        description="Context-aware operating system companion persisted across every module."
        badge="Persistent Session"
      />
      <GlassCard variant="primary" className="companion-card">
        <div className="companion-copy">
          <h2 className="companion-title" style={{ fontSize: 22 }}>
            Integrated OS Companion
          </h2>
          <p className="companion-subtitle">
            Conversations stay intact as you switch between File Management, Security, Resource
            Manager, and all other Agent OS workspaces.
          </p>
          <div className="companion-actions">
            <button
              type="button"
              className="aos-btn aos-btn--primary"
              onClick={() => setAssistantOpen(true)}
            >
              Open Companion Panel
            </button>
            <button
              type="button"
              className="aos-btn aos-btn--ghost"
              onClick={() => sendAssistantMessage('Check power mode and WebGL throttling')}
            >
              Ask about Power Mode
            </button>
          </div>
        </div>
        <div className="companion-orb-zone">
          <AICoreWebGL size={160} compact />
        </div>
      </GlassCard>
    </div>
  );
};

export const MemoryPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Memory Management"
        description="Inspect local preferences, workspace rules, and accessibility settings remembered by the prototype."
        badge="Local Only"
      />
      <div className="card-grid">
        {MOCK_MEMORY_ITEMS.map((item) => (
          <GlassCard key={item.id} variant="primary" className="panel-card">
            <span className="status-tag">{item.category}</span>
            <h3 className="card-heading">{item.title}</h3>
            <p className="body-copy">{item.value}</p>
            <div className="meta-caption">Updated: {item.updated}</div>
        </GlassCard>
      ))}
    </div>
  </div>
  );
};

export const ResourceManagerPage: React.FC<{ title?: string; desc?: string }> = ({
  title = 'Resource Manager',
  desc = 'Simulated CPU, memory, and GPU telemetry trend chart. Wire Tauri 2 sysinfo commands for live readings.',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader title={title} description={desc} badge="Simulated Data" />
      <GlassCard variant="primary" className="panel-card" style={{ height: 340 }}>
        <h2 className="panel-title">CPU & GPU Load (%)</h2>
        <div style={{ width: '100%', height: 260, marginTop: 8 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MOCK_TELEMETRY}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="cpu" stroke="#246BFD" fill="rgba(36,107,253,0.18)" name="CPU %" />
              <Area type="monotone" dataKey="gpu" stroke="#773BFF" fill="rgba(119,59,255,0.16)" name="GPU %" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
};

export const SecurityPage: React.FC = () => {
  const { showToast, openConfirmDialog } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Security Center"
        description="Permission boundaries, protected paths, and native scan status. No scans are fabricated."
        badge="Awaiting Tauri 2"
        actions={
          <button
            type="button"
            className="aos-btn aos-btn--primary"
            onClick={() =>
              openConfirmDialog({
                title: 'Run Security Check Preview',
                description:
                  'Live antivirus, firewall, and disk encryption checks require native OS permissions via Tauri 2.',
                confirmLabel: 'Acknowledge',
                onConfirm: () => showToast('Prototype boundary confirmed — no scan fabricated'),
              })
            }
          >
            Check Boundaries
          </button>
        }
      />
      <GlassCard variant="primary" className="panel-card" style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <div className="feature-icon green">
          <ShieldCheck size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <h2 className="panel-title">Frontend Sandbox Active</h2>
          <p className="body-copy" style={{ margin: '4px 0 0' }}>
            The web UI cannot access arbitrary files, processes, or network adapters until explicit
            Tauri 2 capabilities are configured.
          </p>
        </div>
      </GlassCard>
    </div>
  );
};

export const FileManagementPage: React.FC = () => {
  const [filter, setFilter] = useState('');
  const { showToast } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const rows = useMemo(
    () =>
      MOCK_FILES.filter((f) =>
        f.name.toLowerCase().includes(filter.trim().toLowerCase()),
      ),
    [filter],
  );

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .inline-search, .table-card, .aos-table-row',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="File Management"
        description="Prototype directory view with protected-folder indicators. Native filesystem access requires Tauri 2."
        badge="Mock Index"
        actions={
          <button
            type="button"
            className="aos-btn aos-btn--ghost"
            onClick={() => showToast('Native file picker requires Tauri 2 dialog plugin')}
          >
            <FolderOpen size={15} /> Choose Folder
          </button>
        }
      />

      <GlassCard variant="secondary" className="inline-search">
        <Search size={15} color="var(--text-muted)" />
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter prototype files..."
          aria-label="Filter files"
        />
      </GlassCard>

      {rows.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={24} />}
          title="No matching files"
          description="Try clearing your filter or connect a local directory via Tauri 2."
          action={
            <button type="button" className="aos-btn aos-btn--ghost" onClick={() => setFilter('')}>
              Clear filter
            </button>
          }
        />
      ) : (
        <GlassCard variant="primary" className="table-card">
          <div className="aos-table-head">
            <span>Name</span>
            <span>Type</span>
            <span>Size</span>
            <span>Modified</span>
          </div>
          {rows.map((file) => (
            <div key={file.id} className="aos-table-row">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <FolderOpen size={15} color="#246BFD" />
                {file.name}
                {file.protected && <Lock size={13} color="#16B978" title="Protected path" />}
              </span>
              <span>{file.kind}</span>
              <span>{file.size}</span>
              <span className="meta-caption">{file.modified}</span>
            </div>
          ))}
        </GlassCard>
      )}
    </div>
  );
};

export const GenerativePage: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const { sendAssistantMessage } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Generative AI Workspace"
        description="Compose prompts, summarize notes, and route tasks through your configured local or cloud provider."
        badge="Workspace"
      />
      <GlassCard variant="primary" className="panel-card">
        <h2 className="panel-title">
          <Sparkles size={16} color="#773BFF" /> Prompt Composer
        </h2>
        <textarea
          className="aos-textarea"
          rows={5}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Draft a summary, refactor plan, or workspace checklist..."
        />
        <div className="button-row">
          <button
            type="button"
            className="aos-btn aos-btn--primary"
            onClick={() => {
              if (!prompt.trim()) return;
              sendAssistantMessage(prompt);
              setPrompt('');
            }}
          >
            Send to Assistant
          </button>
          <button
            type="button"
            className="aos-btn aos-btn--ghost"
            onClick={() => setPrompt('Summarize the active workspace modules and status.')}
          >
            Insert Template
          </button>
        </div>
      </GlassCard>
    </div>
  );
};

export const AppManagerPage: React.FC = () => {
  const { showToast } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Application Manager"
        description="Frontend shortcut registry. Native desktop launching is enabled when Tauri 2 shell commands are attached."
        badge="Registry Only"
      />
      <div className="card-grid">
        {MOCK_APPS.map((app) => (
          <GlassCard key={app.id} variant="primary" className="panel-card">
            <div className="panel-head">
              <span className="panel-title">
                <AppWindow size={16} color="#246BFD" /> {app.name}
              </span>
              <span className="status-tag">{app.category}</span>
            </div>
            <div className="meta-caption">{app.status}</div>
            <button
              type="button"
              className="aos-btn aos-btn--ghost"
              onClick={() =>
                showToast(`${app.name} launch requires a Tauri 2 backend command`)
              }
            >
              Request Launch
            </button>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export const ModelManagerPage: React.FC = () => {
  const { showToast } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Model Manager"
        description="Configure local Ollama runtimes, the Heartcore .NET API, and optional cloud BYOK providers."
        badge="Hybrid Ready"
        actions={
          <button
            type="button"
            className="aos-btn aos-btn--ghost"
            onClick={() => showToast('Endpoint health check requires active backend service')}
          >
            <RefreshCw size={14} /> Refresh Status
          </button>
        }
      />
      <div className="card-grid">
        {MOCK_MODELS.map((m) => (
          <GlassCard key={m.id} variant="primary" className="panel-card">
            <div className="panel-head">
              <span className="panel-title">
                <Cpu size={16} color="#246BFD" /> {m.name}
              </span>
              <span className="status-tag">{m.mode}</span>
            </div>
            <div className="body-copy">Provider: {m.provider}</div>
            <div className="meta-caption">State: {m.status}</div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export const AutomationPage: React.FC = () => {
  const [items, setItems] = useState(MOCK_AUTOMATIONS);
  const { showToast } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Automation Center"
        description="Draft local trigger-and-action workflows for battery, files, and scheduled maintenance."
        badge="Prototype Rules"
        actions={
          <button
            type="button"
            className="aos-btn aos-btn--primary"
            onClick={() => showToast('Workflow editor persistence requires backend storage')}
          >
            <Plus size={14} /> New Rule
          </button>
        }
      />
      <div className="card-grid">
        {items.map((rule) => (
          <GlassCard key={rule.id} variant="primary" className="panel-card">
            <div className="panel-head">
              <span className="panel-title">
                <Workflow size={16} color="#773BFF" /> {rule.name}
              </span>
              <button
                type="button"
                className={`aos-btn ${rule.enabled ? 'aos-btn--primary' : 'aos-btn--ghost'}`}
                style={{ padding: '5px 10px', fontSize: 11.5 }}
                onClick={() =>
                  setItems((prev) =>
                    prev.map((r) => (r.id === rule.id ? { ...r, enabled: !r.enabled } : r)),
                  )
                }
              >
                {rule.enabled ? 'Enabled' : 'Paused'}
              </button>
            </div>
            <div className="meta-caption">Trigger: {rule.trigger}</div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

export const AgentCommsPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card, .activity-row',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Agent Communication"
        description="Inspect prototype inter-agent message routing and shared workspace context events."
        badge="Simulated Bus"
      />
      <GlassCard variant="primary" className="panel-card">
      <div className="activity-list">
        {MOCK_AGENT_MESSAGES.map((item) => (
          <div key={item.id} className="activity-row" style={{ padding: '10px 12px' }}>
            <Network size={15} color="#246BFD" />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {item.from} → {item.to}
              </div>
              <div className="meta-caption">{item.msg}</div>
            </div>
            <span className="activity-time">{item.time}</span>
          </div>
        ))}
      </div>
    </GlassCard>
  </div>
  );
};

export const SystemAdminPage: React.FC = () => {
  const { openConfirmDialog, showToast } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="System Administration"
        description="Runtime diagnostics, WebGL rendering policy, and Tauri 2 capability readiness."
        badge="Workstation"
      />
      <div className="card-grid">
        <GlassCard variant="primary" className="panel-card">
          <h3 className="card-heading">
            <ServerCog size={16} color="#246BFD" /> WebGL Layer
          </h3>
          <p className="body-copy">
            Three.js ambient shader and 3D glass AI orb automatically pause when the window is hidden
            and fall back cleanly to CSS if WebGL is unavailable.
          </p>
        </GlassCard>
        <GlassCard variant="primary" className="panel-card">
          <h3 className="card-heading">Reset UI Preferences</h3>
          <p className="body-copy">Restore default light theme, balanced power mode, and expanded sidebar.</p>
          <button
            type="button"
            className="aos-btn aos-btn--ghost"
            onClick={() =>
              openConfirmDialog({
                title: 'Reset Prototype Preferences',
                description: 'This resets only local frontend view settings.',
                tone: 'danger',
                confirmLabel: 'Reset View',
                onConfirm: () => {
                  useAppStore.getState().setTheme('light');
                  useAppStore.getState().setPowerMode('balanced');
                  useAppStore.getState().setPlatform('windows');
                  showToast('UI preferences reset to defaults');
                },
              })
            }
          >
            Reset Preferences
          </button>
        </GlassCard>
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, platform, setPlatform, powerMode, setPowerMode } = useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .panel-card',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }
    return () => {
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Settings"
        description="Centralized appearance, cross-platform chrome preview, and performance policy."
        badge="Design System"
      />
      <div className="card-grid">
        <GlassCard variant="primary" className="panel-card">
          <h3 className="card-heading">Appearance Theme</h3>
          <div className="button-row">
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`aos-btn ${theme === t ? 'aos-btn--primary' : 'aos-btn--ghost'}`}
                onClick={() => setTheme(t)}
              >
                <span style={{ textTransform: 'capitalize' }}>{t}</span>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard variant="primary" className="panel-card">
          <h3 className="card-heading">Platform Chrome Preview</h3>
          <div className="button-row">
            {(['windows', 'macos', 'linux'] as const).map((os) => (
              <button
                key={os}
                type="button"
                className={`aos-btn ${platform === os ? 'aos-btn--primary' : 'aos-btn--ghost'}`}
                onClick={() => setPlatform(os)}
              >
                <span style={{ textTransform: 'capitalize' }}>{os}</span>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard variant="primary" className="panel-card">
          <h3 className="card-heading">Power & WebGL Policy</h3>
          <div className="button-row">
            {(['balanced', 'performance', 'power-saver'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={`aos-btn ${powerMode === m ? 'aos-btn--primary' : 'aos-btn--ghost'}`}
                onClick={() => setPowerMode(m)}
              >
                <span style={{ textTransform: 'capitalize' }}>{m.replace('-', ' ')}</span>
              </button>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
