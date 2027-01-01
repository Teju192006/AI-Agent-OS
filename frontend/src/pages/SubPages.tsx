import React from 'react';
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
  Calculator,
  FileText,
  Globe,
  Paintbrush,
  Settings,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import {
  MOCK_ACTIVITY,
  MOCK_AGENTS,
  MOCK_MEMORY_ITEMS,
  MOCK_TELEMETRY,
  QUICK_ACCESS_APPS,
} from '../services/mockData';

export const AgentCenterPage: React.FC = () => {
  const { selectedAgentId, openAgent, sendAssistantMessage, showToast } = useAppStore();
  const activeAgent = MOCK_AGENTS.find((a) => a.id === selectedAgentId) ?? MOCK_AGENTS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 className="hero-title" style={{ fontSize: 28 }}>Agent Center</h1>
        <p className="hero-subtitle">Select an AI agent workspace to inspect capabilities and simulated status.</p>
      </div>

      <div className="subpage-grid">
        {MOCK_AGENTS.map((agent) => (
          <button
            key={agent.id}
            type="button"
            className="glass-card"
            onClick={() => openAgent(agent.id)}
            style={{
              padding: 16,
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: agent.id === activeAgent.id ? agent.color : undefined,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 15, color: 'var(--text-primary)' }}>{agent.name}</strong>
              <span className="agent-status" style={{ marginTop: 0 }}>
                <span className="status-dot" />
                {agent.status}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 6 }}>
              {agent.tagline}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 10 }}>
              {agent.tasksCompleted} simulated tasks • Last run: {agent.lastRun}
            </div>
          </button>
        ))}
      </div>

      <div className="glass-card" style={{ padding: 20 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <h2 className="card-title" style={{ fontSize: 18 }}>{activeAgent.name} Workspace</h2>
          <span className="badge-soft">CPU Impact: {activeAgent.cpuImpact}</span>
        </div>
        <p style={{ margin: '0 0 14px', color: 'var(--text-secondary)', fontSize: 14 }}>
          {activeAgent.description}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {activeAgent.capabilities.map((cap) => (
            <span key={cap} className="badge-soft">{cap}</span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="promo-btn"
            style={{ width: 'auto', background: activeAgent.color, border: 0 }}
            onClick={() => sendAssistantMessage(`Run a quick preview for ${activeAgent.name}`)}
          >
            Ask Assistant about {activeAgent.name}
          </button>
          <button
            type="button"
            className="power-pill"
            onClick={() => showToast(`Native ${activeAgent.name} execution requires Tauri 2 backend`)}
          >
            Configure Agent
          </button>
        </div>
      </div>

      <div className="glass-card activity-card">
        <h2 className="card-title">Full Simulated Activity Log</h2>
        <div className="activity-list">
          {MOCK_ACTIVITY.map((entry) => (
            <div key={entry.id} className="activity-row">
              <span className="activity-dot" style={{ background: entry.dotColor }} />
              <span className="activity-text">{entry.summary}</span>
              <span className="activity-time">{entry.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ResourceManagerPage: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div>
      <h1 className="hero-title" style={{ fontSize: 28 }}>Resource Manager</h1>
      <p className="hero-subtitle">Simulated system telemetry chart (replace with Tauri 2 native readings).</p>
    </div>

    <div className="glass-card" style={{ padding: 20, height: 320 }}>
      <h2 className="card-title" style={{ marginBottom: 12 }}>CPU & GPU Usage Trend (%)</h2>
      <ResponsiveContainer width="100%" height="85%">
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
  </div>
);

export const MemoryPage: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div>
      <h1 className="hero-title" style={{ fontSize: 28 }}>Memory</h1>
      <p className="hero-subtitle">Local context and workspace preferences stored for this prototype.</p>
    </div>
    <div className="subpage-grid">
      {MOCK_MEMORY_ITEMS.map((item) => (
        <div key={item.id} className="glass-card" style={{ padding: 16 }}>
          <span className="badge-soft">{item.category}</span>
          <h3 style={{ margin: '10px 0 4px', fontSize: 15 }}>{item.title}</h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>{item.value}</p>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
            Updated: {item.updated}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const SecurityPage: React.FC = () => {
  const { showToast } = useAppStore();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 className="hero-title" style={{ fontSize: 28 }}>Security</h1>
        <p className="hero-subtitle">Prototype security overview — no live system scans are fabricated.</p>
      </div>
      <div className="glass-card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="metric-icon" style={{ width: 52, height: 52, background: 'rgba(22,185,120,0.15)', color: '#16B978' }}>
          <ShieldCheck size={28} />
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Simulated Status: Healthy</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Connect Tauri 2 native verification commands for real file integrity and firewall checks.
          </p>
        </div>
        <button
          type="button"
          className="power-pill"
          onClick={() => showToast('Native security scan requires Tauri 2 backend permissions')}
        >
          Run Scan Preview
        </button>
      </div>
    </div>
  );
};

export const AssistantPage: React.FC = () => {
  const { setAssistantOpen, sendAssistantMessage } = useAppStore();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 className="hero-title" style={{ fontSize: 28 }}>AI Assistant</h1>
        <p className="hero-subtitle">Persistent conversation across every Agent OS workspace.</p>
      </div>
      <div className="glass-card" style={{ padding: 20 }}>
        <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--text-secondary)' }}>
          The floating assistant keeps your messages intact while navigating between pages. Use the bottom
          dock bar or click below to open it.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="promo-btn"
            style={{ width: 'auto', background: '#246BFD', border: 0 }}
            onClick={() => setAssistantOpen(true)}
          >
            Open Floating Assistant
          </button>
          <button
            type="button"
            className="power-pill"
            onClick={() => sendAssistantMessage('Summarize this page')}
          >
            Summarize this page
          </button>
        </div>
      </div>
    </div>
  );
};

const APP_ICONS: Record<string, React.ReactNode> = {
  calculator: <Calculator size={20} color="#246BFD" />,
  notepad: <FileText size={20} color="#246BFD" />,
  paint: <Paintbrush size={20} color="#773BFF" />,
  browser: <Globe size={20} color="#00A6FF" />,
  settings: <Settings size={20} color="#16B978" />,
  'recycle-bin': <Trash2 size={20} color="#F59E0B" />,
};

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, platform, setPlatform, powerMode, setPowerMode, showToast } =
    useAppStore();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 className="hero-title" style={{ fontSize: 28 }}>Settings</h1>
        <p className="hero-subtitle">Appearance, cross-platform window chrome, and quick-access registry.</p>
      </div>

      <div className="subpage-grid">
        <div className="glass-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Appearance Theme</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`power-pill ${theme === t ? 'active' : ''}`}
                style={theme === t ? { borderColor: '#246BFD', color: '#246BFD' } : undefined}
                onClick={() => setTheme(t)}
              >
                <span style={{ textTransform: 'capitalize' }}>{t}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Platform Layout Preview</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['macos', 'windows', 'linux'] as const).map((os) => (
              <button
                key={os}
                type="button"
                className="power-pill"
                style={platform === os ? { borderColor: '#246BFD', color: '#246BFD' } : undefined}
                onClick={() => setPlatform(os)}
              >
                <span style={{ textTransform: 'capitalize' }}>{os}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Power Mode (Prototype)</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(['balanced', 'performance', 'power-saver'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className="power-pill"
                style={powerMode === m ? { borderColor: '#16B978', color: '#16B978' } : undefined}
                onClick={() => setPowerMode(m)}
              >
                <span style={{ textTransform: 'capitalize' }}>{m.replace('-', ' ')}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 18 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Quick Access App Registry</h3>
        <div className="subpage-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
          {QUICK_ACCESS_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              className="quick-tile"
              onClick={() =>
                showToast(`${app.name} is registered on the frontend — connect Tauri 2 to launch natively`)
              }
            >
              {APP_ICONS[app.id]}
              <span>{app.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
