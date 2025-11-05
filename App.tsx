
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Timeline from './components/Timeline';
import LunchBreak from './components/LunchBreak';
import { TimelineData } from './types';

const INITIAL_DATA: TimelineData[] = [
  {
    id: 1,
    name: '1-sex',
    sanaDan: '05/11/2025 00:00:59',
    sanaGacha: '05/11/2025 23:59:59',
    data: [],
    plans: [],
    bands: 5,
  },
  {
    id: 2,
    name: '2-sex',
    sanaDan: '06/11/2025 00:00:59',
    sanaGacha: '06/11/2025 23:59:59',
    data: [],
    plans: [],
    bands: 5,
  },
  {
    id: 3,
    name: '3-sex',
    sanaDan: '07/11/2025 00:00:59',
    sanaGacha: '07/11/2025 23:59:59',
    data: [],
    plans: [],
    bands: 5,
  },
  {
    id: 4,
    name: 'Dazmol',
    sanaDan: '08/11/2025 00:00:59',
    sanaGacha: '08/11/2025 23:59:59',
    data: [],
    plans: [],
    bands: 10,
  },
  {
    id: 5,
    name: 'Upakovka',
    sanaDan: '09/11/2025 00:00:59',
    sanaGacha: '09/11/2025 23:59:59',
    data: [],
    plans: [],
    bands: 10,
  },
];

const App: React.FC = () => {
  const [systems, setSystems] = useState<TimelineData[]>(INITIAL_DATA);
  const [activeSystemId, setActiveSystemId] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(!!document.fullscreenElement);
  const [isLunchTime, setIsLunchTime] = useState(new Date().getHours() === 12);

  // Effect for checking lunch time efficiently
  useEffect(() => {
    const checkLunchTime = () => {
      const currentHour = new Date().getHours();
      setIsLunchTime(prev => {
        const isLunch = currentHour === 12;
        if (isLunch !== prev) {
          return isLunch;
        }
        return prev;
      });
    };
    
    checkLunchTime(); // Initial check
    const timerId = setInterval(checkLunchTime, 60000); // Check every minute

    return () => clearInterval(timerId);
  }, []);

  const handleFullscreenChange = useCallback(() => {
      setIsFullscreen(!!document.fullscreenElement);
  }, []);

  // Effect for handling fullscreen changes and auto-switching tabs
  useEffect(() => {
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    let intervalId: number | undefined;
    if (isFullscreen && systems.length > 1) {
      intervalId = window.setInterval(() => {
        setActiveSystemId(currentId => {
          const currentIndex = systems.findIndex(system => system.id === currentId);
          const nextIndex = (currentIndex + 1) % systems.length;
          return systems[nextIndex].id;
        });
      }, 60000); // 60 seconds
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isFullscreen, systems, handleFullscreenChange]);


  const handleDataChange = useCallback((hour: number, band: number, value: string) => {
    setSystems(currentSystems =>
      currentSystems.map(system => {
        if (system.id === activeSystemId) {
          const otherDataPoints = system.data.filter(d => d.hour !== hour || d.band !== band);
          let updatedData = otherDataPoints;
          if (value.trim() !== '') {
            updatedData = [...otherDataPoints, { hour, band, value }];
          }
          updatedData.sort((a,b) => a.hour - b.hour || a.band - b.band);
          return { ...system, data: updatedData };
        }
        return system;
      })
    );
  }, [activeSystemId]);

  const handlePlanChange = useCallback((band: number, text: string) => {
    setSystems(currentSystems =>
      currentSystems.map(system => {
        if (system.id === activeSystemId) {
          const otherPlans = system.plans.filter(p => p.band !== band);
          let updatedPlans = otherPlans;
          if (text.trim() !== '') {
            updatedPlans = [...otherPlans, { band, text }];
          }
          updatedPlans.sort((a,b) => a.band - b.band);
          return { ...system, plans: updatedPlans };
        }
        return system;
      })
    );
  }, [activeSystemId]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const activeSystem = useMemo(() => systems.find(s => s.id === activeSystemId) ?? systems[0], [systems, activeSystemId]);
  
  if (isLunchTime) {
    return <LunchBreak />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-900">
       <header className="p-2 sm:p-4 bg-slate-900/70 backdrop-blur-sm flex justify-between items-center border-b border-slate-700/50 flex-shrink-0 z-30">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 sm:space-x-4 overflow-x-auto pb-2 -mb-2">
            {systems.map(system => (
              <button
                key={system.id}
                onClick={() => setActiveSystemId(system.id)}
                className={`flex-shrink-0 px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
                  activeSystemId === system.id
                    ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {system.name}
              </button>
            ))}
          </div>
        </div>
        <div className="ml-4">
          <button onClick={toggleFullscreen} className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
            {isFullscreen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
                <path fillRule="evenodd" d="M10 5a1 1 0 011 1v8a1 1 0 11-2 0V6a1 1 0 011-1z" clipRule="evenodd" transform="rotate(45 10 10)" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-300" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.5 15.5a.5.5 0 01-.5-.5v-5a.5.5 0 011 0v5a.5.5 0 01-.5.5zm11 0a.5.5 0 01-.5-.5v-5a.5.5 0 011 0v5a.5.5 0 01-.5.5zm-11-11a.5.5 0 01.5.5v5a.5.5 0 01-1 0v-5a.5.5 0 01.5-.5zm11 0a.5.5 0 01.5.5v5a.5.5 0 01-1 0v-5a.5.5 0 01.5-.5z" clipRule="evenodd" />
              </svg>
            )}
            <span className="sr-only">{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</span>
          </button>
        </div>
      </header>
      <main className="flex-grow min-h-0">
        <Timeline data={activeSystem} onDataChange={handleDataChange} onPlanChange={handlePlanChange} />
      </main>
    </div>
  );
};

export default App;
