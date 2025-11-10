import { FormEvent, useEffect, useState } from 'react';
import { BEVERAGE_PRESETS, DEFAULT_BEVERAGE_ID } from '../lib/beverages';
import { fromLocalDateInput, toLocalDateInputValue } from '../lib/datetime';
import type { Sex, UserProfile } from '../lib/types';

interface ProfileFormProps {
  value: UserProfile | null;
  onSubmit: (profile: UserProfile) => void;
  onReset?: () => void;
}

const WEIGHT_MIN = 80;
const WEIGHT_MAX = 400;
const TARGET_MIN = 0.02;
const TARGET_MAX = 0.12;

interface DraftProfile {
  weightLbs: string;
  sex: Sex;
  targetBac: number;
  beverageId: string;
  sessionStartLocal: string;
}

export function ProfileForm({ value, onSubmit, onReset }: ProfileFormProps) {
  const [draft, setDraft] = useState<DraftProfile>(() => ({
    weightLbs: value?.weightLbs.toString() ?? '180',
    sex: value?.sex ?? 'male',
    targetBac: value?.targetBac ?? 0.06,
    beverageId: value?.beverageId ?? DEFAULT_BEVERAGE_ID,
    sessionStartLocal: toLocalDateInputValue(value ? new Date(value.sessionStartIso) : new Date())
  }));

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setDraft({
        weightLbs: '180',
        sex: 'male',
        targetBac: 0.06,
        beverageId: DEFAULT_BEVERAGE_ID,
        sessionStartLocal: toLocalDateInputValue(new Date())
      });
      return;
    }
    setDraft({
      weightLbs: value.weightLbs.toString(),
      sex: value.sex,
      targetBac: value.targetBac,
      beverageId: value.beverageId,
      sessionStartLocal: toLocalDateInputValue(new Date(value.sessionStartIso))
    });
  }, [value]);

  const updateDraft = (updates: Partial<DraftProfile>) => {
    setDraft((prev) => ({ ...prev, ...updates }));
  };

  const setSessionStartNow = () => {
    updateDraft({ sessionStartLocal: toLocalDateInputValue(new Date()) });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const weight = Number(draft.weightLbs);
    if (Number.isNaN(weight) || weight < WEIGHT_MIN || weight > WEIGHT_MAX) {
      setError(`Weight must be between ${WEIGHT_MIN} lbs and ${WEIGHT_MAX} lbs.`);
      return;
    }

    const target = Number(draft.targetBac);
    if (target < TARGET_MIN || target > TARGET_MAX) {
      setError(`Target BAC must be between ${TARGET_MIN.toFixed(2)} and ${TARGET_MAX.toFixed(2)}.`);
      return;
    }

    const nextProfile: UserProfile = {
      weightLbs: Math.round(weight),
      sex: draft.sex,
      targetBac: Number(target.toFixed(3)),
      beverageId: draft.beverageId,
      sessionStartIso: fromLocalDateInput(draft.sessionStartLocal)
    };

    setError(null);
    onSubmit(nextProfile);
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-header">
        <div>
          <p className="eyebrow">Session setup</p>
          <h2>Tell us about you</h2>
        </div>
        {value && (
          <button type="button" className="text-button" onClick={onReset}>
            Reset session
          </button>
        )}
      </div>

      <div className="form-grid">
        <label>
          <span>Weight (lbs)</span>
          <input
            type="number"
            min={WEIGHT_MIN}
            max={WEIGHT_MAX}
            step="1"
            value={draft.weightLbs}
            onChange={(event) => updateDraft({ weightLbs: event.target.value })}
            required
          />
        </label>

        <fieldset>
          <legend>Sex</legend>
          <div className="segmented">
            {(['female', 'male'] as Sex[]).map((option) => (
              <label key={option} className={draft.sex === option ? 'active' : ''}>
                <input
                  type="radio"
                  name="sex"
                  value={option}
                  checked={draft.sex === option}
                  onChange={() => updateDraft({ sex: option })}
                />
                <span className="label-text">{option === 'female' ? 'Female' : 'Male'}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label>
          <span>Target BAC ({draft.targetBac.toFixed(3)})</span>
          <input
            type="range"
            min={TARGET_MIN}
            max={TARGET_MAX}
            step="0.005"
            value={draft.targetBac}
            onChange={(event) => updateDraft({ targetBac: parseFloat(event.target.value) })}
          />
          <div className="hint">Keep targets between 0.04 and 0.08 for safer planning.</div>
        </label>

        <label>
          <span>Preferred drink</span>
          <select value={draft.beverageId} onChange={(event) => updateDraft({ beverageId: event.target.value })}>
            {BEVERAGE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
          <div className="hint">
            {BEVERAGE_PRESETS.find((preset) => preset.id === draft.beverageId)?.description}
          </div>
        </label>

        <label>
          <div className="label-with-action">
            <span>Session start</span>
            <button type="button" className="text-button" onClick={setSessionStartNow}>
              Set to now
            </button>
          </div>
          <input
            type="datetime-local"
            value={draft.sessionStartLocal}
            onChange={(event) => updateDraft({ sessionStartLocal: event.target.value })}
            required
          />
        </label>
      </div>

      {error && <p className="error-text">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="primary">
          Save schedule
        </button>
        <p className="disclaimer">StayTipsy is an estimate only. Stop drinking if you feel unwell.</p>
      </div>
    </form>
  );
}
