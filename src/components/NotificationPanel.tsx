interface NotificationPanelProps {
  permission: NotificationPermission | 'unsupported';
  onRequest: () => void;
}

export function NotificationPanel({ permission, onRequest }: NotificationPanelProps) {
  if (permission === 'unsupported') {
    return null;
  }

  const granted = permission === 'granted';

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Reminders</p>
          <h2>Browser notifications</h2>
        </div>
      </div>
      <p>
        {granted
          ? 'Notifications are enabled. Keep this tab open for on-time alerts.'
          : 'Enable desktop notifications so we can nudge you when it is time for the next drink.'}
      </p>
      {!granted && (
        <button type="button" className="secondary" onClick={onRequest}>
          Allow reminders
        </button>
      )}
    </section>
  );
}
