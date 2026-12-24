'use client';

import { useMemoryMonitor } from '@/lib/memory';

export function MemoryMonitor() {
  useMemoryMonitor();
  return null;
}