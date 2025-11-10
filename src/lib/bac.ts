import { DEFAULT_BEVERAGE_ID, getBeverageById } from './beverages';
import { createId } from './id';
import type { DrinkEvent, ScheduleResult, TimelinePoint, UserProfile } from './types';

const METABOLISM_PER_HOUR = 0.015;
export const MAX_BAC = 0.2;
const ML_TO_FL_OZ = 0.033814;

export function widmarkFactor(sex: UserProfile['sex']): number {
  return sex === 'female' ? 0.55 : 0.68;
}

export function alcoholOunces(volumeMl: number, abv: number): number {
  return volumeMl * ML_TO_FL_OZ * abv;
}

function bacFromOunces(ounces: number, weightLbs: number, factor: number): number {
  return (ounces * 5.14) / (weightLbs * factor);
}

export function calcBacIncrease(profile: UserProfile, beverageId?: string): number {
  const beverage = getBeverageById(beverageId ?? profile.beverageId ?? DEFAULT_BEVERAGE_ID);
  const ounces = alcoholOunces(beverage.volumeMl, beverage.abv);
  return bacFromOunces(ounces, profile.weightLbs, widmarkFactor(profile.sex));
}

export function computeSchedule(
  profile: UserProfile,
  options?: { horizonHours?: number; buffer?: number; maxEvents?: number; startTime?: Date; startBac?: number }
): ScheduleResult {
  const beverage = getBeverageById(profile.beverageId);
  const startSeed = options?.startTime ?? new Date(profile.sessionStartIso || new Date().toISOString());
  const normalizedStart = Number.isNaN(startSeed.getTime()) ? new Date() : startSeed;
  const startMs = normalizedStart.getTime();
  const horizonMs = (options?.horizonHours ?? 4) * 60 * 60 * 1000;
  const buffer = options?.buffer ?? 0.005; // ~0.005 BAC wiggle room
  const maxEvents = options?.maxEvents ?? 12;
  const metabolismPerMinute = METABOLISM_PER_HOUR / 60;
  const bacPerDrink = calcBacIncrease(profile);

  const events: DrinkEvent[] = [];
  const initialBac = Math.min(MAX_BAC, Math.max(0, options?.startBac ?? 0));
  const timeline: TimelinePoint[] = [{ at: new Date(startMs).toISOString(), bac: initialBac }];
  const warnings: string[] = [];

  if (profile.targetBac <= 0) {
    warnings.push('Target BAC must be greater than zero to generate a schedule.');
    return { events, timeline, warnings };
  }

  let cursorMs = startMs;
  let bac = initialBac;
  let safetyCounter = 0;

  while (cursorMs - startMs < horizonMs) {
    if (events.length >= maxEvents) {
      warnings.push('Schedule truncated for safety (max 12 drinks). Lower the target BAC to reduce intake.');
      break;
    }

    safetyCounter += 1;
    if (safetyCounter > 200) {
      warnings.push('Unable to find a stable schedule with the selected values.');
      break;
    }

    if (bac < profile.targetBac - buffer) {
      bac = Math.min(MAX_BAC, bac + bacPerDrink);
      const at = new Date(cursorMs).toISOString();
      events.push({
        id: createId('drink'),
        at,
        bacEstimate: bac,
        beverageId: beverage.id,
        source: 'planned'
      });
      timeline.push({ at, bac });
      // Re-evaluate to see if another drink is needed immediately to reach the band.
      continue;
    }

    const delta = bac - (profile.targetBac - buffer);
    const minutesUntilNext = Math.max(15, delta / metabolismPerMinute);
    cursorMs += minutesUntilNext * 60 * 1000;
    bac = Math.max(0, bac - metabolismPerMinute * minutesUntilNext);
    timeline.push({ at: new Date(cursorMs).toISOString(), bac });
  }

  if (events.length === 0 && initialBac < profile.targetBac - buffer) {
    warnings.push('The selected beverage cannot raise BAC to the requested target. Choose a stronger drink or lower the target.');
  }

  return { events, timeline, warnings };
}

export function estimateBacAt(profile: UserProfile, events: DrinkEvent[], at: Date): number {
  const factor = widmarkFactor(profile.sex);
  const weight = profile.weightLbs;
  let estimate = 0;

  for (const event of events) {
    const eventTime = new Date(event.at);
    if (eventTime.getTime() > at.getTime()) {
      continue;
    }
    const elapsedHours = Math.max(0, (at.getTime() - eventTime.getTime()) / (60 * 60 * 1000));
    const beverage = getBeverageById(event.beverageId);
    const ounces = alcoholOunces(beverage.volumeMl, beverage.abv);
    const contribution = Math.max(0, bacFromOunces(ounces, weight, factor) - METABOLISM_PER_HOUR * elapsedHours);
    estimate += contribution;
  }

  return Math.max(0, estimate);
}

export function findNextEvent(events: DrinkEvent[], now: Date): DrinkEvent | undefined {
  return events.find((event) => new Date(event.at).getTime() > now.getTime());
}
