
import React, { useState, useEffect } from 'react';

const LunchBreak: React.FC = () => {
  const calculateRemainingSeconds = () => {
    const now = new Date();
    const endOfLunch = new Date();
    endOfLunch.setHours(13, 0, 0, 0); // Lunch ends at 13:00:00
    
    const diff = endOfLunch.getTime() - now.getTime();
    return Math.max(0, Math.floor(diff / 1000));
  };

  const [remainingSeconds, setRemainingSeconds] = useState(calculateRemainingSeconds);

  useEffect(() => {
    const timerId = setInterval(() => {
      setRemainingSeconds(calculateRemainingSeconds());
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col items-center justify-center z-50 text-white overflow-hidden p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-black to-slate-800 animate-gradient-xy"></div>
      <style>{`
        @keyframes gradient-xy {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-xy {
          background-size: 200% 200%;
          animation: gradient-xy 15s ease infinite;
        }
      `}</style>
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <h1 className="text-5xl md:text-7xl font-bold text-yellow-300 mb-6" style={{textShadow: '0 0 15px rgba(253, 224, 71, 0.5)'}}>
          Tushlik vaqti
        </h1>
        <p className="text-base md:text-lg text-slate-400 mb-10">Dastur 13:00 da davom etadi</p>
        <div className="text-7xl md:text-9xl font-mono font-bold text-white tracking-widest" style={{ textShadow: '0 0 20px rgba(255, 255, 255, 0.3)' }}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>
    </div>
  );
};

export default LunchBreak;
