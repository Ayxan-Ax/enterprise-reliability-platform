'use client';

import { useEffect } from 'react';
import { logger } from '@/lib/logger';

export function GlobalErrorHandler() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      logger.error('ui', 'Unhandled error', {
        message: e.message,
        source: e.filename,
        line: e.lineno,
      });
    };

    const onRejection = (e: PromiseRejectionEvent) => {
      const reason = e.reason instanceof Error ? e.reason.message : String(e.reason);
      logger.error('api', 'Unhandled promise rejection', { reason });
    };

    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  return null;
}