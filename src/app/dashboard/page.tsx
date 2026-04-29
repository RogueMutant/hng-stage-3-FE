"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentSession, isLoggedIn, logout } from "@/lib/auth";
import { createHabit, toggleHabitCompletion, updateHabit } from "@/lib/habits";
import { getHabitsByUserId, saveHabit, deleteHabit } from "@/lib/storage";
import { getHabitSlug } from "@/lib/slug";
import { calculateCurrentStreak } from "@/lib/streaks";
import { validateHabitName } from "@/lib/validators";
import type { Habit, Session } from "@/types";

const today = () => new Date().toISOString().slice(0, 10);

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!isLoggedIn()) {
        window.location.replace("/login");
        return;
      }

      const currentSession = getCurrentSession();
      if (currentSession) {
        setSession(currentSession);
        setHabits(getHabitsByUserId(currentSession.userId));
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  const sortedHabits = useMemo(
    () => [...habits].sort((first, second) => first.createdAt.localeCompare(second.createdAt)),
    [habits],
  );

  function resetForm() {
    setFormOpen(false);
    setEditingHabit(null);
    setName("");
    setDescription("");
    setError(null);
  }

  function openCreateForm() {
    setPendingDeleteId(null);
    setEditingHabit(null);
    setName("");
    setDescription("");
    setError(null);
    setFormOpen(true);
  }

  function openEditForm(habit: Habit) {
    setPendingDeleteId(null);
    setEditingHabit(habit);
    setName(habit.name);
    setDescription(habit.description);
    setError(null);
    setFormOpen(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateHabitName(name);

    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    if (!session) {
      router.push("/login");
      return;
    }

    const habit = editingHabit
      ? updateHabit(editingHabit, {
          name: validation.value,
          description: description.trim(),
        })
      : createHabit(validation.value, session.userId, {
          description: description.trim(),
        });

    saveHabit(habit);
    setHabits((currentHabits) => {
      if (!editingHabit) {
        return [...currentHabits, habit];
      }

      return currentHabits.map((currentHabit) => (currentHabit.id === habit.id ? habit : currentHabit));
    });
    resetForm();
  }

  function handleToggleCompletion(habit: Habit) {
    const updatedHabit = toggleHabitCompletion(habit, today());
    saveHabit(updatedHabit);
    setHabits((currentHabits) =>
      currentHabits.map((currentHabit) => (currentHabit.id === updatedHabit.id ? updatedHabit : currentHabit)),
    );
  }

  function handleConfirmDelete(habitId: string) {
    deleteHabit(habitId);
    setHabits((currentHabits) => currentHabits.filter((habit) => habit.id !== habitId));
    setPendingDeleteId(null);
  }

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <main className="min-h-screen bg-[#f6f8f4] text-[#17201c]" data-testid="dashboard-page">
      <header className="bg-[#12312b] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a7f3d0]">Today</p>
            <h1 className="mt-1 text-2xl font-bold text-[#fff7ed]">Habit Tracker</h1>
            <p className="mt-1 text-sm text-[#cfe8dd]">{session?.email ?? "Loading session"}</p>
          </div>
          <button
            className="rounded-md border border-white/25 bg-white/10 px-3 py-2 text-sm font-semibold text-white outline-none transition hover:bg-white/20 focus:ring-4 focus:ring-[#b9f3df]"
            data-testid="auth-logout-button"
            type="button"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#12312b]">Daily habits</h2>
            <p className="text-sm text-[#61736b]">Track today, keep the streak visible.</p>
          </div>
          <button
            className="rounded-md bg-[#f97316] px-4 py-2 text-sm font-semibold text-white shadow-sm outline-none transition hover:bg-[#ea580c] focus:ring-4 focus:ring-[#fed7aa] focus:ring-offset-2"
            data-testid="create-habit-button"
            type="button"
            onClick={openCreateForm}
          >
            New habit
          </button>
        </div>

        {formOpen ? (
          <form
            className="mb-6 space-y-4 rounded-lg border border-[#d7e6dc] bg-white p-4 shadow-sm"
            data-testid="habit-form"
            onSubmit={handleSave}
          >
            {error ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {error}
              </p>
            ) : null}

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#12312b]" htmlFor="habit-name">
                Habit name
              </label>
              <input
                className="w-full rounded-md border border-[#cddbd2] bg-[#fbfdfb] px-3 py-2 text-[#17201c] outline-none transition focus:border-[#16856d] focus:ring-4 focus:ring-[#b9f3df]"
                data-testid="habit-name-input"
                id="habit-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#12312b]" htmlFor="habit-description">
                Description
              </label>
              <textarea
                className="min-h-20 w-full rounded-md border border-[#cddbd2] bg-[#fbfdfb] px-3 py-2 text-[#17201c] outline-none transition focus:border-[#16856d] focus:ring-4 focus:ring-[#b9f3df]"
                data-testid="habit-description-input"
                id="habit-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-[#12312b]" htmlFor="habit-frequency">
                Frequency
              </label>
              <select
                className="w-full rounded-md border border-[#cddbd2] bg-[#fbfdfb] px-3 py-2 text-[#17201c] outline-none transition focus:border-[#16856d] focus:ring-4 focus:ring-[#b9f3df]"
                data-testid="habit-frequency-select"
                id="habit-frequency"
                value="daily"
                onChange={() => undefined}
              >
                <option value="daily">Daily</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                className="rounded-md bg-[#12312b] px-4 py-2 text-sm font-semibold text-white outline-none transition hover:bg-[#1d4a40] focus:ring-4 focus:ring-[#b9f3df] focus:ring-offset-2"
                data-testid="habit-save-button"
                type="submit"
              >
                {editingHabit ? "Save changes" : "Save habit"}
              </button>
              <button
                className="rounded-md border border-[#cddbd2] px-4 py-2 text-sm font-semibold text-[#3f5149] outline-none transition hover:bg-[#eef7f1] focus:ring-4 focus:ring-[#b9f3df]"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : null}

        {sortedHabits.length === 0 ? (
          <section
            className="rounded-lg border border-dashed border-[#a9c7b8] bg-white px-4 py-12 text-center"
            data-testid="empty-state"
          >
            <h2 className="text-lg font-bold text-[#12312b]">No habits yet</h2>
            <p className="mt-2 text-sm text-[#61736b]">Create your first daily habit to start a streak.</p>
          </section>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2">
            {sortedHabits.map((habit) => {
              const slug = getHabitSlug(habit.name);
              const completedToday = habit.completions.includes(today());

              return (
                <article
                  className={`rounded-lg border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                    completedToday ? "border-[#34d399]" : "border-[#d7e6dc]"
                  }`}
                  data-testid={`habit-card-${slug}`}
                  key={habit.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">{habit.name}</h2>
                      {habit.description ? (
                        <p className="mt-1 text-sm text-[#61736b]">{habit.description}</p>
                      ) : null}
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        completedToday ? "bg-[#d1fae5] text-[#065f46]" : "bg-[#ffedd5] text-[#9a3412]"
                      }`}
                    >
                      {completedToday ? "Done" : "Open"}
                    </span>
                  </div>

                  <p className="mt-4 text-sm font-semibold text-[#315047]" data-testid={`habit-streak-${slug}`}>
                    Current streak: {calculateCurrentStreak(habit.completions, today())}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      className={`rounded-md px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-cyan-300 ${
                        completedToday
                          ? "bg-[#16856d] text-white hover:bg-[#0f6f5d]"
                          : "bg-[#e0f2fe] text-[#075985] hover:bg-[#bae6fd]"
                      }`}
                      data-testid={`habit-complete-${slug}`}
                      type="button"
                      onClick={() => handleToggleCompletion(habit)}
                    >
                      {completedToday ? "Unmark today" : "Complete today"}
                    </button>
                    <button
                      className="rounded-md border border-[#cddbd2] px-3 py-2 text-sm font-semibold text-[#315047] outline-none transition hover:bg-[#eef7f1] focus:ring-4 focus:ring-[#b9f3df]"
                      data-testid={`habit-edit-${slug}`}
                      type="button"
                      onClick={() => openEditForm(habit)}
                    >
                      Edit
                    </button>
                    <button
                      className="rounded-md border border-[#fecaca] px-3 py-2 text-sm font-semibold text-[#b91c1c] outline-none transition hover:bg-[#fef2f2] focus:ring-4 focus:ring-[#fecaca]"
                      data-testid={`habit-delete-${slug}`}
                      type="button"
                      onClick={() => setPendingDeleteId(habit.id)}
                    >
                      Delete
                    </button>
                    {pendingDeleteId === habit.id ? (
                      <button
                        className="rounded-md bg-[#dc2626] px-3 py-2 text-sm font-semibold text-white outline-none transition hover:bg-[#b91c1c] focus:ring-4 focus:ring-[#fecaca]"
                        data-testid="confirm-delete-button"
                        type="button"
                        onClick={() => handleConfirmDelete(habit.id)}
                      >
                        Confirm delete
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
