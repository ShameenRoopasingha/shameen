export interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  layer: "client" | "core" | "data" | "ai";
}

export type ProjectStatus = "PRODUCTION" | "ACTIVE DEV" | "OPEN SOURCE" | "RESEARCH";

export interface ProjectSystem {
  id: string;
  code: string;
  title: string;
  tagline: string;
  status: ProjectStatus;
  featured?: boolean;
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

export interface CapabilityDomain {
  code: string;
  title: string;
  focus: string;
  items: string[];
}

export interface OperationalLogItem {
  period: string;
  role: string;
  organization: string;
  location: string;
  outcomes: string[];
  tags: string[];
}

export interface TelemetryTabContent {
  id: "STATUS" | "ARCHITECTURE" | "STACK";
  label: string;
  lines: Array<{
    key: string;
    value: string;
    accent?: boolean;
  }>;
}

export interface SocialProfile {
  id: "github" | "linkedin";
  label: string;
  handle: string;
  url: string;
}

export interface PortfolioData {
  identity: {
    name: string;
    monogram: string;
    role: string;
    location: string;
    timezone: string;
    availability: string;
    eyebrow: string;
    headlinePrefix: string;
    headlineAccent: string;
    headlineSuffix: string;
    bio: string;
  };
  social: {
    github: SocialProfile;
    linkedin: SocialProfile;
  };
  contact: {
    email: string;
    phone: string;
    resumeUrl: string;
    heroUrl: string;
    liveFlagshipUrl: string;
  };
  heroHighlights: Array<{
    code: string;
    value: string;
    detail: string;
  }>;
  heroTelemetryTabs: TelemetryTabContent[];
  projects: ProjectSystem[];
  capabilities: CapabilityDomain[];
  operationalLog: OperationalLogItem[];
}

export interface CmsProjectRecord extends ProjectSystem {
  published: boolean;
  sortOrder: number;
}

export interface CmsCapabilityRecord extends CapabilityDomain {
  id: string;
  published: boolean;
  sortOrder: number;
}

export interface CmsLogRecord extends OperationalLogItem {
  id: string;
  published: boolean;
  sortOrder: number;
}

export interface CmsAdminBundle {
  identity: PortfolioData["identity"];
  social: PortfolioData["social"];
  contact: PortfolioData["contact"];
  heroHighlights: PortfolioData["heroHighlights"];
  heroTelemetryTabs: PortfolioData["heroTelemetryTabs"];
  projects: CmsProjectRecord[];
  capabilities: CmsCapabilityRecord[];
  logs: CmsLogRecord[];
}
