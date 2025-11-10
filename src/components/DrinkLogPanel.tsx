import { useEffect, useMemo, useState } from 'react';
import { BEVERAGE_PRESETS, getBeverageById } from '../lib/beverages';
import { formatClockTime } from '../lib/datetime';
import { formatBac } from '../lib/format';
import type { DrinkEvent } from '../lib/types';

interface DrinkLogPanelProps {
  events: DrinkEvent[];
  defaultBeverageId: string;
  onLog: (beverageId: string) => void;
  onClear?: () => void;
}

export function DrinkLogPanel({ events, defaultBeverageId, onLog, onClear }: DrinkLogPanelProps) {
  const [selectedBeverage, setSelectedBeverage] = useState(defaultBeverageId);

  useEffect(() => {
    setSelectedBeverage(defaultBeverageId);
  }, [defaultBeverageId]);

  const recentEvents = useMemo(() => {
    return [...events]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 5);
  }, [events]);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Drink log</p>
          <h2>Track the real sips</h2>
        </div>
        {events.length > 0 && onClear && (
          <button type="button" className="text-button" onClick={onClear}>
            Clear
          </button>
        )}
      </div>

      <div className="log-controls">
        <label>
          <span>Beverage</span>
          <select value={selectedBeverage} onChange={(event) => setSelectedBeverage(event.target.value)}>
            {BEVERAGE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="primary" onClick={() => onLog(selectedBeverage)}>
          Log drink now
        </button>
      </div>

      {recentEvents.length === 0 ? (
        <p className="hint">No drinks logged yet. Record each drink to keep estimates accurate.</p>
      ) : (
        <ul className="log-list">
          {recentEvents.map((event) => {
            const beverage = getBeverageById(event.beverageId);
            return (
              <li key={event.id} className="log-item">
                <p className="log-time">{formatClockTime(event.at)}</p>
                <div>
                  <p className="log-title">{beverage.name}</p>
                  <p className="log-note">BAC ≈ {formatBac(event.bacEstimate)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
