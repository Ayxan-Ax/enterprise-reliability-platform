'use client';

import React from 'react';
import { logger, Category } from '@/lib/logger';

type Props = {
  children: React.ReactNode;
  category?: Category;
  name?: string;
  fallback?: (error: Error, reset: () => void) => React.ReactNode;
};

type State = { error: Error | null };

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logger.error(this.props.category ?? 'ui', `Crash in ${this.props.name ?? 'component'}`, {
      message: error.message,
      stack: info.componentStack,
    });
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback(error, this.reset);

    return (
      <div role="alert" style={{ padding: 16, border: '1px solid #e5484d', borderRadius: 8 }}>
        <h3>Nəsə səhv getdi</h3>
        <p>Bu hissə yüklənə bilmədi. Yenidən cəhd edin.</p>
        <button onClick={this.reset}>Yenidən cəhd et</button>
      </div>
    );
  }
}