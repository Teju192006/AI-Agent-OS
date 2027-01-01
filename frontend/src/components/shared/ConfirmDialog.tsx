import React from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { GlassCard } from './GlassCard';

export const ConfirmDialog: React.FC = () => {
  const { confirmDialog, closeConfirmDialog } = useAppStore();
  if (!confirmDialog) return null;

  const isDanger = confirmDialog.tone === 'danger';

  return (
    <div
      className="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={closeConfirmDialog}
    >
      <GlassCard
        variant="modal"
        className="confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirm-modal-head">
          <div className={`confirm-icon ${isDanger ? 'danger' : 'primary'}`}>
            {isDanger ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          </div>
          <div style={{ flex: 1 }}>
            <h2 id="confirm-title" style={{ margin: 0, fontSize: 16 }}>
              {confirmDialog.title}
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {confirmDialog.description}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close dialog"
            onClick={closeConfirmDialog}
          >
            <X size={16} />
          </button>
        </div>

        <div className="confirm-modal-actions">
          <button type="button" className="aos-btn aos-btn--ghost" onClick={closeConfirmDialog}>
            Cancel
          </button>
          <button
            type="button"
            className={`aos-btn ${isDanger ? 'aos-btn--danger' : 'aos-btn--primary'}`}
            onClick={() => {
              confirmDialog.onConfirm();
              closeConfirmDialog();
            }}
          >
            {confirmDialog.confirmLabel ?? 'Confirm'}
          </button>
        </div>
      </GlassCard>
    </div>
  );
};
