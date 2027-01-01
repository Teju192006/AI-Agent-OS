import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { MOCK_AGENTS, QUICK_ACCESS_APPS } from '../../services/mockData';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, openAgent, setActivePage, sendAssistantMessage, showToast } =
    useAppStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [searchOpen]);

  const items = useMemo(() => {
    const all = [
      ...MOCK_AGENTS.map((a) => ({
        id: `agent-${a.id}`,
        title: a.name,
        subtitle: a.tagline,
        group: 'AI Agent',
        run: () => openAgent(a.id),
      })),
      ...QUICK_ACCESS_APPS.map((app) => ({
        id: `app-${app.id}`,
        title: app.name,
        subtitle: `${app.description} (frontend registry)`,
        group: 'Quick Access',
        run: () =>
          app.id === 'settings'
            ? setActivePage('settings')
            : showToast(`${app.name} requires a Tauri 2 command to launch natively`),
      })),
      {
        id: 'page-resources',
        title: 'Resource Manager',
        subtitle: 'CPU, RAM, GPU, and battery trend charts',
        group: 'Workspace',
        run: () => setActivePage('resources'),
      },
      {
        id: 'page-security',
        title: 'Security Center',
        subtitle: 'System protection overview',
        group: 'Workspace',
        run: () => setActivePage('security'),
      },
    ];
    if (!query.trim()) return all;
    const q = query.toLowerCase();
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [query, openAgent, setActivePage, showToast]);

  if (!searchOpen) return null;

  return (
    <div className="modal-backdrop" onClick={() => setSearchOpen(false)} role="dialog" aria-modal="true">
      <div className="command-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 16px',
            borderBottom: '1px solid var(--border-dark)',
          }}
        >
          <Search size={18} color="#246BFD" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOpen(false);
              if (e.key === 'Enter' && query.trim() && items.length === 0) {
                sendAssistantMessage(query);
                setSearchOpen(false);
              }
            }}
            placeholder="Search agents, files, apps, or ask AI..."
            style={{
              flex: 1,
              border: 0,
              background: 'transparent',
              fontSize: 15,
              color: 'var(--text-primary)',
              outline: 'none',
            }}
          />
          <button className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
            <X size={16} />
          </button>
        </div>

        <div style={{ maxHeight: 340, overflowY: 'auto', padding: 8 }}>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="popover-item"
              onClick={() => {
                item.run();
                setSearchOpen(false);
              }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{item.title}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.subtitle}</div>
              </div>
              <span className="badge-soft">{item.group}</span>
            </button>
          ))}
          {items.length === 0 && (
            <button
              type="button"
              className="popover-item"
              onClick={() => {
                sendAssistantMessage(query);
                setSearchOpen(false);
              }}
            >
              <span>Ask AI Assistant: “{query}”</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
