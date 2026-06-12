"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push("/future");
      router.refresh();
    } else {
      setError("Wrong password");
    }
    setLoading(false);
  }

  return (
    <div className="w-full max-w-md mx-auto px-6 pb-24">
      <section className="py-16 md:py-24">
        <h1 className="text-2xl font-light tracking-tight">Artist Place</h1>
        <p className="mt-2 text-sm text-zinc-500">Enter password to continue.</p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full px-4 py-2 text-sm border border-zinc-200 bg-transparent outline-none focus:border-zinc-400 transition-colors"
          autoFocus
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 text-sm bg-zinc-900 text-white hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          {loading ? "..." : "Enter"}
        </button>
      </form>
    </div>
  );
}
