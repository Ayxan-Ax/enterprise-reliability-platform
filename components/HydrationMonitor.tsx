'use client';

import { useEffect } from 'react';
import { logger } from '@/lib/logger';

const PATTERN = /hydrat|did not match|Minified React error #(418|423|425)/i;

export function HydrationMonitor() {
  useEffect(() => {
    const original = console.error;
    let busy = false;

    console.error = (...args: unknown[]) => {
      if (!busy && PATTERN.test(String(args[0]))) {
        busy = true;
        logger.error('ui', 'Mismatch between server and client render', {
          path: window.location.pathname,
          detail: String(args[0]).slice(0, 200),
        });
        busy = false;
      }
      original(...args);
    };

    return () => {
      console.error = original;
    };
  }, []);

  return null;
}