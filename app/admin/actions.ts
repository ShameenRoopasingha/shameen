"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireCmsAdmin } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  ArchitectureNode,
  PortfolioData,
  ProjectStatus,
  TelemetryTabContent,
} from "@/types/portfolio";
import type { Json } from "@/types/supabase";

export interface ActionResult {
  ok: boolean;
  message: string;
}

const VALID_STATUSES: ProjectStatus[] = [
  "PRODUCTION",
  "ACTIVE DEV",
  "OPEN SOURCE",
  "RESEARCH",
];

function sanitizeRequiredText(value: string, fieldName: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`${fieldName} cannot be empty.`);
  }
  return trimmed;
}

function sanitizeOptionalUrl(value: string | undefined): string | null {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid URL: ${trimmed}`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Unsupported URL protocol: ${parsed.protocol}`);
  }
  return parsed.toString();
}

function sanitizeStringList(items: string[]): string[] {
  return items.map((s) => s.trim()).filter((s) => s.length > 0);
}

function invalidateCmsCache() {
  updateTag("portfolio-cms");
  revalidatePath("/");
  revalidatePath("/admin");
}

export interface SaveProfileInput {
  identity: PortfolioData["identity"];
  social: PortfolioData["social"];
  contact: PortfolioData["contact"];
  heroHighlights: PortfolioData["heroHighlights"];
  heroTelemetryTabs: TelemetryTabContent[];
}

export async function saveProfileAction(
  input: SaveProfileInput
): Promise<ActionResult> {
  try {
    await requireCmsAdmin();
    const supabase = await createClient();

    const githubUrl = sanitizeOptionalUrl(input.social.github.url);
    const linkedinUrl = sanitizeOptionalUrl(input.social.linkedin.url);
    const heroUrl = sanitizeOptionalUrl(input.contact.heroUrl);
    const liveFlagshipUrl = sanitizeOptionalUrl(input.contact.liveFlagshipUrl);
    const resumeUrl = sanitizeOptionalUrl(input.contact.resumeUrl) ?? "";

    if (!githubUrl || !linkedinUrl || !heroUrl || !liveFlagshipUrl) {
      throw new Error("GitHub, LinkedIn, Hero URL, and Flagship URL are required.");
    }

    const { error } = await supabase
      .from("portfolio_profile")
      .update({
        name: sanitizeRequiredText(input.identity.name, "Name"),
        monogram: sanitizeRequiredText(input.identity.monogram, "Monogram"),
        role: sanitizeRequiredText(input.identity.role, "Role"),
        location: sanitizeRequiredText(input.identity.location, "Location"),
        timezone: sanitizeRequiredText(input.identity.timezone, "Timezone"),
        availability: sanitizeRequiredText(
          input.identity.availability,
          "Availability"
        ),
        eyebrow: sanitizeRequiredText(input.identity.eyebrow, "Eyebrow"),
        headline_prefix: input.identity.headlinePrefix,
        headline_accent: sanitizeRequiredText(
          input.identity.headlineAccent,
          "Headline Accent"
        ),
        headline_suffix: input.identity.headlineSuffix,
        bio: sanitizeRequiredText(input.identity.bio, "Bio"),
        email: sanitizeRequiredText(input.contact.email, "Email"),
        phone: sanitizeRequiredText(input.contact.phone, "Phone"),
        github_label: sanitizeRequiredText(
          input.social.github.label,
          "GitHub Label"
        ),
        github_handle: sanitizeRequiredText(
          input.social.github.handle,
          "GitHub Handle"
        ),
        github_url: githubUrl,
        linkedin_label: sanitizeRequiredText(
          input.social.linkedin.label,
          "LinkedIn Label"
        ),
        linkedin_handle: sanitizeRequiredText(
          input.social.linkedin.handle,
          "LinkedIn Handle"
        ),
        linkedin_url: linkedinUrl,
        resume_url: resumeUrl,
        hero_url: heroUrl,
        live_flagship_url: liveFlagshipUrl,
        hero_highlights: input.heroHighlights.map(
          (h): { [key: string]: Json } => ({
            code: h.code,
            value: h.value,
            detail: h.detail,
          })
        ),
        hero_telemetry_tabs: input.heroTelemetryTabs.map(
          (tab): { [key: string]: Json } => ({
            id: tab.id,
            label: tab.label,
            lines: tab.lines.map((line): { [key: string]: Json } => ({
              key: line.key,
              value: line.value,
              accent: Boolean(line.accent),
            })),
          })
        ),
        updated_at: new Date().toISOString(),
      })
      .eq("id", "primary");

    if (error) {
      throw new Error(error.message);
    }

    invalidateCmsCache();
    return { ok: true, message: "Profile & telemetry configuration saved." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to save profile.",
    };
  }
}

export interface UpsertProjectInput {
  id: string;
  code: string;
  title: string;
  tagline: string;
  status: ProjectStatus;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  summary: string;
  problem: string;
  architecture: string;
  decisions: string[];
  impactMetric: string;
  techStack: string[];
  fullTechStack: string[];
  nodes: ArchitectureNode[];
  liveUrl?: string;
  repoUrl?: string;
}

export async function upsertProjectAction(
  input: UpsertProjectInput
): Promise<ActionResult> {
  try {
    await requireCmsAdmin();
    const supabase = await createClient();

    const slugId = sanitizeRequiredText(input.id, "Project ID")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-");

    if (!VALID_STATUSES.includes(input.status)) {
      throw new Error("Invalid project status.");
    }

    const { error } = await supabase.from("portfolio_projects").upsert(
      {
        id: slugId,
        code: sanitizeRequiredText(input.code, "System Code"),
        title: sanitizeRequiredText(input.title, "Title"),
        tagline: sanitizeRequiredText(input.tagline, "Tagline"),
        status: input.status,
        featured: Boolean(input.featured),
        published: Boolean(input.published),
        sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
        summary: sanitizeRequiredText(input.summary, "Summary"),
        problem: sanitizeRequiredText(input.problem, "Problem Statement"),
        architecture: sanitizeRequiredText(
          input.architecture,
          "Architecture Summary"
        ),
        decisions: sanitizeStringList(input.decisions),
        impact_metric: sanitizeRequiredText(input.impactMetric, "Impact Metric"),
        tech_stack: sanitizeStringList(input.techStack).slice(0, 4),
        full_tech_stack: sanitizeStringList(input.fullTechStack),
        nodes: input.nodes
          .filter((n) => n.label.trim().length > 0)
          .map((n): { [key: string]: Json } => ({
            id: n.id,
            label: n.label.trim(),
            sublabel: n.sublabel.trim(),
            layer: n.layer,
          })),
        live_url: sanitizeOptionalUrl(input.liveUrl),
        repo_url: sanitizeOptionalUrl(input.repoUrl),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (error) {
      throw new Error(error.message);
    }

    invalidateCmsCache();
    return { ok: true, message: `Saved ${input.code} (${input.title}).` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to save system.",
    };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await requireCmsAdmin();
    const supabase = await createClient();

    const { error } = await supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", sanitizeRequiredText(id, "Project ID"));

    if (error) {
      throw new Error(error.message);
    }

    invalidateCmsCache();
    return { ok: true, message: "System module deleted." };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to delete system.",
    };
  }
}

export interface UpsertCapabilityInput {
  id?: string;
  code: string;
  title: string;
  focus: string;
  items: string[];
  published: boolean;
  sortOrder: number;
}

export async function upsertCapabilityAction(
  input: UpsertCapabilityInput
): Promise<ActionResult> {
  try {
    await requireCmsAdmin();
    const supabase = await createClient();

    const payload = {
      code: sanitizeRequiredText(input.code, "Domain Code"),
      title: sanitizeRequiredText(input.title, "Domain Title"),
      focus: sanitizeRequiredText(input.focus, "Focus"),
      items: sanitizeStringList(input.items),
      published: Boolean(input.published),
      sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
      updated_at: new Date().toISOString(),
    };

    const query = input.id
      ? supabase
          .from("portfolio_capabilities")
          .update(payload)
          .eq("id", input.id)
      : supabase.from("portfolio_capabilities").insert(payload);

    const { error } = await query;
    if (error) {
      throw new Error(error.message);
    }

    invalidateCmsCache();
    return { ok: true, message: `Saved ${payload.code} (${payload.title}).` };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to save capability domain.",
    };
  }
}

export async function deleteCapabilityAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireCmsAdmin();
    const supabase = await createClient();

    const { error } = await supabase
      .from("portfolio_capabilities")
      .delete()
      .eq("id", sanitizeRequiredText(id, "Capability ID"));

    if (error) {
      throw new Error(error.message);
    }

    invalidateCmsCache();
    return { ok: true, message: "Capability domain deleted." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Failed to delete capability domain.",
    };
  }
}

export interface UpsertLogInput {
  id?: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  outcomes: string[];
  tags: string[];
  published: boolean;
  sortOrder: number;
}

export async function upsertLogAction(
  input: UpsertLogInput
): Promise<ActionResult> {
  try {
    await requireCmsAdmin();
    const supabase = await createClient();

    const payload = {
      period: sanitizeRequiredText(input.period, "Period"),
      role: sanitizeRequiredText(input.role, "Role"),
      organization: sanitizeRequiredText(input.organization, "Organization"),
      location: sanitizeRequiredText(input.location, "Location"),
      outcomes: sanitizeStringList(input.outcomes),
      tags: sanitizeStringList(input.tags),
      published: Boolean(input.published),
      sort_order: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
      updated_at: new Date().toISOString(),
    };

    const query = input.id
      ? supabase.from("portfolio_logs").update(payload).eq("id", input.id)
      : supabase.from("portfolio_logs").insert(payload);

    const { error } = await query;
    if (error) {
      throw new Error(error.message);
    }

    invalidateCmsCache();
    return { ok: true, message: `Saved log entry (${payload.organization}).` };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to save operational log.",
    };
  }
}

export async function deleteLogAction(id: string): Promise<ActionResult> {
  try {
    await requireCmsAdmin();
    const supabase = await createClient();

    const { error } = await supabase
      .from("portfolio_logs")
      .delete()
      .eq("id", sanitizeRequiredText(id, "Log ID"));

    if (error) {
      throw new Error(error.message);
    }

    invalidateCmsCache();
    return { ok: true, message: "Operational log entry deleted." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to delete log entry.",
    };
  }
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
