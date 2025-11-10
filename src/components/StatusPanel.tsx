import { formatBac } from '../lib/format';
import { formatClockTime, formatRelativeTime } from '../lib/datetime';
import type { DrinkEvent, UserProfile } from '../lib/types';

interface StatusPanelProps {
  profile: UserProfile;
  currentBac: number;
  nextEvent?: DrinkEvent;
  plannedCount: number;
  loggedCount: number;
}

export function StatusPanel({ profile, currentBac, nextEvent, plannedCount, loggedCount }: StatusPanelProps) {
  return (
    <section className="panel status-panel">
      <div className="status-cards">
        <div className="status-card">
          <p className="eyebrow">Current BAC</p>
          <p className="status-value">{formatBac(currentBac)}</p>
          <p className="status-sub">Target {formatBac(profile.targetBac)}</p>
        </div>
        <div className="status-card">
          <p className="eyebrow">Next drink</p>
          {nextEvent ? (
            <>
              <p className="status-value">{formatClockTime(nextEvent.at)}</p>
              <p className="status-sub">{formatRelativeTime(nextEvent.at)}</p>
            </>
          ) : (
            <>
              <p className="status-value">—</p>
              <p className="status-sub">You are on pace</p>
            </>
          )}
        </div>
        <div className="status-card">
          <p className="eyebrow">Planned drinks</p>
          <p className="status-value">{plannedCount}</p>
          <p className="status-sub">over ~4 hours</p>
        </div>
        <div className="status-card">
          <p className="eyebrow">Logged drinks</p>
          <p className="status-value">{loggedCount}</p>
          <p className="status-sub">since session start</p>
        </div>
      </div>
      <p className="safety-callout">
        Stay mindful: hydration, food, and rest all affect BAC. Adjust or stop the plan whenever you feel it’s needed.
      </p>
    </section>
  );
}
