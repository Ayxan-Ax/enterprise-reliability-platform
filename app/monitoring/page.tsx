'use client';

import { useEffect, useState } from 'react';
import { getLogs, clearLogs, subscribe, Entry, Level } from '@/lib/logger';

const LEVELS: (Level | 'all')[] = ['all', 'debug', 'info', 'warn', 'error'];

export default function MonitoringPage() {
  const [logs, setLogs] = useState<Entry[]>([]);
  const [filter, setFilter] = useState<Level | 'all'>('all');

  useEffect(() => {
    const sync = () => setLogs([...getLogs()].reverse());
    sync();
    return subscribe(sync);
  }, []);

  const shown = filter === 'all' ? logs : logs.filter((l) => l.level === filter);
  const count = (l: Level) => logs.filter((x) => x.level === l).length;
  const slow = logs.filter((l) => l.msg.startsWith('Slow operation')).length;

  return (
    <main style={{ padding: 24 }}>
      <h1>Monitoring</h1>
      <p>
        Errors: {count('error')} | Warnings: {count('warn')} | Slow ops: {slow}
      </p>

      {LEVELS.map((l) => (
        <button
          key={l}
          onClick={() => setFilter(l)}
          style={{ marginRight: 8, fontWeight: filter === l ? 700 : 400 }}
        >
          {l}
        </button>
      ))}
      <button onClick={clearLogs}>Clear</button>

      <ul style={{ marginTop: 16, fontFamily: 'monospace', fontSize: 13 }}>
        {shown.map((l, i) => (
          <li key={i}>
            {l.time.slice(11, 19)} [{l.level}] [{l.category}] {l.msg}{' '}
            {l.ctx ? JSON.stringify(l.ctx) : ''}
          </li>
        ))}
      </ul>
    </main>
  );
}