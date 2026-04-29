import SignupForm from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef7f1] px-4 py-10">
      <div className="w-full max-w-md rounded-lg border border-[#d7e6dc] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#12312b]">Create account</h1>
        <p className="mt-2 text-sm text-[#5f7169]">Start with local, private habit tracking.</p>
        <div className="mt-6">
          <SignupForm />
        </div>
      </div>
    </main>
  );
}
