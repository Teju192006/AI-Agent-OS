import React, { useEffect, useRef } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Cpu,
  FolderLock,
  FolderOpen,
  Gauge,
  HeartPulse,
  MemoryStick,
  MessageCircle,
  MonitorCog,
  Rocket,
  Settings,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { GlassCard } from '../../components/shared/GlassCard';
import { ModuleHeader } from '../../components/shared/ModuleHeader';
import { AICoreEnergyBall } from '../../components/webgl/AICoreEnergyBall';
import { useAppStore } from '../../stores/useAppStore';
import { MOCK_ACTIVITY, MOCK_AGENTS } from '../../services/mockData';
import { staggerReveal, scrollReveal } from '../../utils/animations';

function renderAgentIcon(icon: string) {
  switch (icon) {
    case 'gauge':
      return <Gauge size={19} />;
    case 'folder-shield':
      return <FolderLock size={19} />;
    case 'sparkles':
      return <Sparkles size={19} />;
    case 'message-circle':
      return <MessageCircle size={19} />;
    default:
      return <HeartPulse size={19} />;
  }
}

export const HomePage: React.FC = () => {
  const { openAgent, setActivePage, setAssistantOpen, sendAssistantMessage, openConfirmDialog, showToast } =
    useAppStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Staggered reveal for existing hero elements on mount
    const heroEls = containerRef.current?.querySelectorAll(
      '.module-header, .companion-card, .quick-panel, .panel-head, .agents-row > *, .metric-mini, .activity-row',
    );
    if (heroEls?.length) {
      staggerReveal(Array.from(heroEls), { delay: 0.05, stagger: 0.08, duration: 0.5, y: 10 });
    }

    // Scroll-triggered reveals for sections below the fold
    const sectionEls = containerRef.current?.querySelectorAll(
      '.section-block, .home-bottom-grid > *',
    );
    if (sectionEls?.length) {
      Array.from(sectionEls).forEach((el, i) => {
        scrollReveal({ target: el as HTMLElement, delay: i * 0.06, duration: 0.6, y: 20 });
      });
    }

    return () => {
      // ScrollTrigger instances are page-scoped; kill on unmount to avoid duplicates
      window.dispatchEvent(new Event('agy-cleanup-scrolltriggers'));
    };
  }, []);

  return (
    <div className="module-stack" ref={containerRef}>
      <ModuleHeader
        title="Home"
        description="Unified workspace overview across agents, files, resources, and local intelligence."
        badge="Prototype Telemetry"
        actions={
          <button
            type="button"
            className="aos-btn aos-btn--primary"
            onClick={() => setAssistantOpen(true)}
          >
            <Sparkles size={15} />
            <span>Open Assistant</span>
          </button>
        }
      />

      {/* Top Row: Companion Hub + Quick Actions */}
      <div className="home-top-grid">
        <GlassCard variant="primary" className="companion-card">
          <div className="companion-copy">
            <span className="eyebrow">Agent OS Core</span>
            <h2 className="companion-title">Welcome back, Sanjay</h2>
            <p className="companion-subtitle">
              Five specialized agents are registered in your workspace. Hardware telemetry and native
              OS commands are simulated until Tauri 2 is connected.
            </p>
            <div className="companion-actions">
              <button
                type="button"
                className="aos-btn aos-btn--primary"
                onClick={() => setActivePage('agents')}
              >
                <span>Open Agent Center</span>
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="aos-btn aos-btn--ghost"
                onClick={() => setActivePage('models')}
              >
                Configure Models
              </button>
            </div>
          </div>

          <div className="companion-orb-zone">
            <AICoreEnergyBall size={184} />
          </div>
        </GlassCard>

        <GlassCard variant="secondary" className="quick-panel">
          <div className="panel-head">
            <span className="panel-title">
              <Zap size={15} color="#246BFD" />
              Quick Actions
            </span>
          </div>
          <div className="quick-grid">
            <GlassCard
              as="button"
              variant="button"
              interactive
              className="quick-tile"
              onClick={() => setActivePage('files')}
            >
              <FolderOpen size={19} color="#246BFD" />
              <span>File Manager</span>
            </GlassCard>
            <GlassCard
              as="button"
              variant="button"
              interactive
              className="quick-tile"
              onClick={() =>
                openConfirmDialog({
                  title: 'Preview System Optimization',
                  description:
                    'This frontend prototype does not remove files or modify OS processes. Proceed to review recommendations in System Optimizer?',
                  confirmLabel: 'Open Optimizer',
                  onConfirm: () => {
                    openAgent('system-optimizer');
                    showToast('Opened System Optimizer preview');
                  },
                })
              }
            >
              <Rocket size={19} color="#246BFD" />
              <span>Optimize Preview</span>
            </GlassCard>
            <GlassCard
              as="button"
              variant="button"
              interactive
              className="quick-tile"
              onClick={() => setActivePage('security')}
            >
              <ShieldCheck size={19} color="#16B978" />
              <span>Security Center</span>
            </GlassCard>
            <GlassCard
              as="button"
              variant="button"
              interactive
              className="quick-tile"
              onClick={() => setActivePage('settings')}
            >
              <Settings size={19} color="#773BFF" />
              <span>Settings</span>
            </GlassCard>
          </div>
        </GlassCard>
      </div>

      {/* Five AI Agent Cards */}
      <section className="section-block">
        <div className="panel-head">
          <h2 className="panel-title">Active Agents</h2>
          <button type="button" className="link-btn" onClick={() => setActivePage('agents')}>
            Manage all <ArrowRight size={13} />
          </button>
        </div>

        <div className="agents-row">
          {MOCK_AGENTS.map((agent) => (
            <GlassCard
              key={agent.id}
              as="button"
              variant="primary"
              interactive
              className="agent-tile"
              onClick={() => openAgent(agent.id)}
            >
              <div className="agent-tile-head">
                <div className="agent-icon-box" style={{ background: agent.gradient }}>
                  {renderAgentIcon(agent.icon)}
                </div>
                <span className={`agent-pill ${agent.status === 'Active' ? 'ok' : 'idle'}`}>
                  {agent.status}
                </span>
              </div>
              <div className="agent-tile-name">{agent.name}</div>
              <div className="agent-tile-tagline">{agent.tagline}</div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Bottom Row: Simulated Metrics + Recent Activity */}
      <div className="home-bottom-grid">
        <GlassCard variant="secondary" className="panel-card">
          <div className="panel-head">
            <h2 className="panel-title">System Overview (Simulated)</h2>
            <button type="button" className="link-btn" onClick={() => setActivePage('resources')}>
              Open Resource Manager <ArrowRight size={13} />
            </button>
          </div>
          <div className="metrics-mini-grid">
            <div className="metric-mini">
              <Cpu size={16} color="#246BFD" />
              <div>
                <div className="metric-mini-label">CPU</div>
                <div className="metric-mini-value">24%</div>
              </div>
            </div>
            <div className="metric-mini">
              <MemoryStick size={16} color="#16B978" />
              <div>
                <div className="metric-mini-label">Memory</div>
                <div className="metric-mini-value">8.2 GB</div>
              </div>
            </div>
            <div className="metric-mini">
              <MonitorCog size={16} color="#773BFF" />
              <div>
                <div className="metric-mini-label">GPU</div>
                <div className="metric-mini-value">36%</div>
              </div>
            </div>
            <div className="metric-mini">
              <BatteryCharging size={16} color="#16B978" />
              <div>
                <div className="metric-mini-label">Battery</div>
                <div className="metric-mini-value">85%</div>
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard variant="secondary" className="panel-card">
          <div className="panel-head">
            <h2 className="panel-title">Recent Activity</h2>
            <button
              type="button"
              className="link-btn"
              onClick={() => sendAssistantMessage('Summarize recent activity')}
            >
              Summarize <ArrowRight size={13} />
            </button>
          </div>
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
    </div>
  );
};
