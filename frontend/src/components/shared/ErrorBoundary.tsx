import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'grid',
            placeItems: 'center',
            background: '#EDF2FF',
            color: '#0F172A',
            fontFamily: 'Inter, system-ui, sans-serif',
            padding: 24,
          }}
        >
          <div
            style={{
              maxWidth: 460,
              background: '#fff',
              borderRadius: 20,
              padding: 28,
              boxShadow: '0 20px 50px rgba(36,107,253,0.16)',
            }}
          >
            <h2 style={{ margin: '0 0 8px' }}>Agent OS hit a rendering error</h2>
            <p style={{ margin: '0 0 16px', color: '#475569', fontSize: 14 }}>{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              style={{
                border: 0,
                background: '#246BFD',
                color: '#fff',
                padding: '10px 16px',
                borderRadius: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reload window
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
