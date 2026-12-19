import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--monve-bg)] text-[var(--monve-text)] flex items-center justify-center p-6">
          <div className="max-w-md w-full p-8 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border-strong)] text-center space-y-5">
            <p className="text-[11px] font-mono-tabular uppercase tracking-[0.2em] text-[var(--monve-accent)]">
              RECOVERY MODE
            </p>
            <h1 className="font-serif-display text-3xl font-semibold">
              Something went wrong.
            </h1>
            <p className="text-xs text-[var(--monve-text-muted)] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.assign('/');
              }}
              className="px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold cursor-pointer"
            >
              Return to MONVE Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
