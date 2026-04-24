import { AlertTriangle, Home, RefreshCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('AppErrorBoundary', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="app-error-shell">
        <section className="app-error-card">
          <span className="app-error-icon" aria-hidden="true">
            <AlertTriangle size={28} />
          </span>
          <h1>페이지를 불러오는 중 문제가 생겼어요</h1>
          <p>
            브라우저에 남아 있던 예전 데이터나 캐시 때문에 탐방 화면이
            멈췄을 수 있어요. 새로고침 후 다시 시도해 주세요.
          </p>
          <div className="app-error-actions">
            <button
              type="button"
              className="primary-button"
              onClick={this.handleReload}
            >
              <RefreshCcw size={16} />
              새로고침
            </button>
            <Link className="ghost-button" to="/">
              <Home size={16} />
              처음으로
            </Link>
          </div>
        </section>
      </main>
    );
  }
}

export default AppErrorBoundary;
