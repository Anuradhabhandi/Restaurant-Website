import React from 'react';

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
    let readable = 'An unexpected error occurred while displaying this page.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `Unable to complete database action (${parsed.operationType || 'request'}). Please verify your sign-in status and permissions.`;
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF8F2] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-white border border-[#0D1F17]/14 rounded-2xl shadow-sm p-10 text-center">
            <h1 className="font-serif text-3xl text-[#0D1F17] mb-3">Something interrupted service</h1>
            <p className="text-sm text-[#24302A] leading-relaxed mb-8">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-7 py-3 rounded-xl bg-[#1B4332] text-[#FBF8F2] font-semibold text-xs tracking-[0.14em] hover:bg-[#2D6A4F] transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
