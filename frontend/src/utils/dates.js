export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date, amount) {
  const d = startOfDay(date);
  d.setDate(d.getDate() + amount);
  return d;
}

export function startOfWeek(date, weekStartsOn = 1) {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = (day - weekStartsOn + 7) % 7;
  return addDays(d, -diff);
}

export function endOfWeek(date, weekStartsOn = 1) {
  return addDays(startOfWeek(date, weekStartsOn), 6);
}

export function startOfMonth(date) {
  const d = startOfDay(date);
  d.setDate(1);
  return d;
}

export function endOfMonth(date) {
  return addDays(startOfMonth(addMonths(date, 1)), -1);
}

export function addMonths(date, amount) {
  const d = startOfDay(date);
  d.setMonth(d.getMonth() + amount);
  return d;
}

export function sameDay(a, b) {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isBefore(a, b) {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

export function isAfter(a, b) {
  return startOfDay(a).getTime() > startOfDay(b).getTime();
}

export function isWithinRange(date, start, end) {
  if (!start || !end) return false;
  const t = startOfDay(date).getTime();
  return t >= startOfDay(start).getTime() && t <= startOfDay(end).getTime();
}

export function toIsoDate(date) {
  if (!date) return '';
  const d = startOfDay(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseIsoDate(value) {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : startOfDay(date);
}

export function formatDisplayDate(date) {
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return toIsoDate(date);
  }
}

export function formatMonthYear(date) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      month: 'short',
      year: 'numeric',
    })
      .format(date)
      .toUpperCase();
  } catch {
    return '';
  }
}

export function daysInMonthGrid(monthDate, weekStartsOn = 1) {
  const first = startOfMonth(monthDate);
  const gridStart = startOfWeek(first, weekStartsOn);
  const days = [];
  for (let i = 0; i < 42; i += 1) {
    days.push(addDays(gridStart, i));
  }
  return days;
}

export function getPresetRange(id, today = startOfDay(new Date())) {
  switch (id) {
    case 'today':
      return { start: today, end: today };
    case 'tomorrow': {
      const next = addDays(today, 1);
      return { start: next, end: next };
    }
    case 'next-7':
      return { start: today, end: addDays(today, 6) };
    case 'this-week':
      return { start: today, end: endOfWeek(today) };
    case 'next-14':
      return { start: today, end: addDays(today, 13) };
    case 'this-month':
      return { start: today, end: endOfMonth(today) };
    case 'next-30':
      return { start: today, end: addDays(today, 29) };
    case 'next-month': {
      const next = addMonths(startOfMonth(today), 1);
      return { start: next, end: endOfMonth(next) };
    }
    case 'all-time':
      return { start: null, end: null };
    default:
      return null;
  }
}
