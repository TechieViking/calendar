export function createCalendar(year: number, month: number) {
  const date = new Date(year, month, 1);

  const days: (number | null)[] = [];

  const firstDay = date.getDay(); // 0 = Sunday

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  while (date.getMonth() === month) {
    days.push(date.getDate());
    date.setDate(date.getDate() + 1);
  }

  return days;
}