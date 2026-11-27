import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { CrownMark } from './BrandVisual';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(readable);
      if (parsed?.error) {
        readable = `Cloud sync permission notice (${parsed.operationType ?? 'operation'} on ${parsed.path ?? 'database'}): ${parsed.error}`;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Queens Makeover ErrorBoundary:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#FAF8F6] text-[#121215] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E7DFD8] p-8 text-center">
          <div className="w-12 h-12 mx-auto bg-[#FDF2F8] border border-[#FBCFE8] rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6 text-[#BE185D]" />
          </div>
          <div className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#B88A32] font-medium mb-2">
            <CrownMark className="w-4 h-4" />
            <span>Queens Makeover</span>
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#121215]">
            Something Interrupted Your Session
          </h1>
          <p className="mt-2 text-xs text-[#574F4B] leading-relaxed break-words">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-[#121215] hover:bg-[#BE185D] transition-colors rounded-md"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload Application</span>
          </button>
        </div>
      </div>
    );
  }
}
