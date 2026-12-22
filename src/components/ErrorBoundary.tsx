import React, { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F2E2E8] px-6 text-center text-[#3F2732]">
          <div className="max-w-md rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] px-6 py-8 shadow-[0_14px_36px_rgba(110,60,82,0.12)] space-y-3">
            <h1 className="font-serif text-2xl text-[#452836]">Có chút gián đoạn nhỏ</h1>
            <p className="text-sm leading-relaxed text-[#6E4558]">
              Không gian đang gặp sự cố khi kết nối dữ liệu. Vui lòng tải lại trang để tiếp tục nhé.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 rounded-full bg-[#7A4A60] px-6 py-2 text-xs uppercase tracking-[0.2em] text-[#FFFFFF] hover:bg-[#965C76] transition-colors cursor-pointer"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
