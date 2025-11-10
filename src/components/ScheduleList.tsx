import { getBeverageById } from '../lib/beverages';
import { formatBac } from '../lib/format';
import { formatClockTime, formatRelativeTime } from '../lib/datetime';
import type { DrinkEvent } from '../lib/types';

interface ScheduleListProps {
  events: DrinkEvent[];
  onLogEvent?: (event: DrinkEvent) => void;
}

export function ScheduleList({ events, onLogEvent }: ScheduleListProps) {
  if (!events.length) {
    return (
      <section className="panel">
        <p>No schedule yet. Enter your info to generate reminders.</p>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Upcoming drinks</p>
          <h2>Your next reminders</h2>
        </div>
      </div>
      <ul className="schedule-list">
        {events.map((event) => {
          const beverage = getBeverageById(event.beverageId);
          return (
            <li key={event.id} className="schedule-item">
              <div>
                <p className="schedule-time">{formatClockTime(event.at)}</p>
                <p className="schedule-relative">{formatRelativeTime(event.at)}</p>
              </div>
              <div className="schedule-details">
                <p className="schedule-title">{beverage.name}</p>
                <p className="schedule-note">Target BAC ≈ {formatBac(event.bacEstimate)}</p>
              </div>
              {onLogEvent && (
                <button type="button" className="secondary" onClick={() => onLogEvent(event)}>
                  Log now
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
