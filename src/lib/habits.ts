import type { Habit } from '@/types';

/**
 * Normalize a date string to YYYY-MM-DD format (local timezone)
 */
function normalizeDateString(date: string): string {
  // If it's already in YYYY-MM-DD format, return as-is
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }

  // Parse the date
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) {
    return date; // Return as-is if invalid
  }

  // Get local date components
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Create a new habit
 */
export function createHabit(
  name: string,
  userId: string,
  options?: { description?: string }
): Habit {
  const id = crypto.randomUUID?.() || `habit-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return {
    id,
    userId,
    name,
    description: options?.description || '',
    frequency: 'daily',
    completions: [],
    createdAt: new Date().toISOString(),
  };
}

/**
 * Update a habit (immutably)
 * Cannot change: id, userId, createdAt, completions
 */
export function updateHabit(
  habit: Habit,
  updates: { name?: string; description?: string }
): Habit {
  return {
    ...habit,
    name: updates.name !== undefined ? updates.name : habit.name,
    description: updates.description !== undefined ? updates.description : habit.description,
    frequency: 'daily',
  };
}

/**
 * Add a completion date to a habit (immutably)
 * Prevents duplicate dates for the same day
 */
export function addCompletion(habit: Habit, date: string): Habit {
  const normalizedDate = normalizeDateString(date);

  // Check if this date already exists
  const dateExists = habit.completions.some(d => normalizeDateString(d) === normalizedDate);

  if (dateExists) {
    return habit;
  }

  return {
    ...habit,
    completions: [...habit.completions, normalizedDate],
  };
}

/**
 * Remove a completion date from a habit (immutably)
 */
export function removeCompletion(habit: Habit, date: string): Habit {
  const normalizedDate = normalizeDateString(date);

  return {
    ...habit,
    completions: habit.completions.filter(d => normalizeDateString(d) !== normalizedDate),
  };
}

/**
 * Check if a habit is completed on a specific date
 */
export function isCompletedOnDate(habit: Habit, date: string): boolean {
  const normalizedDate = normalizeDateString(date);

  return habit.completions.some(d => normalizeDateString(d) === normalizedDate);
}

/**
 * Toggle completion for a habit on a specific date
 */
export function toggleCompletion(habit: Habit, date: string): Habit {
  if (isCompletedOnDate(habit, date)) {
    return removeCompletion(habit, date);
  }
  return addCompletion(habit, date);
}

export function toggleHabitCompletion(habit: Habit, date: string): Habit {
  const normalizedDate = normalizeDateString(date);
  const completions = Array.from(new Set(habit.completions.map(normalizeDateString)));

  return {
    ...habit,
    completions: completions.includes(normalizedDate)
      ? completions.filter((completion) => completion !== normalizedDate)
      : [...completions, normalizedDate],
  };
}
