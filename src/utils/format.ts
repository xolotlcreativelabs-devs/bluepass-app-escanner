const MONTHS = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

const pad = (value: number) => String(value).padStart(2, '0');

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const isToday = (timestamp: number) =>
  sameDay(new Date(timestamp), new Date());

/** "19:14 hrs" */
export function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  return `${pad(date.getHours())}:${pad(date.getMinutes())} hrs`;
}

/** "20:14:08 hrs" */
export function formatTimeWithSeconds(timestamp: number) {
  const date = new Date(timestamp);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )} hrs`;
}

/** "Hoy, 14 Nov • 19:00 hrs" o "22 Nov • 14:00 hrs" */
export function formatEventDate(timestamp: number) {
  const date = new Date(timestamp);
  const day = `${pad(date.getDate())} ${MONTHS[date.getMonth()]}`;
  const time = formatTime(timestamp);
  return isToday(timestamp) ? `Hoy, ${day} • ${time}` : `${day} • ${time}`;
}

/** 1428 → "1,428" */
export function formatCount(value: number) {
  return String(Math.max(0, Math.round(value))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ',',
  );
}
