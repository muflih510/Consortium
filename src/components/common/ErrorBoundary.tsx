import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas px-6 text-light-grey">
          <div className="max-w-md rounded-2xl border border-brick-red/50 bg-card p-8 text-center shadow-2xl">
            <AlertTriangle className="mx-auto h-10 w-10 text-brick-red" />
            <h1 className="mt-4 font-display text-3xl font-semibold text-light-grey">
              Something went off script
            </h1>
            <p className="mt-2 text-sm text-soft-grey">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brick-red px-5 py-2.5 text-sm font-semibold text-light-grey transition hover:bg-brick-red-hover"
            >
              <RotateCcw className="h-4 w-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
