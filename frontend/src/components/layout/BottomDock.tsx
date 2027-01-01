import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Leaf,
  Mic,
  Paperclip,
  Sparkles,
  Zap,
  Scale,
} from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import type { PowerMode } from '../../types';

const POWER_META: Record<PowerMode, { label: string; desc: string; color: string }> = {
  balanced: { label: 'Balanced', desc: 'Smart performance & battery', color: '#246BFD' },
  performance: { label: 'Performance', desc: 'Maximum responsiveness', color: '#773BFF' },
  'power-saver': { label: 'Power Saver', desc: 'Extend battery runtime', color: '#16B978' },
};

export const BottomDock: React.FC = () => {
  const {
    sendAssistantMessage,
    setAssistantOpen,
    assistantOpen,
    powerMode,
    setPowerMode,
    showToast,
  } = useAppStore();
  const [prompt, setPrompt] = useState('');
  const [powerOpen, setPowerOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setAssistantOpen(!assistantOpen);
      return;
    }
    sendAssistantMessage(prompt);
    setPrompt('');
  };

  return (
    <footer className="bottom-dock">
      <form className="ask-pill" onSubmit={handleSubmit}>
        <button
          type="button"
          className="ask-orb"
          aria-label="Toggle AI Assistant panel"
          onClick={() => setAssistantOpen(!assistantOpen)}
        >
          <Sparkles size={18} />
        </button>

        <input
          type="text"
          className="ask-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask Agent OS anything..."
          aria-label="Ask Agent OS anything"
        />

        <button
          type="button"
          className="icon-btn"
          aria-label="Attach file"
          onClick={() => showToast('Native file picker requires Tauri 2 backend')}
        >
          <Paperclip size={18} />
        </button>

        <button
          type="button"
          className="icon-btn"
          aria-label="Voice input"
          onClick={() => showToast('Voice input requires microphone permission')}
        >
          <Mic size={18} />
        </button>

        <button type="submit" className="ask-send" aria-label="Send prompt">
          <ArrowRight size={18} />
        </button>
      </form>

      <div className="power-pill-wrap">
        <button
          type="button"
          className="power-pill"
          onClick={() => setPowerOpen((v) => !v)}
          aria-label="Select Power Mode"
        >
          {powerMode === 'power-saver' ? (
            <Leaf size={14} color="#16B978" />
          ) : powerMode === 'performance' ? (
            <Zap size={14} color="#773BFF" />
          ) : (
            <Scale size={14} color="#246BFD" />
          )}
          <span>{POWER_META[powerMode].label}</span>
          <ChevronDown size={13} color="var(--text-muted)" />
        </button>

        {powerOpen && (
          <div className="popover-menu" style={{ bottom: 44, right: 0, width: 220 }}>
            {(['balanced', 'performance', 'power-saver'] as PowerMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`popover-item ${powerMode === mode ? 'active' : ''}`}
                onClick={() => {
                  setPowerMode(mode);
                  setPowerOpen(false);
                  showToast(`Power Mode set to ${POWER_META[mode].label} (prototype state)`);
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{POWER_META[mode].label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {POWER_META[mode].desc}
                  </div>
                </div>
                {powerMode === mode && <span>•</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
};
