//this one is just made for testing a debugger

'use client';

export function BrokenClock() {
  const where = typeof window === 'undefined' ? 'server' : 'browser';
  return <p>Rendered on: {where}</p>;
}