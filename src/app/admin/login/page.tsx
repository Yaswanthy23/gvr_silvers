"use client";

import { Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GvrLogo } from "@/components/brand/GvrLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Sign in failed.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pattern-maroon-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-md border border-[#C89D58]/70 bg-[#FAF4EB] p-8 sm:p-10 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <GvrLogo variant="card" />
          <h1 className="mt-5 font-display text-3xl text-[#4A1219] font-medium">
            GVR Gold &amp; Silver
          </h1>
          <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-[#7A5326]">
            Admin Dashboard Sign In
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label
              htmlFor="admin-email"
              className="block uppercase tracking-[0.16em] font-semibold text-[#4A1219] mb-1.5"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gvrgoldandsilver.com"
              className="w-full border border-[#DEC9A7] bg-white px-3.5 py-3 text-sm text-[#2E1A18] focus:border-[#4A1219] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block uppercase tracking-[0.16em] font-semibold text-[#4A1219] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full border border-[#DEC9A7] bg-white px-3.5 py-3 text-sm text-[#2E1A18] focus:border-[#4A1219] focus:outline-none"
            />
          </div>

          {error && (
            <div className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#4A1219] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF4EB] hover:bg-[#360C11] disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            <span>{loading ? "Signing In…" : "Sign In Securely"}</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#DEC9A7] text-center">
          <Link
            href="/"
            className="text-[11px] uppercase tracking-[0.16em] text-[#7A5326] hover:text-[#4A1219]"
          >
            ← Back to Public Catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}

