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
        <div className="flex min-h-screen items-center justify-center bg-[#35101D] px-6 text-[#E9DFC9]">
          <div className="max-w-md rounded-2xl border border-[#C6A15B]/35 bg-[#211A1C] p-8 text-center shadow-2xl">
            <AlertTriangle className="mx-auto h-10 w-10 text-[#C6A15B]" />
            <h1 className="mt-4 font-display text-3xl font-semibold text-[#D8C49A]">
              Something went off script
            </h1>
            <p className="mt-2 text-sm text-[#E9DFC9]/75">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-sm font-semibold text-[#211A1C] transition hover:bg-[#D8C49A]"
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
