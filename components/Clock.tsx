
import React, { useState, useEffect } from 'react';

const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, []);

  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  const dateString = time.toLocaleDateString('uz-UZ', dateOptions);

  return (
    <div className="text-center">
      <div className="text-4xl md:text-5xl font-mono font-bold text-cyan-300" style={{ textShadow: '0 0 10px rgba(103, 232, 249, 0.5), 0 0 20px rgba(103, 232, 249, 0.3)' }}>
        {time.toLocaleTimeString('en-GB')}
      </div>
      <div className="text-xs md:text-sm text-slate-400 mt-1 tracking-wide">
        {dateString}
      </div>
    </div>
  );
};

export default Clock;
