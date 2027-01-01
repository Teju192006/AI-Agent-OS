import React, { useState } from 'react';
import { Mic, Minimize2, Send, Sparkles, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

const SUGGESTIONS = [
  'Optimize my PC',
  'Find my files',
  'Summarize this page',
  'Check battery health',
];

export const FloatingAssistant: React.FC = () => {
  const {
    assistantOpen,
    setAssistantOpen,
    assistantMessages,
    sendAssistantMessage,
    showToast,
  } = useAppStore();
  const [draft, setDraft] = useState('');

  if (!assistantOpen) return null;

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    sendAssistantMessage(draft);
    setDraft('');
  };

  return (
    <section className="assistant-drawer" aria-label="Floating AI Assistant">
      <div
        style={{
          padding: '12px 14px',
          borderBottom: '1px solid var(--border-dark)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(36, 107, 253, 0.06)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="ask-orb" style={{ width: 32, height: 32, cursor: 'default' }}>
            <Sparkles size={15} />
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700 }}>AI Assistant</div>
            <div style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600 }}>
              ● Ready • Prototype
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            className="icon-btn"
            aria-label="Minimize assistant"
            onClick={() => setAssistantOpen(false)}
          >
            <Minimize2 size={15} />
          </button>
          <button
            className="icon-btn"
            aria-label="Close assistant"
            onClick={() => setAssistantOpen(false)}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {assistantMessages.map((msg) => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '86%',
              padding: '10px 12px',
              borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
              background:
                msg.role === 'user'
                  ? 'linear-gradient(135deg, #246BFD, #1746C8)'
                  : 'rgba(36, 107, 253, 0.08)',
              color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
              fontSize: 13,
              lineHeight: 1.45,
            }}
          >
            <div>{msg.content}</div>
            <div
              style={{
                fontSize: 10,
                opacity: 0.72,
                marginTop: 4,
                textAlign: msg.role === 'user' ? 'right' : 'left',
              }}
            >
              {msg.timestamp}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '8px 12px 0',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 6,
          borderTop: '1px solid var(--border-dark)',
        }}
      >
        {SUGGESTIONS.map((label) => (
          <button
            key={label}
            type="button"
            className="badge-soft"
            style={{ border: 0, cursor: 'pointer', fontSize: 11 }}
            onClick={() => sendAssistantMessage(label)}
          >
            {label}
          </button>
        ))}
      </div>

      <form
        onSubmit={submit}
        style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 8 }}
      >
        <input
          className="ask-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask Agent OS anything..."
          style={{
            border: '1px solid var(--border-dark)',
            borderRadius: 999,
            padding: '9px 14px',
            fontSize: 13,
            background: 'var(--surface-card)',
          }}
        />
        <button
          type="button"
          className="icon-btn"
          aria-label="Voice input"
          onClick={() => showToast('Voice input requires microphone permission / Tauri backend')}
        >
          <Mic size={16} />
        </button>
        <button type="submit" className="ask-send" style={{ width: 34, height: 34 }} aria-label="Send message">
          <Send size={15} />
        </button>
      </form>
    </section>
  );
};
