
import React, { useState, useMemo } from 'react';
import { TimelineData } from '../types';
import Clock from './Clock';

const START_HOUR = 8;
const END_HOUR = 17;
const TOTAL_HOURS = END_HOUR - START_HOUR;

interface TimelineProps {
  data: TimelineData;
  onDataChange: (hour: number, band: number, value: string) => void;
  onPlanChange: (band: number, text: string) => void;
}

const Timeline: React.FC<TimelineProps> = ({ data, onDataChange, onPlanChange }) => {
  const [editingCell, setEditingCell] = useState<{hour: number, band: number} | null>(null);

  const timeLabels = useMemo(() => Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => `${(START_HOUR + i).toString().padStart(2, '0')}:00`).reverse(), []);
  const hours = useMemo(() => Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => START_HOUR + i).reverse(), []);
  const bandNumbers = useMemo(() => Array.from({ length: data.bands }, (_, i) => i + 1), [data.bands]);

  const bandComputedData = useMemo(() => {
    const bandData = new Map<number, { total: number; hourlyPlan: number; dailyPlan: string; isOverPlan: boolean }>();

    bandNumbers.forEach(bandNumber => {
      const dailyPlanPoint = data.plans.find(p => p.band === bandNumber);
      const dailyPlanValueStr = dailyPlanPoint ? dailyPlanPoint.text : '';
      const dailyPlanValue = parseFloat(dailyPlanValueStr) || 0;
      const hourlyPlanValue = dailyPlanValue > 0 ? dailyPlanValue / (TOTAL_HOURS + 1) : 0;

      const totalFaktForBand = data.data
        .filter(d => d.band === bandNumber)
        .reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0);
        
      const isOverPlan = dailyPlanValue > 0 && totalFaktForBand > dailyPlanValue;

      bandData.set(bandNumber, {
        total: totalFaktForBand,
        hourlyPlan: hourlyPlanValue,
        dailyPlan: dailyPlanValueStr,
        isOverPlan: isOverPlan,
      });
    });

    return bandData;
  }, [data.data, data.plans, bandNumbers]);

  const getCellDynamicStyle = (planText: string | undefined, actualValueStr: string): React.CSSProperties => {
    if (!planText || !actualValueStr) return {};
    const planValue = parseFloat(planText);
    const actualValue = parseFloat(actualValueStr);
    if (isNaN(planValue) || isNaN(actualValue) || planValue <= 0) return {};

    const percentage = (actualValue / planValue) * 100;
    
    let colorRgb = '';
    let opacity = 0;

    if (percentage < 65) {
      colorRgb = '220, 38, 38'; // red-600
      opacity = 0.2 + (percentage / 65) * 0.5;
    } else if (percentage < 82) {
      colorRgb = '202, 138, 4'; // yellow-600
      opacity = 0.2 + ((percentage - 65) / (82 - 65)) * 0.4;
    } else {
      colorRgb = '22, 163, 74'; // green-600
      const cappedPercentage = Math.min(percentage, 120); 
      opacity = 0.2 + ((cappedPercentage - 82) / (120 - 82)) * 0.6;
    }
    
    opacity = Math.max(0.15, Math.min(opacity, 0.8));

    return {
      backgroundColor: `rgba(${colorRgb}, ${opacity})`,
      color: '#f1f5f9', // slate-100 for better contrast
    };
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 p-2 sm:p-4 pt-0 font-sans">
      <header className="flex flex-col md:flex-row justify-between items-center gap-4 px-4 py-3 bg-slate-900/50 rounded-t-lg">
        <div className="w-full md:w-auto md:flex-1"></div>
        <div className="flex-shrink-0 order-first md:order-none">
            <Clock />
        </div>
        <div className="w-full md:w-auto md:flex-1 flex justify-center md:justify-end gap-4 md:gap-8 text-center">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">Sana(dan)</div>
            <div className="text-base md:text-lg font-semibold text-slate-200">{data.sanaDan}</div>
          </div>
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">Sana(gacha)</div>
            <div className="text-base md:text-lg font-semibold text-slate-200">{data.sanaGacha}</div>
          </div>
        </div>
      </header>

      <div className="flex flex-grow border border-slate-700 border-t-0 rounded-b-lg overflow-hidden relative">
        {/* Sticky Time Column */}
        <div className="w-24 md:w-32 flex-shrink-0 flex flex-col text-xs md:text-sm text-slate-300 sticky left-0 z-20 bg-slate-900">
          <div className="h-12 flex items-center justify-center font-bold bg-slate-800 text-yellow-400 border-r border-slate-700">Vaqt</div>
          <div className="h-10 flex items-center justify-center font-semibold bg-slate-800 text-cyan-300 border-r border-t border-slate-700">Kunlik Reja</div>
          <div className="h-10 flex items-center justify-center font-bold bg-slate-700/60 text-green-300 border-r border-t border-slate-700">Umumiy</div>
          {timeLabels.map((label) => (
            <div key={label} className="flex-1 flex items-center justify-center pt-1 border-r border-t border-slate-700 bg-slate-800/50">
              {label}
            </div>
          ))}
        </div>
        
        {/* Scrollable Data Area */}
        <div className="flex-1 overflow-x-auto">
            <div 
              className="grid h-full"
              style={{ gridTemplateColumns: `repeat(${data.bands}, minmax(100px, 1fr))`, minWidth: `${data.bands * 100}px` }}
            >
              {bandNumbers.map(bandNumber => {
                const computed = bandComputedData.get(bandNumber);
                const dailyPlanValueStr = computed?.dailyPlan ?? '';
                const hourlyPlanValue = computed?.hourlyPlan ?? 0;
                const totalFaktForBand = computed?.total ?? 0;
                const isOverPlan = computed?.isOverPlan ?? false;
                
                const summaryStyle = getCellDynamicStyle(dailyPlanValueStr, totalFaktForBand.toString());

                return (
                  <div key={`band-col-${bandNumber}`} className="flex flex-col border-r border-slate-700 last:border-r-0">
                    <div className="h-12 border-b border-slate-700 flex items-center justify-center font-semibold text-cyan-300 bg-slate-800">{bandNumber}-band</div>
                    
                    <div className="h-10 border-b border-slate-700 flex items-center justify-center p-1 bg-slate-800">
                       <input
                          type="text"
                          value={dailyPlanValueStr}
                          onChange={(e) => onPlanChange(bandNumber, e.target.value)}
                          placeholder="Reja"
                          className="w-full h-full bg-slate-700/80 text-sm md:text-base text-center text-cyan-300 placeholder-slate-400 focus:bg-slate-700 outline-none rounded-md focus:ring-2 focus:ring-cyan-400 transition-all"
                          aria-label={`Daily plan for ${bandNumber}-band`}
                        />
                    </div>

                    <div 
                      className={`h-10 border-b border-slate-700 flex items-center justify-center font-bold text-base md:text-lg bg-slate-700/60 rounded-sm ${isOverPlan ? 'animate-over-plan' : ''}`}
                      style={summaryStyle}
                      aria-label={`Total for ${bandNumber}-band`}
                    >
                      {totalFaktForBand > 0 ? totalFaktForBand.toFixed(1) : ''}
                    </div>

                    {hours.map((hour, hourIndex) => {
                      const dataPoint = data.data.find(d => d.hour === hour && d.band === bandNumber);
                      const actualValue = dataPoint ? dataPoint.value : '';
                      const style = getCellDynamicStyle(hourlyPlanValue.toString(), actualValue);
                      const isEditing = editingCell?.hour === hour && editingCell?.band === bandNumber;
                      
                      return (
                        <div key={`cell-${hour}-${bandNumber}`} className="flex-1 border-t border-slate-700/70 flex flex-col p-0.5">
                          <input
                            type="text"
                            value={actualValue}
                            onChange={(e) => onDataChange(hour, bandNumber, e.target.value)}
                            onBlur={() => setEditingCell(null)}
                            onDoubleClick={() => setEditingCell({ hour, band: bandNumber })}
                            placeholder=""
                            readOnly={!isEditing}
                            className={`w-full h-full bg-transparent text-center text-sm md:text-base placeholder-slate-600 outline-none transition-all duration-200 rounded-md focus:ring-2 focus:ring-cyan-500 ${!isEditing ? 'cursor-pointer' : 'cursor-text bg-slate-700/50'}`}
                            style={style}
                            aria-label={`Data for ${timeLabels[hourIndex]}, ${bandNumber}-band`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )
              })}
            </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(Timeline);
