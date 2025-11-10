import { useEffect, useMemo, useState } from 'react';
import { ProfileForm } from './components/ProfileForm';
import { ScheduleList } from './components/ScheduleList';
import { StatusPanel } from './components/StatusPanel';
import { WarningList } from './components/WarningList';
import { NotificationPanel } from './components/NotificationPanel';
import { DrinkLogPanel } from './components/DrinkLogPanel';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { DEFAULT_BEVERAGE_ID } from './lib/beverages';
import { calcBacIncrease, computeSchedule, estimateBacAt, findNextEvent } from './lib/bac';
import { createId } from './lib/id';
import type { DrinkEvent, UserProfile } from './lib/types';

const STORAGE_KEY = 'staytipsy:profile';
const LOG_STORAGE_KEY = 'staytipsy:log';

export default function App() {
  const [profile, setProfile] = useLocalStorageState<UserProfile | null>(STORAGE_KEY, null);
  const [loggedEvents, setLoggedEvents] = useLocalStorageState<DrinkEvent[]>(LOG_STORAGE_KEY, []);
  const [now, setNow] = useState(() => new Date());
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') {
      return 'unsupported';
    }
    return Notification.permission;
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const sortedLog = useMemo(() => {
    return [...loggedEvents].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  }, [loggedEvents]);

  const currentBac = useMemo(() => {
    if (!profile) {
      return 0;
    }
    return estimateBacAt(profile, sortedLog, now);
  }, [profile, sortedLog, now]);

  const schedule = useMemo(() => {
    if (!profile) {
      return null;
    }
    return computeSchedule(profile, { horizonHours: 4, buffer: 0.005, startTime: now, startBac: currentBac });
  }, [profile, currentBac, now]);

  const plannedCount = useMemo(() => {
    if (!schedule) {
      return 0;
    }
    const nowMs = now.getTime();
    return schedule.events.filter((event) => new Date(event.at).getTime() > nowMs).length;
  }, [schedule, now]);

  const nextEvent = useMemo(() => {
    if (!schedule) {
      return undefined;
    }
    return findNextEvent(schedule.events, now);
  }, [schedule, now]);

  const handleProfileSubmit = (nextProfile: UserProfile) => {
    setProfile(nextProfile);
    setNow(new Date());
  };

  const handleReset = () => {
    if (!profile) {
      setLoggedEvents([]);
      return;
    }
    const preservedProfile: UserProfile = {
      ...profile,
      sessionStartIso: new Date().toISOString()
    };
    setProfile(preservedProfile);
    setLoggedEvents([]);
  };

  const handleLogDrink = (beverageId?: string, atDate?: Date) => {
    if (!profile) {
      return;
    }
    const beverage = beverageId ?? profile.beverageId;
    const eventDate = atDate ?? new Date();
    const timestamp = eventDate.toISOString();
    const beforeBac = estimateBacAt(profile, sortedLog, eventDate);
    const nextEvent: DrinkEvent = {
      id: createId('log'),
      at: timestamp,
      beverageId: beverage,
      bacEstimate: beforeBac + calcBacIncrease(profile, beverage),
      source: 'logged'
    };
    setLoggedEvents((prev) => {
      const updated = [...prev, nextEvent];
      return updated.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
    });
    setNow(new Date(eventDate));
  };

  const handleLogFromSchedule = (event: DrinkEvent) => {
    handleLogDrink(event.beverageId);
  };

  const handleClearLog = () => setLoggedEvents([]);

  const handleRequestPermission = () => {
    if (typeof Notification === 'undefined') {
      setPermission('unsupported');
      return;
    }

    Notification.requestPermission().then(setPermission);
  };


  useEffect(() => {
    if (!profile || !schedule || permission !== 'granted') {
      return;
    }
    if (typeof window === 'undefined' || typeof Notification === 'undefined') {
      return;
    }

    const futureEvents = schedule.events.filter((event) => new Date(event.at).getTime() > Date.now());
    const timers = futureEvents.slice(0, 4).map((event) => {
      const delay = new Date(event.at).getTime() - Date.now();
      if (delay <= 0 || delay > 4 * 60 * 60 * 1000) {
        return null;
      }
      const timerId = window.setTimeout(() => {
        new Notification('StayTipsy reminder', {
          body: `Time for ${profile.targetBac.toFixed(3)} BAC upkeep. Enjoy your next drink!`
        });
      }, delay);
      return timerId;
    });

    return () => {
      timers.forEach((id) => {
        if (id) {
          window.clearTimeout(id);
        }
      });
    };
  }, [permission, profile, schedule]);

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">StayTipsy</p>
          <h1>Hold your ideal buzz responsibly</h1>
          <p>
            Plan each drink, understand your estimated BAC, and get gentle reminders so you can stay safe and in control.
          </p>
        </div>
      </header>

      <main className="layout">
        <div className="column">
          <ProfileForm value={profile} onSubmit={handleProfileSubmit} onReset={handleReset} />
          {profile && (
            <>
              <StatusPanel
                profile={profile}
                currentBac={currentBac}
                nextEvent={nextEvent}
                plannedCount={plannedCount}
                loggedCount={loggedEvents.length}
              />
              {schedule && <WarningList warnings={schedule.warnings} />}
              <DrinkLogPanel
                events={sortedLog}
                defaultBeverageId={profile.beverageId}
                onLog={handleLogDrink}
                onClear={handleClearLog}
              />
            </>
          )}
        </div>
        <div className="column">
          {schedule ? (
            <ScheduleList events={schedule.events} onLogEvent={handleLogFromSchedule} />
          ) : (
            <ScheduleList events={[]} />
          )}
          {profile && <NotificationPanel permission={permission} onRequest={handleRequestPermission} />}
        </div>
      </main>
    </div>
  );
}
