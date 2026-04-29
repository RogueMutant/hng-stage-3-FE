/**
 * Calculate the current streak for a habit
 * Deduplicates, sorts dates, checks TODAY first, then counts backwards consecutively
 */
function toUtcDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getToday(): string {
  return formatDate(new Date());
}

export function calculateCurrentStreak(completions: string[], today = getToday()): number {
  if (!completions.length) {
    return 0;
  }

  const uniqueDates = Array.from(new Set(completions))
    .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
    .sort();
  const completedDates = new Set(uniqueDates);

  if (!completedDates.has(today)) {
    return 0;
  }

  let streak = 0;
  const cursor = toUtcDate(today);

  while (completedDates.has(formatDate(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

export const calculateStreak = calculateCurrentStreak;
