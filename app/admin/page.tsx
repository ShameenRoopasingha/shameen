import { Suspense } from "react";
import { CmsDashboard } from "@/components/admin/CmsDashboard";
import { requireCmsAdminOrRedirect } from "@/lib/cms/auth";
import { getAdminPortfolioBundle } from "@/lib/cms/queries";

async function AdminContent() {
  const admin = await requireCmsAdminOrRedirect();
  const bundle = await getAdminPortfolioBundle();

  return <CmsDashboard adminEmail={admin.email} initialBundle={bundle} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center font-mono text-xs text-[var(--ink-muted)]">
          LOADING HELIOS-01 CMS CONSOLE...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
