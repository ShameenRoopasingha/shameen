import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface VerifiedCmsAdmin {
  userId: string;
  email: string;
}

/**
 * Verifies the live authenticated Supabase session and confirms membership
 * in `public.cms_admins`. Fails closed (returns null) on any missing or unverified claim.
 */
export async function getVerifiedCmsAdmin(): Promise<VerifiedCmsAdmin | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !user.email || !user.email_confirmed_at) {
    return null;
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("cms_admins")
    .select("user_id, email")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    return null;
  }

  return {
    userId: adminRow.user_id,
    email: adminRow.email,
  };
}

export async function requireCmsAdmin(): Promise<VerifiedCmsAdmin> {
  const admin = await getVerifiedCmsAdmin();
  if (!admin) {
    throw new Error("UNAUTHORIZED_CMS_ACCESS");
  }
  return admin;
}

export async function requireCmsAdminOrRedirect(): Promise<VerifiedCmsAdmin> {
  const admin = await getVerifiedCmsAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
