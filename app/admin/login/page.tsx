import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginConsole } from "@/components/admin/LoginConsole";
import { getVerifiedCmsAdmin } from "@/lib/cms/auth";

async function LoginGate({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const admin = await getVerifiedCmsAdmin();
  if (admin) {
    redirect("/admin");
  }
  const params = await searchParams;
  return <LoginConsole initialError={params.error ?? null} />;
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center font-mono text-xs text-[var(--ink-muted)]">
          INITIALIZING AUTH GATE...
        </div>
      }
    >
      <LoginGate searchParams={searchParams} />
    </Suspense>
  );
}
