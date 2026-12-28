const time = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
const weekday = new Intl.DateTimeFormat(undefined, { weekday: "long" });
const shortDate = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
});
const fullDate = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Whole days between the given date and today. 0 is today, 1 is yesterday. */
function daysAgo(date: Date) {
  return Math.round((startOfDay(new Date()) - startOfDay(date)) / 86_400_000);
}

export const formatTime = (iso: string) => time.format(new Date(iso));

/** For the chat list: a time today, then a day name, then a date. */
export function formatListDate(iso: string) {
  const date = new Date(iso);
  const days = daysAgo(date);
  if (days <= 0) return time.format(date);
  if (days === 1) return "Yesterday";
  return days < 7 ? weekday.format(date) : shortDate.format(date);
}

/** For the separators between days in a thread. */
export function formatDay(iso: string) {
  const date = new Date(iso);
  const days = daysAgo(date);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return days < 7 ? weekday.format(date) : fullDate.format(date);
}

export function formatLastSeen(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 2) return "Last seen just now";
  if (minutes < 60) return `Last seen ${minutes} min ago`;
  const day = formatDay(iso);
  return day === "Today"
    ? `Last seen at ${formatTime(iso)}`
    : `Last seen ${day === "Yesterday" ? "yesterday" : day}`;
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
