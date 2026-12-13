"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function getLoginMessage(error: unknown) {
  const details = (error ?? {}) as { code?: string; status?: number };
  if (details.code === "email_not_confirmed") return "Confirm your email address before signing in.";
  if (details.code === "invalid_credentials") return "Invalid email or password.";
  if (details.status === 429 || details.code === "over_request_rate_limit") {
    return "Too many attempts. Please wait before trying again.";
  }
  return "Sign-in could not be completed. Please try again.";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(getLoginMessage(signInError));
        return;
      }
      router.replace("/overview");
      router.refresh();
    } catch {
      setError("Supabase sign-in is not configured for this deployment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-8" aria-labelledby="login-title">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground">N</span>
          <div>
            <p className="font-semibold tracking-tight">Nantucket</p>
            <p className="text-sm text-muted-foreground">Operations console</p>
          </div>
        </div>
        <h1 id="login-title" className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Use an account provisioned for this private workspace.</p>
        <p className="mt-5 rounded-lg border border-border bg-secondary px-4 py-3 text-sm leading-relaxed text-muted-foreground">Access requires an approved profile. If your account is pending, contact an administrator.</p>
        <form className="mt-7 flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">Email address</label>
            <input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 text-base outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-medium">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 text-base outline-none transition focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <button type="submit" disabled={pending} className="h-11 rounded-lg bg-primary px-4 font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
            {pending ? "Signing in…" : "Continue"}
          </button>
        </form>
        <p className="mt-6 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">Access is limited to approved profiles. New sign-ups are disabled.</p>
      </section>
    </main>
  );
}
