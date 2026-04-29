import { beforeEach, describe, expect, it } from 'vitest';
import { login, logout, signup, getCurrentSession, isLoggedIn } from '@/lib/auth';
import {
  clearAllData,
  getAllHabits,
  getAllUsers,
  getHabitById,
  getHabitsByUserId,
  getSession,
  getUserByEmail,
  saveHabit,
  saveSession,
  saveUser,
} from '@/lib/storage';
import {
  addCompletion,
  createHabit,
  isCompletedOnDate,
  removeCompletion,
  toggleCompletion,
  updateHabit,
} from '@/lib/habits';
import { calculateStreak } from '@/lib/streaks';
import { validateEmail, validateName, validatePassword } from '@/lib/validators';
import type { Habit, User } from '@/types';

describe('supporting library behavior', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stores users, sessions, and habits through localStorage helpers', () => {
    const user: User = {
      id: 'user-1',
      email: 'user@example.com',
      password: 'secret',
      createdAt: '2026-04-29T00:00:00.000Z',
    };
    const habit: Habit = {
      id: 'habit-1',
      userId: 'user-1',
      name: 'Drink Water',
      description: '',
      frequency: 'daily',
      createdAt: '2026-04-29T00:00:00.000Z',
      completions: [],
    };

    saveUser(user);
    saveUser({ ...user, password: 'updated' });
    saveSession({ userId: user.id, email: user.email });
    saveHabit(habit);
    saveHabit({ ...habit, description: 'Eight cups' });

    expect(getAllUsers()).toEqual([{ ...user, password: 'updated' }]);
    expect(getUserByEmail(user.email)).toEqual({ ...user, password: 'updated' });
    expect(getSession()).toEqual({ userId: user.id, email: user.email });
    expect(getAllHabits()).toHaveLength(1);
    expect(getHabitById('habit-1')?.description).toBe('Eight cups');
    expect(getHabitsByUserId('user-1')).toHaveLength(1);

    clearAllData();
    expect(getAllUsers()).toEqual([]);
    expect(getSession()).toBeNull();
    expect(getAllHabits()).toEqual([]);
  });

  it('handles invalid stored JSON safely', () => {
    localStorage.setItem('habit-tracker-users', '{');
    localStorage.setItem('habit-tracker-session', '{');
    localStorage.setItem('habit-tracker-habits', '{');

    expect(getAllUsers()).toEqual([]);
    expect(getSession()).toBeNull();
    expect(getAllHabits()).toEqual([]);
  });

  it('signs up, rejects duplicates, logs in, and logs out', () => {
    expect(signup({ email: 'bad-email', password: 'secret' }).error).toBe('Invalid email format');
    expect(signup({ email: 'user@example.com', password: '' }).error).toBe('Password is required');

    const created = signup({ email: 'user@example.com', password: 'secret' });
    expect(created.success).toBe(true);
    expect(getCurrentSession()).toEqual({
      userId: created.user?.id,
      email: 'user@example.com',
    });
    expect(isLoggedIn()).toBe(true);
    expect(signup({ email: 'user@example.com', password: 'secret' }).error).toBe('User already exists');
    expect(login({ email: 'user@example.com', password: 'wrong' }).error).toBe('Invalid email or password');
    expect(login({ email: 'missing@example.com', password: 'secret' }).error).toBe('Invalid email or password');
    expect(login({ email: 'user@example.com', password: 'secret' }).success).toBe(true);

    logout();
    expect(getCurrentSession()).toBeNull();
    expect(isLoggedIn()).toBe(false);
  });

  it('returns null for sessions that do not match an existing user', () => {
    saveSession({ userId: 'missing', email: 'missing@example.com' });

    expect(getCurrentSession()).toBeNull();
  });

  it('validates email, password, and display name helpers', () => {
    expect(validateEmail('  user@example.com  ')).toEqual({
      valid: true,
      value: 'user@example.com',
      error: null,
    });
    expect(validateEmail('')).toMatchObject({ valid: false, error: 'Email is required' });
    expect(validateEmail('invalid')).toMatchObject({ valid: false, error: 'Invalid email format' });
    expect(validatePassword('')).toMatchObject({ valid: false, error: 'Password is required' });
    expect(validatePassword('x')).toEqual({ valid: true, value: 'x', error: null });
    expect(validateName('')).toMatchObject({ valid: false, error: 'Name is required' });
    expect(validateName('A')).toMatchObject({ valid: false, error: 'Name must be at least 2 characters' });
    expect(validateName('  Ada  ')).toEqual({ valid: true, value: 'Ada', error: null });
  });

  it('creates, updates, completes, and uncompletes habits immutably', () => {
    const habit = createHabit('Drink Water', 'user-1', { description: 'Eight cups' });
    const updated = updateHabit(habit, { name: 'Read Books', description: 'Twenty pages' });
    const completed = addCompletion(updated, '2026/04/29');
    const duplicate = addCompletion(completed, '2026-04-29');
    const removed = removeCompletion(duplicate, '2026-04-29');

    expect(habit.name).toBe('Drink Water');
    expect(updated).toMatchObject({
      id: habit.id,
      userId: habit.userId,
      name: 'Read Books',
      description: 'Twenty pages',
      frequency: 'daily',
      completions: [],
      createdAt: habit.createdAt,
    });
    expect(duplicate.completions).toEqual(['2026-04-29']);
    expect(isCompletedOnDate(duplicate, '2026-04-29')).toBe(true);
    expect(removed.completions).toEqual([]);
    expect(toggleCompletion(removed, '2026-04-29').completions).toEqual(['2026-04-29']);
    expect(toggleCompletion(duplicate, '2026-04-29').completions).toEqual([]);
    expect(addCompletion(habit, 'invalid-date').completions).toEqual(['invalid-date']);
  });

  it('keeps the calculateStreak compatibility export', () => {
    expect(calculateStreak(['2026-04-29'], '2026-04-29')).toBe(1);
  });
});
