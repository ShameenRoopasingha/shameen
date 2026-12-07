"use client";

import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck, Terminal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PwaInstallBridge } from "@/components/admin/PwaInstallBridge";
import { HoloButton } from "@/components/ui/HoloButton";
import { TelemetryCard } from "@/components/ui/TelemetryCard";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "magic" | "register";

export function LoginConsole({
  initialError,
}: {
  initialError?: string | null;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("shameenroopasingha@gmail.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    initialError === "auth_callback_failed"
      ? "Verification link expired or invalid. Request a new session below."
      : null
  );
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const trimmedEmail = email.trim().toLowerCase();

      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        router.push("/admin");
        router.refresh();
        return;
      }

      const redirectTo = `${window.location.origin}/auth/callback?next=/admin`;

      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email: trimmedEmail,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        setStatusMsg(
          `Transmission sent to ${trimmedEmail}. Open the link in your inbox to enter the CMS.`
        );
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: { emailRedirectTo: redirectTo },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        router.push("/admin");
        router.refresh();
        return;
      }

      setStatusMsg(
        `Operator verification sent to ${trimmedEmail}. Confirm your email to activate CMS admin access.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Authentication request failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between px-4 pt-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-3.5 font-mono text-xs text-[var(--ink-secondary)] transition-colors hover:border-[rgba(255,122,47,0.45)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
          <span>RETURN TO PORTFOLIO</span>
        </Link>

        <PwaInstallBridge />
      </div>

      <div className="mx-auto my-12 w-full max-w-md">
        <TelemetryCard className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] uppercase text-[var(--ink-accent)]">
              <Terminal className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>CMS // AUTH GATE</span>
            </span>
            <Lock className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
            HELIOS-01 Operator Console
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Authenticate with your verified admin email to edit systems, capabilities, and operational logs.
          </p>

          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label="Authentication Mode"
            className="mt-6 grid grid-cols-3 gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] p-1"
          >
            {(
              [
                { id: "signin", label: "PASSWORD" },
                { id: "magic", label: "MAGIC LINK" },
                { id: "register", label: "ACTIVATE" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(tab.id);
                    setErrorMsg(null);
                    setStatusMsg(null);
                  }}
                  className={`min-h-[36px] rounded-md font-mono text-[10px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                    active
                      ? "bg-[image:var(--grad-holo-foil)] font-semibold text-[#060608]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="cms-email"
                className="block font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--ink-secondary)]"
              >
                Operator Email
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  strokeWidth={1.5}
                />
                <input
                  id="cms-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-void)] pr-3.5 pl-10 font-mono text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--holo-gold)] focus:outline-none sm:text-xs"
                  placeholder="operator@domain.com"
                />
              </div>
            </div>

            {mode !== "magic" ? (
              <div>
                <label
                  htmlFor="cms-password"
                  className="block font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--ink-secondary)]"
                >
                  {mode === "register" ? "Set Operator Password" : "Password"}
                </label>
                <div className="relative mt-1.5">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                    strokeWidth={1.5}
                  />
                  <input
                    id="cms-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete={
                      mode === "register" ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-void)] pr-3.5 pl-10 font-mono text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--holo-gold)] focus:outline-none sm:text-xs"
                    placeholder="Minimum 8 characters"
                  />
                </div>
              </div>
            ) : null}

            {errorMsg ? (
              <div
                role="alert"
                className="rounded-md border border-[rgba(255,42,109,0.45)] bg-[rgba(255,42,109,0.08)] px-3.5 py-2.5 font-mono text-xs text-[#FCA5A5]"
              >
                {errorMsg}
              </div>
            ) : null}

            {statusMsg ? (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-md border border-[rgba(52,211,153,0.4)] bg-[rgba(52,211,153,0.08)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink-primary)]"
              >
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signal-online)]"
                  strokeWidth={1.5}
                />
                <span>{statusMsg}</span>
              </div>
            ) : null}

            <HoloButton
              type="submit"
              variant="holo"
              disabled={loading}
              className="w-full"
            >
              <span>
                {loading
                  ? "AUTHENTICATING..."
                  : mode === "signin"
                    ? "Enter CMS Console"
                    : mode === "magic"
                      ? "Send Magic Link"
                      : "Activate Operator Account"}
              </span>
            </HoloButton>
          </form>

          <p className="mt-5 border-t border-[var(--border-subtle)] pt-4 font-mono text-[11px] leading-relaxed text-[var(--ink-muted)]">
            Protected by PostgreSQL Row-Level Security. Only verified allowlisted email addresses are granted CMS write privileges.
          </p>
        </TelemetryCard>
      </div>

      <footer className="text-center font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
        HELIOS-01 // SUPABASE CMS GATE
      </footer>
    </div>
  );
}
