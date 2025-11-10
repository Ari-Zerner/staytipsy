export function toLocalDateInputValue(date: Date): string {
  const tzOffset = date.getTimezoneOffset() * 60000;
  const local = new Date(date.getTime() - tzOffset);
  return local.toISOString().slice(0, 16);
}

export function fromLocalDateInput(value: string): string {
  if (!value) {
    return new Date().toISOString();
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }
  return date.toISOString();
}

export function formatClockTime(dateIso: string): string {
  const formatter = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit'
  });
  return formatter.format(new Date(dateIso));
}

export function formatRelativeTime(targetIso: string): string {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diffMinutes = Math.round((target - now) / 60000);

  if (diffMinutes <= 0) {
    return 'now';
  }
  if (diffMinutes < 60) {
    return `in ${diffMinutes} min`;
  }

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  return minutes === 0 ? `in ${hours} hr` : `in ${hours} hr ${minutes} min`;
}
