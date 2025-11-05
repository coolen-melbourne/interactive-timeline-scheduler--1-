export interface HourlyDataPoint {
  hour: number; // e.g., 8 for 08:00, 9 for 09:00
  band: number; // 1-5
  value: string; // The data entered by the user
}

export interface DailyPlanDataPoint {
  band: number;
  text: string;
}

export interface TimelineData {
  id: number;
  name: string;
  sanaDan: string;
  sanaGacha: string;
  data: HourlyDataPoint[];
  plans: DailyPlanDataPoint[];
  bands: number;
}