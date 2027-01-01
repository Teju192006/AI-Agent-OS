import React from 'react';

interface ModuleHeaderProps {
  title: string;
  description: string;
  badge?: string;
  actions?: React.ReactNode;
}

/**
 * Universal module header shared across all 15 Agent OS workspaces.
 */
export const ModuleHeader: React.FC<ModuleHeaderProps> = ({
  title,
  description,
  badge,
  actions,
}) => {
  return (
    <header className="module-header">
      <div className="module-header-copy">
        <div className="module-header-title-row">
          <h1 className="module-title">{title}</h1>
          {badge && <span className="status-tag">{badge}</span>}
        </div>
        <p className="module-desc">{description}</p>
      </div>
      {actions && <div className="module-header-actions">{actions}</div>}
    </header>
  );
};
