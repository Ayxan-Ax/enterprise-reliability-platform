'use client';

import { useEffect, useState } from 'react';

export function FixedClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return <p>Time: {time ?? '--:--:--'}</p>;
}