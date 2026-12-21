import { useEffect } from 'react';
import { logger } from '@/lib/logger';

type PerfWithMemory = Performance & { memory?: { usedJSHeapSize: number } };

export const getMemoryMB = () => {
  const m = (performance as PerfWithMemory).memory;
  return m ? Math.round(m.usedJSHeapSize / 1048576) : null;
};

export function useMemoryMonitor(intervalMs = 10000, limitMB = 150) {
  useEffect(() => {
    let last = 0;
    let rises = 0;
    const id = setInterval(() => {
      const mb = getMemoryMB();
      if (mb === null) return;
      rises = mb > last ? rises + 1 : 0;
      last = mb;
      logger.debug('ui', 'Memory usage', { mb });
      if (mb > limitMB) logger.warn('ui', 'High memory usage', { mb, limitMB });
      if (rises >= 5) logger.warn('ui', 'Possible memory leak: 5 rises in a row', { mb });
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, limitMB]);
}