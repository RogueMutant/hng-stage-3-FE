"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signup } from "@/lib/auth";

type SignupFormProps = {
  onSuccess?: () => void;
};

export default function SignupForm({ onSuccess }: SignupFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const result = signup({ email, password });
    if (!result.success) {
      setError(result.error ?? "Signup failed");
      return;
    }

    onSuccess?.();
    router.push("/dashboard");
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}

      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-800" htmlFor="signup-email">
          Email
        </label>
        <input
          className="w-full rounded-md border border-[#cddbd2] bg-white px-3 py-2 text-[#17201c] outline-none transition focus:border-[#16856d] focus:ring-4 focus:ring-[#b9f3df]"
          data-testid="auth-signup-email"
          id="signup-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-800" htmlFor="signup-password">
          Password
        </label>
        <input
          className="w-full rounded-md border border-[#cddbd2] bg-white px-3 py-2 text-[#17201c] outline-none transition focus:border-[#16856d] focus:ring-4 focus:ring-[#b9f3df]"
          data-testid="auth-signup-password"
          id="signup-password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      <button
        className="w-full rounded-md bg-[#12312b] px-4 py-2.5 text-sm font-semibold text-white outline-none transition hover:bg-[#1d4a40] focus:ring-4 focus:ring-[#b9f3df] focus:ring-offset-2"
        data-testid="auth-signup-submit"
        type="submit"
      >
        Sign up
      </button>

      <p className="text-center text-sm text-slate-600">
        Already registered?{" "}
        <Link className="font-medium text-[#0f766e] underline-offset-4 hover:underline" href="/login">
          Log in
        </Link>
      </p>
    </form>
  );
}
