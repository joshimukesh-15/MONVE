import { Component } from 'react';
import { AlertCircle, WifiOff } from 'lucide-react';
import { getFriendlyErrorInfo } from '../utils/errors.js';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      kind: 'runtime',
      title: 'Something went wrong',
      message: '',
    };
  }

  static getDerivedStateFromError(error) {
    const info = getFriendlyErrorInfo(error);
    return {
      hasError: true,
      kind: info.kind,
      title: info.title,
      message: info.message,
    };
  }

  componentDidCatch(error) {
    if (import.meta.env?.DEV) {
      console.error('[MONVE UI Error]', error);
    }
  }

  render() {
    if (this.state.hasError) {
      const Icon =
        this.state.kind === 'chunk' || this.state.kind === 'network'
          ? WifiOff
          : AlertCircle;

      return (
        <div className="min-h-screen bg-[var(--monve-bg)] text-[var(--monve-text)] flex items-center justify-center p-6">
          <div
            role="alert"
            className="max-w-md w-full p-8 sm:p-10 squircle-card bg-[var(--monve-surface)] border border-[var(--monve-border-strong)] text-center space-y-5"
          >
            <div className="w-11 h-11 rounded-full bg-[var(--monve-bg)] border border-[var(--monve-border)] flex items-center justify-center mx-auto text-[var(--monve-text-muted)]">
              <Icon className="w-5 h-5 stroke-[1.6]" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h1 className="font-serif-display text-3xl font-semibold text-[var(--monve-text)]">
                {this.state.title}
              </h1>
              <p className="text-sm text-[var(--monve-text-muted)] leading-relaxed max-w-[36ch] mx-auto">
                {this.state.message}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-3 squircle-btn bg-[var(--monve-btn-bg)] text-[var(--monve-btn-text)] text-xs font-semibold hover:bg-[var(--monve-btn-hover)] transition-colors cursor-pointer"
              >
                Reload page
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({
                    hasError: false,
                    kind: 'runtime',
                    title: 'Something went wrong',
                    message: '',
                  });
                  window.location.assign('/');
                }}
                className="px-6 py-3 squircle-btn bg-[var(--monve-btn-sec-bg)] border border-[var(--monve-border-strong)] text-[var(--monve-text)] text-xs font-semibold hover:border-[var(--monve-accent)] transition-colors cursor-pointer"
              >
                Return home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
