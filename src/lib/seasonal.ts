export type ActiveHoliday = 'christmas' | 'newyear' | null;

export function getActiveHoliday(now: Date = new Date()): ActiveHoliday {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();

  // Dec 25 & Dec 26, 2026 only (auto-removes on Dec 27)
  if (year === 2026 && month === 11 && (day === 25 || day === 26)) {
    return 'christmas';
  }

  // Jan 1, 2027 only (auto-removes on Jan 2)
  if (year === 2027 && month === 0 && day === 1) {
    return 'newyear';
  }

  return null;
}
