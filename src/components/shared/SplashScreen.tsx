export default function SplashScreen() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-[#12312b] px-6 text-white"
      data-testid="splash-screen"
    >
      <div className="max-w-sm text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#a7f3d0]">
          Daily progress
        </p>
        <h1 className="mt-3 text-5xl font-bold text-[#fff7ed] sm:text-6xl">Habit Tracker</h1>
        <p className="mt-4 text-base leading-7 text-[#d9efe6]">
          Build visible streaks from small daily wins.
        </p>
      </div>
    </main>
  );
}
