"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [show, setShow] = useState(false);

  const isValidEmail = (value: string) => /\S+@\S+\.\S+/.test(value);
  const isValidPassword = (value: string) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError("Valid email required (example@domain.com).");
      return;
    }
    if (!isValidPassword(password)) {
      setError("Password must be 8+ characters with both letters and numbers.");
      return;
    }

    setLoading(true);
    try {
      await signup(email, password);
      router.push("/workspaces");
    } catch (err: any) {
      setError(err?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-white/70 bg-white/80 p-8 shadow-[0_18px_80px_rgba(15,23,42,0.08)] backdrop-blur">
        <h1 className="text-2xl font-semibold mb-6 text-slate-900">Create account</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold tracking-[0.08em] text-slate-600 mb-1.5 uppercase">
              Email
            </label>
            <input
              className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-3 text-sm text-slate-900 shadow-inner shadow-slate-100 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200 transition"
              type="email"
              value={email}
              onChange={(e)=>setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.08em] text-slate-600 mb-1.5 uppercase">
              Password
            </label>
            <div className="relative">
              <input
                className="w-full rounded-xl border border-slate-200 bg-white/90 px-3 py-3 pr-14 text-sm text-slate-900 shadow-inner shadow-slate-100 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-200 transition"
                type={show ? "text" : "password"}
                value={password}
                onChange={(e)=>setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute inset-y-0 right-2 flex items-center px-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Use at least 8 characters with both letters and numbers.
            </p>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-3 text-white font-semibold shadow-lg shadow-indigo-200/70 hover:shadow-indigo-300/80 transition disabled:opacity-60"
          >
            {loading ? "Creating..." : "Sign up"}
          </button>
        </form>
        <p className="text-sm text-slate-600 mt-4 text-center">
          Already have an account? <Link className="font-semibold text-indigo-600 hover:text-indigo-700" href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
