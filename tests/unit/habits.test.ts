import { describe, expect, it } from 'vitest';
import { toggleHabitCompletion } from '@/lib/habits';
import type { Habit } from '@/types/habit';

const habit: Habit = {
  id: 'habit-1',
  userId: 'user-1',
  name: 'Drink Water',
  description: '',
  frequency: 'daily',
  createdAt: '2026-04-29T00:00:00.000Z',
  completions: [],
};

describe('toggleHabitCompletion', () => {
  it('adds a completion date when the date is not present', () => {
    expect(toggleHabitCompletion(habit, '2026-04-29').completions).toEqual(['2026-04-29']);
  });

  it('removes a completion date when the date already exists', () => {
    const completed = { ...habit, completions: ['2026-04-29'] };
    expect(toggleHabitCompletion(completed, '2026-04-29').completions).toEqual([]);
  });

  it('does not mutate the original habit object', () => {
    const completed = { ...habit, completions: ['2026-04-29'] };
    toggleHabitCompletion(completed, '2026-04-29');
    expect(completed.completions).toEqual(['2026-04-29']);
  });

  it('does not return duplicate completion dates', () => {
    const completed = { ...habit, completions: ['2026-04-29', '2026-04-29'] };
    expect(toggleHabitCompletion(completed, '2026-04-28').completions).toEqual([
      '2026-04-29',
      '2026-04-28',
    ]);
  });
});
