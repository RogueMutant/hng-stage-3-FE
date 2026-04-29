import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from '@/app/dashboard/page';
import type { Habit, User } from '@/types';

const router = vi.hoisted(() => ({
  push: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => router,
}));

const today = () => new Date().toISOString().slice(0, 10);

const user: User = {
  id: 'user-1',
  email: 'habit@example.com',
  password: 'secret',
  createdAt: '2026-04-29T00:00:00.000Z',
};

function seedSession(habits: Habit[] = []) {
  localStorage.setItem('habit-tracker-users', JSON.stringify([user]));
  localStorage.setItem(
    'habit-tracker-session',
    JSON.stringify({
      userId: user.id,
      email: user.email,
    }),
  );
  localStorage.setItem('habit-tracker-habits', JSON.stringify(habits));
}

describe('habit form', () => {
  beforeEach(() => {
    localStorage.clear();
    router.push.mockClear();
  });

  it('shows a validation error when habit name is empty', async () => {
    seedSession();
    const actor = userEvent.setup();
    render(<DashboardPage />);

    await screen.findByTestId('empty-state');
    await actor.click(screen.getByTestId('create-habit-button'));
    await actor.click(screen.getByTestId('habit-save-button'));

    expect(screen.getByText('Habit name is required')).toBeInTheDocument();
  });

  it('creates a new habit and renders it in the list', async () => {
    seedSession();
    const actor = userEvent.setup();
    render(<DashboardPage />);

    await screen.findByTestId('empty-state');
    await actor.click(screen.getByTestId('create-habit-button'));
    await actor.type(screen.getByTestId('habit-name-input'), 'Drink Water');
    await actor.type(screen.getByTestId('habit-description-input'), 'Eight cups');
    await actor.click(screen.getByTestId('habit-save-button'));

    expect(await screen.findByTestId('habit-card-drink-water')).toHaveTextContent('Eight cups');
    expect(JSON.parse(localStorage.getItem('habit-tracker-habits') ?? '[]')[0]).toMatchObject({
      userId: 'user-1',
      name: 'Drink Water',
      description: 'Eight cups',
      frequency: 'daily',
      completions: [],
    });
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    const existingHabit: Habit = {
      id: 'habit-1',
      userId: 'user-1',
      name: 'Drink Water',
      description: 'Old description',
      frequency: 'daily',
      createdAt: '2026-04-29T00:00:00.000Z',
      completions: [today()],
    };
    seedSession([existingHabit]);
    const actor = userEvent.setup();
    render(<DashboardPage />);

    await screen.findByTestId('habit-card-drink-water');
    await actor.click(screen.getByTestId('habit-edit-drink-water'));
    await actor.clear(screen.getByTestId('habit-name-input'));
    await actor.type(screen.getByTestId('habit-name-input'), 'Read Books');
    await actor.clear(screen.getByTestId('habit-description-input'));
    await actor.type(screen.getByTestId('habit-description-input'), 'Twenty pages');
    await actor.click(screen.getByTestId('habit-save-button'));

    const storedHabit = JSON.parse(localStorage.getItem('habit-tracker-habits') ?? '[]')[0];
    expect(storedHabit).toMatchObject({
      id: 'habit-1',
      userId: 'user-1',
      name: 'Read Books',
      description: 'Twenty pages',
      frequency: 'daily',
      createdAt: '2026-04-29T00:00:00.000Z',
      completions: [today()],
    });
    expect(await screen.findByTestId('habit-card-read-books')).toBeInTheDocument();
  });

  it('deletes a habit only after explicit confirmation', async () => {
    const existingHabit: Habit = {
      id: 'habit-1',
      userId: 'user-1',
      name: 'Drink Water',
      description: '',
      frequency: 'daily',
      createdAt: '2026-04-29T00:00:00.000Z',
      completions: [],
    };
    seedSession([existingHabit]);
    const actor = userEvent.setup();
    render(<DashboardPage />);

    await screen.findByTestId('habit-card-drink-water');
    await actor.click(screen.getByTestId('habit-delete-drink-water'));

    expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();

    await actor.click(screen.getByTestId('confirm-delete-button'));

    await waitFor(() => expect(screen.queryByTestId('habit-card-drink-water')).not.toBeInTheDocument());
    expect(JSON.parse(localStorage.getItem('habit-tracker-habits') ?? '[]')).toEqual([]);
  });

  it('toggles completion and updates the streak display', async () => {
    const existingHabit: Habit = {
      id: 'habit-1',
      userId: 'user-1',
      name: 'Drink Water',
      description: '',
      frequency: 'daily',
      createdAt: '2026-04-29T00:00:00.000Z',
      completions: [],
    };
    seedSession([existingHabit]);
    const actor = userEvent.setup();
    render(<DashboardPage />);

    await screen.findByTestId('habit-card-drink-water');
    await actor.click(screen.getByTestId('habit-complete-drink-water'));

    expect(screen.getByTestId('habit-streak-drink-water')).toHaveTextContent('Current streak: 1');
    expect(JSON.parse(localStorage.getItem('habit-tracker-habits') ?? '[]')[0].completions).toEqual([today()]);
  });
});
