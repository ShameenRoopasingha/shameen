import { cacheLife, cacheTag } from "next/cache";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient as createServerClient } from "@/lib/supabase/server";
import type {
  ArchitectureNode,
  CmsAdminBundle,
  CmsCapabilityRecord,
  CmsLogRecord,
  CmsProjectRecord,
  PortfolioData,
  ProjectStatus,
  TelemetryTabContent,
} from "@/types/portfolio";
import type { Json } from "@/types/supabase";

const VALID_STATUSES: ProjectStatus[] = [
  "PRODUCTION",
  "ACTIVE DEV",
  "OPEN SOURCE",
  "RESEARCH",
];

function asStringArray(value: Json | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function asNodes(value: Json | null | undefined): ArchitectureNode[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, Json> => {
      return Boolean(item) && typeof item === "object" && !Array.isArray(item);
    })
    .map((item, idx) => {
      const layer = item.layer;
      const validLayer: ArchitectureNode["layer"] =
        layer === "client" ||
        layer === "core" ||
        layer === "data" ||
        layer === "ai"
          ? layer
          : "core";
      return {
        id: typeof item.id === "string" ? item.id : `node-${idx}`,
        label: typeof item.label === "string" ? item.label : "",
        sublabel: typeof item.sublabel === "string" ? item.sublabel : "",
        layer: validLayer,
      };
    });
}

function asHighlights(
  value: Json | null | undefined
): PortfolioData["heroHighlights"] {
  if (!Array.isArray(value)) return PORTFOLIO_DATA.heroHighlights;
  const parsed = value
    .filter((item): item is Record<string, Json> => {
      return Boolean(item) && typeof item === "object" && !Array.isArray(item);
    })
    .map((item) => ({
      code: typeof item.code === "string" ? item.code : "",
      value: typeof item.value === "string" ? item.value : "",
      detail: typeof item.detail === "string" ? item.detail : "",
    }));
  return parsed.length > 0 ? parsed : PORTFOLIO_DATA.heroHighlights;
}

function asTelemetryTabs(
  value: Json | null | undefined
): TelemetryTabContent[] {
  if (!Array.isArray(value)) return PORTFOLIO_DATA.heroTelemetryTabs;
  const parsed = value
    .filter((item): item is Record<string, Json> => {
      return Boolean(item) && typeof item === "object" && !Array.isArray(item);
    })
    .map((item): TelemetryTabContent | null => {
      const id = item.id;
      if (id !== "STATUS" && id !== "ARCHITECTURE" && id !== "STACK") {
        return null;
      }
      const rawLines = Array.isArray(item.lines) ? item.lines : [];
      const lines = rawLines
        .filter((line): line is Record<string, Json> => {
          return Boolean(line) && typeof line === "object" && !Array.isArray(line);
        })
        .map((line) => ({
          key: typeof line.key === "string" ? line.key : "",
          value: typeof line.value === "string" ? line.value : "",
          accent: line.accent === true,
        }));
      return {
        id,
        label: typeof item.label === "string" ? item.label : id,
        lines,
      };
    })
    .filter((tab): tab is TelemetryTabContent => tab !== null);

  return parsed.length > 0 ? parsed : PORTFOLIO_DATA.heroTelemetryTabs;
}

function normalizeStatus(status: string): ProjectStatus {
  return VALID_STATUSES.includes(status as ProjectStatus)
    ? (status as ProjectStatus)
    : "PRODUCTION";
}

export async function getPublishedPortfolioData(): Promise<PortfolioData> {
  "use cache";
  cacheTag("portfolio-cms");
  cacheLife("hours");

  const supabase = createPublicClient();
  if (!supabase) {
    return PORTFOLIO_DATA;
  }

  try {
    const [profileRes, projectsRes, capabilitiesRes, logsRes] = await Promise.all([
      supabase.from("portfolio_profile").select("*").eq("id", "primary").maybeSingle(),
      supabase
        .from("portfolio_projects")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_capabilities")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_logs")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true }),
    ]);

    if (
      profileRes.error ||
      projectsRes.error ||
      capabilitiesRes.error ||
      logsRes.error
    ) {
      return PORTFOLIO_DATA;
    }

    const profileRow = profileRes.data;

    return {
      identity: profileRow
        ? {
            name: profileRow.name,
            monogram: profileRow.monogram,
            role: profileRow.role,
            location: profileRow.location,
            timezone: profileRow.timezone,
            availability: profileRow.availability,
            eyebrow: profileRow.eyebrow,
            headlinePrefix: profileRow.headline_prefix,
            headlineAccent: profileRow.headline_accent,
            headlineSuffix: profileRow.headline_suffix,
            bio: profileRow.bio,
          }
        : PORTFOLIO_DATA.identity,
      social: profileRow
        ? {
            github: {
              id: "github",
              label: profileRow.github_label,
              handle: profileRow.github_handle,
              url: profileRow.github_url,
            },
            linkedin: {
              id: "linkedin",
              label: profileRow.linkedin_label,
              handle: profileRow.linkedin_handle,
              url: profileRow.linkedin_url,
            },
          }
        : PORTFOLIO_DATA.social,
      contact: profileRow
        ? {
            email: profileRow.email,
            phone: profileRow.phone,
            resumeUrl: profileRow.resume_url,
            heroUrl: profileRow.hero_url,
            liveFlagshipUrl: profileRow.live_flagship_url,
          }
        : PORTFOLIO_DATA.contact,
      heroHighlights: profileRow
        ? asHighlights(profileRow.hero_highlights)
        : PORTFOLIO_DATA.heroHighlights,
      heroTelemetryTabs: profileRow
        ? asTelemetryTabs(profileRow.hero_telemetry_tabs)
        : PORTFOLIO_DATA.heroTelemetryTabs,
      projects: (projectsRes.data ?? []).map((row) => ({
        id: row.id,
        code: row.code,
        title: row.title,
        tagline: row.tagline,
        status: normalizeStatus(row.status),
        featured: row.featured,
        summary: row.summary,
        problem: row.problem,
        architecture: row.architecture,
        decisions: asStringArray(row.decisions),
        impactMetric: row.impact_metric,
        techStack: asStringArray(row.tech_stack),
        fullTechStack: asStringArray(row.full_tech_stack),
        nodes: asNodes(row.nodes),
        liveUrl: row.live_url ?? undefined,
        repoUrl: row.repo_url ?? undefined,
      })),
      capabilities: (capabilitiesRes.data ?? []).map((row) => ({
        code: row.code,
        title: row.title,
        focus: row.focus,
        items: asStringArray(row.items),
      })),
      operationalLog: (logsRes.data ?? []).map((row) => ({
        period: row.period,
        role: row.role,
        organization: row.organization,
        location: row.location,
        outcomes: asStringArray(row.outcomes),
        tags: asStringArray(row.tags),
      })),
    };
  } catch {
    return PORTFOLIO_DATA;
  }
}

export async function getAdminPortfolioBundle(): Promise<CmsAdminBundle> {
  const supabase = await createServerClient();

  const [profileRes, projectsRes, capabilitiesRes, logsRes] = await Promise.all([
    supabase.from("portfolio_profile").select("*").eq("id", "primary").maybeSingle(),
    supabase
      .from("portfolio_projects")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("portfolio_capabilities")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("portfolio_logs")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  const profileRow = profileRes.data;

  const projects: CmsProjectRecord[] = (projectsRes.data ?? []).map((row) => ({
    id: row.id,
    code: row.code,
    title: row.title,
    tagline: row.tagline,
    status: normalizeStatus(row.status),
    featured: row.featured,
    published: row.published,
    sortOrder: row.sort_order,
    summary: row.summary,
    problem: row.problem,
    architecture: row.architecture,
    decisions: asStringArray(row.decisions),
    impactMetric: row.impact_metric,
    techStack: asStringArray(row.tech_stack),
    fullTechStack: asStringArray(row.full_tech_stack),
    nodes: asNodes(row.nodes),
    liveUrl: row.live_url ?? undefined,
    repoUrl: row.repo_url ?? undefined,
  }));

  const capabilities: CmsCapabilityRecord[] = (capabilitiesRes.data ?? []).map(
    (row) => ({
      id: row.id,
      code: row.code,
      title: row.title,
      focus: row.focus,
      items: asStringArray(row.items),
      published: row.published,
      sortOrder: row.sort_order,
    })
  );

  const logs: CmsLogRecord[] = (logsRes.data ?? []).map((row) => ({
    id: row.id,
    period: row.period,
    role: row.role,
    organization: row.organization,
    location: row.location,
    outcomes: asStringArray(row.outcomes),
    tags: asStringArray(row.tags),
    published: row.published,
    sortOrder: row.sort_order,
  }));

  return {
    identity: profileRow
      ? {
          name: profileRow.name,
          monogram: profileRow.monogram,
          role: profileRow.role,
          location: profileRow.location,
          timezone: profileRow.timezone,
          availability: profileRow.availability,
          eyebrow: profileRow.eyebrow,
          headlinePrefix: profileRow.headline_prefix,
          headlineAccent: profileRow.headline_accent,
          headlineSuffix: profileRow.headline_suffix,
          bio: profileRow.bio,
        }
      : PORTFOLIO_DATA.identity,
    social: profileRow
      ? {
          github: {
            id: "github",
            label: profileRow.github_label,
            handle: profileRow.github_handle,
            url: profileRow.github_url,
          },
          linkedin: {
            id: "linkedin",
            label: profileRow.linkedin_label,
            handle: profileRow.linkedin_handle,
            url: profileRow.linkedin_url,
          },
        }
      : PORTFOLIO_DATA.social,
    contact: profileRow
      ? {
          email: profileRow.email,
          phone: profileRow.phone,
          resumeUrl: profileRow.resume_url,
          heroUrl: profileRow.hero_url,
          liveFlagshipUrl: profileRow.live_flagship_url,
        }
      : PORTFOLIO_DATA.contact,
    heroHighlights: profileRow
      ? asHighlights(profileRow.hero_highlights)
      : PORTFOLIO_DATA.heroHighlights,
    heroTelemetryTabs: profileRow
      ? asTelemetryTabs(profileRow.hero_telemetry_tabs)
      : PORTFOLIO_DATA.heroTelemetryTabs,
    projects,
    capabilities,
    logs,
  };
}
