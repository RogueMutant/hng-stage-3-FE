import { expect, test } from '@playwright/test';

const today = () => new Date().toISOString().slice(0, 10);

async function seedAuth(page: import('@playwright/test').Page, email = 'user@example.com') {
  await page.addInitScript(
    ({ seededEmail }) => {
      const user = {
        id: 'user-1',
        email: seededEmail,
        password: 'secret',
        createdAt: '2026-04-29T00:00:00.000Z',
      };
      localStorage.setItem('habit-tracker-users', JSON.stringify([user]));
      localStorage.setItem(
        'habit-tracker-session',
        JSON.stringify({
          userId: user.id,
          email: user.email,
        }),
      );
    },
    { seededEmail: email },
  );
}

async function seedHabits(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    localStorage.setItem(
      'habit-tracker-habits',
      JSON.stringify([
        {
          id: 'habit-1',
          userId: 'user-1',
          name: 'Drink Water',
          description: 'Eight cups',
          frequency: 'daily',
          createdAt: '2026-04-29T00:00:00.000Z',
          completions: [],
        },
        {
          id: 'habit-2',
          userId: 'user-2',
          name: 'Private Habit',
          description: '',
          frequency: 'daily',
          createdAt: '2026-04-29T00:00:00.000Z',
          completions: [],
        },
      ]),
    );
  });
}

test.describe('Habit Tracker app', () => {
  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('redirects authenticated users from / to /dashboard', async ({ page }) => {
    await seedAuth(page);
    await page.goto('/');

    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto('/dashboard');

    await expect(page).toHaveURL(/\/login$/);
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await page.goto('/signup');
    await page.getByTestId('auth-signup-email').fill('new@example.com');
    await page.getByTestId('auth-signup-password').fill('secret');
    await page.getByTestId('auth-signup-submit').click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
  });

  test("logs in an existing user and loads only that user's habits", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'habit-tracker-users',
        JSON.stringify([
          {
            id: 'user-1',
            email: 'login@example.com',
            password: 'secret',
            createdAt: '2026-04-29T00:00:00.000Z',
          },
          {
            id: 'user-2',
            email: 'other@example.com',
            password: 'secret',
            createdAt: '2026-04-29T00:00:00.000Z',
          },
        ]),
      );
    });
    await seedHabits(page);
    await page.goto('/login');
    await page.getByTestId('auth-login-email').fill('login@example.com');
    await page.getByTestId('auth-login-password').fill('secret');
    await page.getByTestId('auth-login-submit').click();

    await expect(page.getByTestId('habit-card-drink-water')).toBeVisible();
    await expect(page.getByTestId('habit-card-private-habit')).toHaveCount(0);
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await seedAuth(page);
    await page.goto('/dashboard');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Read Books');
    await page.getByTestId('habit-description-input').fill('Twenty pages');
    await page.getByTestId('habit-save-button').click();

    await expect(page.getByTestId('habit-card-read-books')).toContainText('Twenty pages');
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await seedAuth(page);
    await seedHabits(page);
    await page.goto('/dashboard');
    await page.getByTestId('habit-complete-drink-water').click();

    await expect(page.getByTestId('habit-streak-drink-water')).toContainText('Current streak: 1');
    await expect.poll(async () => page.evaluate(() => localStorage.getItem('habit-tracker-habits'))).toContain(today());
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await seedAuth(page);
    await page.goto('/dashboard');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Meditate');
    await page.getByTestId('habit-save-button').click();

    await page.reload();

    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('habit-card-meditate')).toBeVisible();
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await seedAuth(page);
    await page.goto('/dashboard');
    await page.getByTestId('auth-logout-button').click();

    await expect(page).toHaveURL(/\/login$/);
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    await page.goto('/login');
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });

    await context.setOffline(true);
    await page.reload();

    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await context.setOffline(false);
  });
});
