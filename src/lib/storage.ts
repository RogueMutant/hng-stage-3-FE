import type { User, Session, Habit } from '@/types';

// Storage keys (EXACT - do not change)
const USERS_KEY = 'habit-tracker-users';
const SESSION_KEY = 'habit-tracker-session';
const HABITS_KEY = 'habit-tracker-habits';

/**
 * Storage layer for localStorage operations
 * Always read → modify → write back
 * Never mutate in place
 * Always JSON parse/stringify safely
 */

// Users
export function getAllUsers(): User[] {
  try {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getUserByEmail(email: string): User | null {
  const users = getAllUsers();
  return users.find((user) => user.email === email) || null;
}

export function saveUser(user: User): void {
  const users = getAllUsers();
  const existingIndex = users.findIndex((storedUser) => storedUser.id === user.id);

  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Session
export function getSession(): Session | null {
  try {
    const data = localStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// Habits
export function getAllHabits(): Habit[] {
  try {
    const data = localStorage.getItem(HABITS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getHabitsByUserId(userId: string): Habit[] {
  const habits = getAllHabits();
  return habits.filter((habit) => habit.userId === userId);
}

export function getHabitById(habitId: string): Habit | null {
  const habits = getAllHabits();
  return habits.find((habit) => habit.id === habitId) || null;
}

export function saveHabit(habit: Habit): void {
  const habits = getAllHabits();
  const existingIndex = habits.findIndex((storedHabit) => storedHabit.id === habit.id);

  if (existingIndex >= 0) {
    habits[existingIndex] = habit;
  } else {
    habits.push(habit);
  }

  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}

export function deleteHabit(habitId: string): void {
  const habits = getAllHabits();
  const filtered = habits.filter((habit) => habit.id !== habitId);
  localStorage.setItem(HABITS_KEY, JSON.stringify(filtered));
}

export function clearAllData(): void {
  localStorage.removeItem(USERS_KEY);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(HABITS_KEY);
}
