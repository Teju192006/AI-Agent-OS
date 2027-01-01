import React, { useState } from 'react';
import {
  BatteryCharging,
  Bell,
  CheckCheck,
  Search,
  Settings,
  ShieldCheck,
  User,
  Wifi,
} from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export const TopNav: React.FC = () => {
  const {
    setActivePage,
    setSearchOpen,
    notifications,
    markAllNotificationsRead,
    showToast,
    toggleSidebar,
    platform,
    setPlatform,
  } = useAppStore();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="aos-topbar">
      <div className="topbar-left">
        {platform === 'macos' && (
          <div className="traffic-lights" aria-label="Window controls">
            <button
              className="traffic-dot red"
              aria-label="Close window"
              onClick={() => showToast('Native window close requires Tauri 2 backend')}
            />
            <button
              className="traffic-dot yellow"
              aria-label="Minimize window"
              onClick={() => showToast('Native minimize requires Tauri 2 backend')}
            />
            <button
              className="traffic-dot green"
              aria-label="Toggle sidebar"
              onClick={toggleSidebar}
            />
          </div>
        )}

        <button className="brand" onClick={() => setActivePage('home')}>
          <span className="brand-orb" aria-hidden="true">
            <span className="brand-orb-inner" />
          </span>
          <span className="brand-name">Agent OS</span>
          <span className="brand-env">Prototype</span>
        </button>
      </div>

      <button
        type="button"
        className="search-trigger"
        onClick={() => setSearchOpen(true)}
        aria-label="Global search"
      >
        <Search size={14} />
        <span>Search modules, agents, files, or commands...</span>
        <span className="search-shortcut">{platform === 'macos' ? '⌘ K' : 'Ctrl + K'}</span>
      </button>

      <div className="topbar-right">
        <button
          type="button"
          className="health-pill"
          onClick={() => setActivePage('security')}
          title="Prototype security status"
        >
          <ShieldCheck size={14} />
          <span>Prototype Safe</span>
        </button>

        <span className="topbar-divider" />

        <span className="status-chip" title="Simulated network status">
          <Wifi size={15} />
        </span>
        <span className="status-chip" title="Simulated battery status">
          <BatteryCharging size={16} />
          <span>85%</span>
        </span>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
          >
            <Bell size={17} />
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>

          {notifOpen && (
            <div className="popover-menu" style={{ right: 0, top: 40, width: 300 }}>
              <div className="popover-header">
                <strong>Notifications</strong>
                <button
                  className="link-btn"
                  onClick={() => {
                    markAllNotificationsRead();
                    showToast('All notifications marked read');
                  }}
                >
                  <CheckCheck size={13} /> Clear
                </button>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: n.read ? 'transparent' : 'rgba(36, 107, 253, 0.08)',
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{n.title}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {n.body}
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 4 }}>
                    {n.time}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="avatar-btn"
            aria-label="User profile"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
          >
            <User size={15} />
          </button>

          {profileOpen && (
            <div className="popover-menu" style={{ right: 0, top: 40, width: 220 }}>
              <div className="popover-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                <strong style={{ fontSize: 13 }}>Sanjay</strong>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Local Workstation Profile</span>
              </div>
              <button
                className="popover-item"
                onClick={() => {
                  setProfileOpen(false);
                  setActivePage('settings');
                }}
              >
                <span>Settings</span>
                <Settings size={14} />
              </button>
              <div style={{ padding: '6px 10px 2px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>
                OS Chrome Preview
              </div>
              {(['windows', 'macos', 'linux'] as const).map((os) => (
                <button
                  key={os}
                  className={`popover-item ${platform === os ? 'active' : ''}`}
                  onClick={() => {
                    setPlatform(os);
                    setProfileOpen(false);
                    showToast(`Preview chrome: ${os.toUpperCase()}`);
                  }}
                >
                  <span style={{ textTransform: 'capitalize' }}>{os}</span>
                  {platform === os && <span>•</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
