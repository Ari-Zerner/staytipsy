export type Sex = 'female' | 'male';

export interface BeveragePreset {
  id: string;
  name: string;
  volumeMl: number;
  abv: number; // expressed as 0-1
  description: string;
}

export interface UserProfile {
  weightLbs: number;
  sex: Sex;
  targetBac: number;
  sessionStartIso: string;
  beverageId: string;
}

export type DrinkEventSource = 'planned' | 'logged';

export interface DrinkEvent {
  id: string;
  at: string; // ISO timestamp
  bacEstimate: number;
  beverageId: string;
  source?: DrinkEventSource;
}

export interface TimelinePoint {
  at: string;
  bac: number;
}

export interface ScheduleResult {
  events: DrinkEvent[];
  timeline: TimelinePoint[];
  warnings: string[];
}
