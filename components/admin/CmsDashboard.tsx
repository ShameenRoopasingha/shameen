"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Cpu,
  Layers,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Terminal,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  deleteCapabilityAction,
  deleteLogAction,
  deleteProjectAction,
  saveProfileAction,
  signOutAction,
  upsertCapabilityAction,
  upsertLogAction,
  upsertProjectAction,
} from "@/app/admin/actions";
import { PwaInstallBridge } from "@/components/admin/PwaInstallBridge";
import { HoloButton } from "@/components/ui/HoloButton";
import { ToastSignal, type ToastPayload } from "@/components/ui/ToastSignal";
import type {
  ArchitectureNode,
  CmsAdminBundle,
  CmsCapabilityRecord,
  CmsLogRecord,
  CmsProjectRecord,
  ProjectStatus,
} from "@/types/portfolio";

type CmsTab = "systems" | "capabilities" | "logs" | "profile";
type MobileView = "list" | "editor";

interface CmsDashboardProps {
  adminEmail: string;
  initialBundle: CmsAdminBundle;
}

const INPUT_CLASS =
  "min-h-[44px] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-void)] px-3.5 py-2 font-mono text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--holo-gold)] focus:outline-none sm:text-xs";

const TEXTAREA_CLASS =
  "w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-void)] px-3.5 py-2.5 font-mono text-base leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--holo-gold)] focus:outline-none sm:text-xs";

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--ink-secondary)]"
    >
      {children}
    </label>
  );
}

function MobileEditorHeader({
  title,
  saving,
  onBack,
  onSave,
}: {
  title: string;
  saving: boolean;
  onBack: () => void;
  onSave: () => void;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] p-2 lg:hidden">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 font-mono text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 text-[var(--ink-accent)]" strokeWidth={1.5} />
        <span>LIST</span>
      </button>

      <span className="truncate font-mono text-xs uppercase tracking-wider text-[var(--ink-primary)]">
        {title}
      </span>

      <HoloButton
        variant="holo"
        disabled={saving}
        onClick={onSave}
        className="min-h-[40px] px-3 text-xs"
      >
        <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span>{saving ? "..." : "Save"}</span>
      </HoloButton>
    </div>
  );
}

function emptyProject(nextIndex: number): CmsProjectRecord {
  const num = String(nextIndex).padStart(2, "0");
  return {
    id: `sys-${num}`,
    code: `SYS.${num}`,
    title: "",
    tagline: "",
    status: "ACTIVE DEV",
    featured: false,
    published: true,
    sortOrder: nextIndex,
    summary: "",
    problem: "",
    architecture: "",
    decisions: [""],
    impactMetric: "",
    techStack: [],
    fullTechStack: [],
    nodes: [
      { id: `node-${num}-1`, label: "Client", sublabel: "Interface", layer: "client" },
      { id: `node-${num}-2`, label: "Core API", sublabel: "Validation", layer: "core" },
      { id: `node-${num}-3`, label: "Database", sublabel: "Persistence", layer: "data" },
    ],
    liveUrl: "",
    repoUrl: "",
  };
}

function emptyCapability(nextIndex: number): CmsCapabilityRecord {
  const num = String(nextIndex).padStart(2, "0");
  return {
    id: "",
    code: `CAP.${num}`,
    title: "",
    focus: "",
    items: [],
    published: true,
    sortOrder: nextIndex,
  };
}

function emptyLog(nextIndex: number): CmsLogRecord {
  return {
    id: "",
    period: "",
    role: "",
    organization: "",
    location: "Colombo, LK",
    outcomes: [""],
    tags: [],
    published: true,
    sortOrder: nextIndex,
  };
}

const CMS_TABS = [
  { id: "systems", desktopLabel: "01 // SYSTEMS", mobileLabel: "Systems", icon: Cpu },
  {
    id: "capabilities",
    desktopLabel: "02 // CAPABILITIES",
    mobileLabel: "Stack",
    icon: Layers,
  },
  { id: "logs", desktopLabel: "03 // OPERATIONAL LOG", mobileLabel: "Log", icon: Terminal },
  { id: "profile", desktopLabel: "04 // PROFILE & LINKS", mobileLabel: "Profile", icon: User },
] as const;

export function CmsDashboard({ adminEmail, initialBundle }: CmsDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<CmsTab>("systems");
  const [mobileView, setMobileView] = useState<MobileView>("list");
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Project Editor State
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialBundle.projects[0]?.id ?? "new"
  );
  const [projectDraft, setProjectDraft] = useState<CmsProjectRecord>(
    initialBundle.projects[0] ?? emptyProject(1)
  );
  const [techStackText, setTechStackText] = useState(
    (initialBundle.projects[0]?.techStack ?? []).join(", ")
  );
  const [fullStackText, setFullStackText] = useState(
    (initialBundle.projects[0]?.fullTechStack ?? []).join(", ")
  );

  // Capability Editor State
  const [selectedCapId, setSelectedCapId] = useState<string>(
    initialBundle.capabilities[0]?.id ?? "new"
  );
  const [capDraft, setCapDraft] = useState<CmsCapabilityRecord>(
    initialBundle.capabilities[0] ?? emptyCapability(1)
  );
  const [capItemsText, setCapItemsText] = useState(
    (initialBundle.capabilities[0]?.items ?? []).join(", ")
  );

  // Log Editor State
  const [selectedLogId, setSelectedLogId] = useState<string>(
    initialBundle.logs[0]?.id ?? "new"
  );
  const [logDraft, setLogDraft] = useState<CmsLogRecord>(
    initialBundle.logs[0] ?? emptyLog(1)
  );
  const [logTagsText, setLogTagsText] = useState(
    (initialBundle.logs[0]?.tags ?? []).join(", ")
  );

  // Profile State
  const [profileDraft, setProfileDraft] = useState({
    identity: initialBundle.identity,
    social: initialBundle.social,
    contact: initialBundle.contact,
    heroHighlights: initialBundle.heroHighlights,
    heroTelemetryTabs: initialBundle.heroTelemetryTabs,
  });

  const notify = (title: string, detail?: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), title, detail });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const switchTab = (tab: CmsTab) => {
    setActiveTab(tab);
    setMobileView(tab === "profile" ? "editor" : "list");
    setErrorBanner(null);
    setConfirmDeleteId(null);
  };

  const selectProject = (project: CmsProjectRecord | "new") => {
    setConfirmDeleteId(null);
    setErrorBanner(null);
    setMobileView("editor");
    if (project === "new") {
      const next = emptyProject(initialBundle.projects.length + 1);
      setSelectedProjectId("new");
      setProjectDraft(next);
      setTechStackText("");
      setFullStackText("");
      return;
    }
    setSelectedProjectId(project.id);
    setProjectDraft(project);
    setTechStackText(project.techStack.join(", "));
    setFullStackText(project.fullTechStack.join(", "));
  };

  const selectCapability = (cap: CmsCapabilityRecord | "new") => {
    setConfirmDeleteId(null);
    setErrorBanner(null);
    setMobileView("editor");
    if (cap === "new") {
      const next = emptyCapability(initialBundle.capabilities.length + 1);
      setSelectedCapId("new");
      setCapDraft(next);
      setCapItemsText("");
      return;
    }
    setSelectedCapId(cap.id);
    setCapDraft(cap);
    setCapItemsText(cap.items.join(", "));
  };

  const selectLog = (log: CmsLogRecord | "new") => {
    setConfirmDeleteId(null);
    setErrorBanner(null);
    setMobileView("editor");
    if (log === "new") {
      const next = emptyLog(initialBundle.logs.length + 1);
      setSelectedLogId("new");
      setLogDraft(next);
      setLogTagsText("");
      return;
    }
    setSelectedLogId(log.id);
    setLogDraft(log);
    setLogTagsText(log.tags.join(", "));
  };

  const handleSaveProject = async () => {
    setSaving(true);
    setErrorBanner(null);
    const techStack = techStackText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const fullTechStack = fullStackText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await upsertProjectAction({
      ...projectDraft,
      featured: Boolean(projectDraft.featured),
      techStack,
      fullTechStack: fullTechStack.length > 0 ? fullTechStack : techStack,
    });
    setSaving(false);

    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    notify("SYSTEM SAVED", res.message);
    router.refresh();
  };

  const handleDeleteProject = async (id: string) => {
    setSaving(true);
    setErrorBanner(null);
    const res = await deleteProjectAction(id);
    setSaving(false);
    setConfirmDeleteId(null);
    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    notify("SYSTEM DELETED", res.message);
    selectProject("new");
    setMobileView("list");
    router.refresh();
  };

  const handleSaveCapability = async () => {
    setSaving(true);
    setErrorBanner(null);
    const items = capItemsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await upsertCapabilityAction({
      id: capDraft.id || undefined,
      code: capDraft.code,
      title: capDraft.title,
      focus: capDraft.focus,
      items,
      published: capDraft.published,
      sortOrder: capDraft.sortOrder,
    });
    setSaving(false);

    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    notify("CAPABILITY SAVED", res.message);
    router.refresh();
  };

  const handleDeleteCapability = async (id: string) => {
    setSaving(true);
    setErrorBanner(null);
    const res = await deleteCapabilityAction(id);
    setSaving(false);
    setConfirmDeleteId(null);
    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    notify("CAPABILITY DELETED", res.message);
    selectCapability("new");
    setMobileView("list");
    router.refresh();
  };

  const handleSaveLog = async () => {
    setSaving(true);
    setErrorBanner(null);
    const tags = logTagsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await upsertLogAction({
      id: logDraft.id || undefined,
      period: logDraft.period,
      role: logDraft.role,
      organization: logDraft.organization,
      location: logDraft.location,
      outcomes: logDraft.outcomes,
      tags,
      published: logDraft.published,
      sortOrder: logDraft.sortOrder,
    });
    setSaving(false);

    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    notify("LOG SAVED", res.message);
    router.refresh();
  };

  const handleDeleteLog = async (id: string) => {
    setSaving(true);
    setErrorBanner(null);
    const res = await deleteLogAction(id);
    setSaving(false);
    setConfirmDeleteId(null);
    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    notify("LOG DELETED", res.message);
    selectLog("new");
    setMobileView("list");
    router.refresh();
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setErrorBanner(null);
    const res = await saveProfileAction(profileDraft);
    setSaving(false);

    if (!res.ok) {
      setErrorBanner(res.message);
      return;
    }
    notify("PROFILE SAVED", res.message);
    router.refresh();
  };

  return (
    <div className="min-h-screen px-4 pt-4 pb-28 sm:px-8 sm:pt-6 lg:pb-12">
      {/* Top CMS HUD Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-hud)] px-3.5 py-3 backdrop-blur-[16px] shadow-[inset_0_1px_0_var(--border-specular)] sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-2)] font-mono text-xs font-semibold text-[var(--ink-primary)]">
            {initialBundle.identity.monogram}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-display text-sm font-semibold text-[var(--ink-primary)]">
                HELIOS-01 // CMS
              </span>
              <span className="signal-led inline-block shrink-0" aria-hidden="true" />
            </div>
            <p className="truncate font-mono text-[11px] text-[var(--ink-secondary)]">
              {adminEmail}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PwaInstallBridge />

          <Link
            href="/"
            className="btn-matte min-h-[44px] px-3 font-mono text-xs"
          >
            <span className="hidden sm:inline">Live Portfolio</span>
            <span className="sm:hidden">Site</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
          </Link>

          <form action={signOutAction}>
            <HoloButton
              type="submit"
              variant="matte"
              aria-label="Sign out"
              className="min-h-[44px] px-3 font-mono text-xs"
            >
              <LogOut className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
              <span className="hidden sm:inline">Sign Out</span>
            </HoloButton>
          </form>
        </div>
      </header>

      {/* Desktop Top Navigation Tabs */}
      <div
        role="tablist"
        aria-label="CMS Modules"
        className="mt-6 hidden flex-wrap gap-2 lg:flex"
      >
        {CMS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchTab(tab.id)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-4 font-mono text-xs tracking-wider uppercase transition-colors cursor-pointer ${
                active
                  ? "bg-[image:var(--grad-holo-foil)] font-semibold text-[#060608] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--ink-secondary)] hover:border-[rgba(255,122,47,0.45)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{tab.desktopLabel}</span>
            </button>
          );
        })}
      </div>

      {errorBanner ? (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[rgba(255,42,109,0.45)] bg-[rgba(255,42,109,0.08)] px-4 py-3 font-mono text-xs text-[#FCA5A5]"
        >
          {errorBanner}
        </div>
      ) : null}

      {/* TAB 1: SYSTEMS */}
      {activeTab === "systems" ? (
        <div className="mt-5 grid grid-cols-1 gap-6 lg:mt-6 lg:grid-cols-12">
          {/* List Sidebar */}
          <div
            className={`space-y-3 lg:col-span-4 ${
              mobileView === "editor" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                SYSTEM MODULES ({initialBundle.projects.length})
              </span>
              <HoloButton
                variant="matte"
                onClick={() => selectProject("new")}
                className="min-h-[44px] px-3.5 font-mono text-[11px]"
              >
                <Plus className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
                <span>NEW SYSTEM</span>
              </HoloButton>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
              {initialBundle.projects.map((proj) => {
                const selected = selectedProjectId === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => selectProject(proj)}
                    className={`flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-l-2 border-[var(--holo-core)] bg-[var(--bg-surface-2)]"
                        : "hover:bg-[#10131A]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-[var(--ink-accent)]">
                        {proj.code} · {proj.status}
                        {!proj.published ? " · DRAFT" : ""}
                      </p>
                      <p className="truncate font-display text-sm font-medium text-[var(--ink-primary)]">
                        {proj.title}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-[var(--ink-muted)]">
                      <span className="font-mono text-[10px]">#{proj.sortOrder}</span>
                      <ChevronRight className="h-4 w-4 lg:hidden" strokeWidth={1.5} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* System Form */}
          <div
            className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 shadow-[inset_0_1px_0_var(--border-specular)] sm:p-7 lg:col-span-8 ${
              mobileView === "list" ? "hidden lg:block" : "block"
            }`}
          >
            <MobileEditorHeader
              title={projectDraft.code || "NEW SYSTEM"}
              saving={saving}
              onBack={() => setMobileView("list")}
              onSave={handleSaveProject}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="proj-id">Slug ID</FieldLabel>
                <input
                  id="proj-id"
                  value={projectDraft.id}
                  onChange={(e) =>
                    setProjectDraft({ ...projectDraft, id: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="proj-code">System Code</FieldLabel>
                <input
                  id="proj-code"
                  value={projectDraft.code}
                  onChange={(e) =>
                    setProjectDraft({ ...projectDraft, code: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="proj-status">Status</FieldLabel>
                <select
                  id="proj-status"
                  value={projectDraft.status}
                  onChange={(e) =>
                    setProjectDraft({
                      ...projectDraft,
                      status: e.target.value as ProjectStatus,
                    })
                  }
                  className={INPUT_CLASS}
                >
                  <option value="PRODUCTION">PRODUCTION</option>
                  <option value="ACTIVE DEV">ACTIVE DEV</option>
                  <option value="OPEN SOURCE">OPEN SOURCE</option>
                  <option value="RESEARCH">RESEARCH</option>
                </select>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="proj-title">Title</FieldLabel>
                <input
                  id="proj-title"
                  value={projectDraft.title}
                  onChange={(e) =>
                    setProjectDraft({ ...projectDraft, title: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="proj-metric">Impact Metric</FieldLabel>
                <input
                  id="proj-metric"
                  value={projectDraft.impactMetric}
                  onChange={(e) =>
                    setProjectDraft({
                      ...projectDraft,
                      impactMetric: e.target.value,
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="proj-tagline">Tagline</FieldLabel>
              <input
                id="proj-tagline"
                value={projectDraft.tagline}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, tagline: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="proj-summary">Summary (Card)</FieldLabel>
              <textarea
                id="proj-summary"
                rows={2}
                value={projectDraft.summary}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, summary: e.target.value })
                }
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="proj-problem">Problem Statement</FieldLabel>
                <textarea
                  id="proj-problem"
                  rows={3}
                  value={projectDraft.problem}
                  onChange={(e) =>
                    setProjectDraft({ ...projectDraft, problem: e.target.value })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="proj-arch">Architecture Overview</FieldLabel>
                <textarea
                  id="proj-arch"
                  rows={3}
                  value={projectDraft.architecture}
                  onChange={(e) =>
                    setProjectDraft({
                      ...projectDraft,
                      architecture: e.target.value,
                    })
                  }
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="proj-decisions">
                Key Engineering Decisions (one per line)
              </FieldLabel>
              <textarea
                id="proj-decisions"
                rows={3}
                value={projectDraft.decisions.join("\n")}
                onChange={(e) =>
                  setProjectDraft({
                    ...projectDraft,
                    decisions: e.target.value.split("\n"),
                  })
                }
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="proj-stack">
                  Card Tech Stack (comma separated, max 4)
                </FieldLabel>
                <input
                  id="proj-stack"
                  value={techStackText}
                  onChange={(e) => setTechStackText(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="proj-full-stack">
                  Inspector Full Stack (comma separated)
                </FieldLabel>
                <input
                  id="proj-full-stack"
                  value={fullStackText}
                  onChange={(e) => setFullStackText(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            {/* Architecture SVG Nodes */}
            <div className="mt-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-accent)]">
                  SVG Architecture Nodes ({projectDraft.nodes.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setProjectDraft({
                      ...projectDraft,
                      nodes: [
                        ...projectDraft.nodes,
                        {
                          id: `node-${Date.now()}`,
                          label: "Module",
                          sublabel: "Detail",
                          layer: "core",
                        },
                      ],
                    })
                  }
                  className="min-h-[36px] px-2 font-mono text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  + ADD NODE
                </button>
              </div>
              <div className="space-y-2.5">
                {projectDraft.nodes.map((node, idx) => (
                  <div
                    key={node.id}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-12"
                  >
                    <input
                      value={node.label}
                      placeholder="Label"
                      onChange={(e) => {
                        const updated = [...projectDraft.nodes];
                        updated[idx] = { ...node, label: e.target.value };
                        setProjectDraft({ ...projectDraft, nodes: updated });
                      }}
                      className={`${INPUT_CLASS} sm:col-span-4`}
                    />
                    <input
                      value={node.sublabel}
                      placeholder="Sublabel"
                      onChange={(e) => {
                        const updated = [...projectDraft.nodes];
                        updated[idx] = { ...node, sublabel: e.target.value };
                        setProjectDraft({ ...projectDraft, nodes: updated });
                      }}
                      className={`${INPUT_CLASS} sm:col-span-4`}
                    />
                    <select
                      value={node.layer}
                      onChange={(e) => {
                        const updated = [...projectDraft.nodes];
                        updated[idx] = {
                          ...node,
                          layer: e.target.value as ArchitectureNode["layer"],
                        };
                        setProjectDraft({ ...projectDraft, nodes: updated });
                      }}
                      className={`${INPUT_CLASS} sm:col-span-3`}
                    >
                      <option value="client">CLIENT</option>
                      <option value="core">CORE</option>
                      <option value="data">DATA</option>
                      <option value="ai">ENGINE</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setProjectDraft({
                          ...projectDraft,
                          nodes: projectDraft.nodes.filter((_, i) => i !== idx),
                        });
                      }}
                      aria-label="Remove node"
                      className="flex min-h-[44px] items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--ink-muted)] hover:text-[#FCA5A5] sm:col-span-1 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="proj-live">Live URL</FieldLabel>
                <input
                  id="proj-live"
                  value={projectDraft.liveUrl ?? ""}
                  onChange={(e) =>
                    setProjectDraft({ ...projectDraft, liveUrl: e.target.value })
                  }
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="proj-repo">Repository URL</FieldLabel>
                <input
                  id="proj-repo"
                  value={projectDraft.repoUrl ?? ""}
                  onChange={(e) =>
                    setProjectDraft({ ...projectDraft, repoUrl: e.target.value })
                  }
                  placeholder="https://github.com/..."
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="proj-order">Sort Order</FieldLabel>
                <input
                  id="proj-order"
                  type="number"
                  value={projectDraft.sortOrder}
                  onChange={(e) =>
                    setProjectDraft({
                      ...projectDraft,
                      sortOrder: Number(e.target.value) || 0,
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
              <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-[var(--ink-secondary)]">
                <label className="inline-flex min-h-[44px] items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={projectDraft.published}
                    onChange={(e) =>
                      setProjectDraft({
                        ...projectDraft,
                        published: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#FF4D00]"
                  />
                  <span>PUBLISHED</span>
                </label>

                <label className="inline-flex min-h-[44px] items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(projectDraft.featured)}
                    onChange={(e) =>
                      setProjectDraft({
                        ...projectDraft,
                        featured: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#FF4D00]"
                  />
                  <span>FEATURED (7-COL)</span>
                </label>
              </div>

              <div className="flex w-full flex-wrap items-center justify-end gap-2.5 sm:w-auto">
                {selectedProjectId !== "new" ? (
                  confirmDeleteId === projectDraft.id ? (
                    <HoloButton
                      variant="matte"
                      disabled={saving}
                      onClick={() => handleDeleteProject(projectDraft.id)}
                      className="border-[rgba(255,42,109,0.5)] font-mono text-xs text-[#FCA5A5]"
                    >
                      <span>CONFIRM DELETE</span>
                    </HoloButton>
                  ) : (
                    <HoloButton
                      variant="matte"
                      onClick={() => setConfirmDeleteId(projectDraft.id)}
                      className="font-mono text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>DELETE</span>
                    </HoloButton>
                  )
                ) : null}

                <HoloButton
                  variant="holo"
                  disabled={saving}
                  onClick={handleSaveProject}
                  className="flex-1 sm:flex-initial"
                >
                  <Save className="h-4 w-4" strokeWidth={1.5} />
                  <span>{saving ? "SAVING..." : "Save System"}</span>
                </HoloButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: CAPABILITIES */}
      {activeTab === "capabilities" ? (
        <div className="mt-5 grid grid-cols-1 gap-6 lg:mt-6 lg:grid-cols-12">
          <div
            className={`space-y-3 lg:col-span-4 ${
              mobileView === "editor" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                CAPABILITY DOMAINS ({initialBundle.capabilities.length})
              </span>
              <HoloButton
                variant="matte"
                onClick={() => selectCapability("new")}
                className="min-h-[44px] px-3.5 font-mono text-[11px]"
              >
                <Plus className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
                <span>NEW DOMAIN</span>
              </HoloButton>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
              {initialBundle.capabilities.map((cap) => {
                const selected = selectedCapId === cap.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => selectCapability(cap)}
                    className={`flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-l-2 border-[var(--holo-core)] bg-[var(--bg-surface-2)]"
                        : "hover:bg-[#10131A]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-[var(--ink-accent)]">
                        {cap.code} {!cap.published ? "· DRAFT" : ""}
                      </p>
                      <p className="truncate font-display text-sm font-medium text-[var(--ink-primary)]">
                        {cap.title}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-[var(--ink-muted)]">
                      <span className="font-mono text-[10px]">#{cap.sortOrder}</span>
                      <ChevronRight className="h-4 w-4 lg:hidden" strokeWidth={1.5} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 shadow-[inset_0_1px_0_var(--border-specular)] sm:p-7 lg:col-span-8 ${
              mobileView === "list" ? "hidden lg:block" : "block"
            }`}
          >
            <MobileEditorHeader
              title={capDraft.code || "NEW DOMAIN"}
              saving={saving}
              onBack={() => setMobileView("list")}
              onSave={handleSaveCapability}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="cap-code">Code</FieldLabel>
                <input
                  id="cap-code"
                  value={capDraft.code}
                  onChange={(e) =>
                    setCapDraft({ ...capDraft, code: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="cap-title">Domain Title</FieldLabel>
                <input
                  id="cap-title"
                  value={capDraft.title}
                  onChange={(e) =>
                    setCapDraft({ ...capDraft, title: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="cap-focus">1-Line Production Focus</FieldLabel>
              <textarea
                id="cap-focus"
                rows={2}
                value={capDraft.focus}
                onChange={(e) =>
                  setCapDraft({ ...capDraft, focus: e.target.value })
                }
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="cap-items">
                  Stack Items (comma separated)
                </FieldLabel>
                <input
                  id="cap-items"
                  value={capItemsText}
                  onChange={(e) => setCapItemsText(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="cap-order">Sort Order</FieldLabel>
                <input
                  id="cap-order"
                  type="number"
                  value={capDraft.sortOrder}
                  onChange={(e) =>
                    setCapDraft({
                      ...capDraft,
                      sortOrder: Number(e.target.value) || 0,
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
              <label className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs text-[var(--ink-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={capDraft.published}
                  onChange={(e) =>
                    setCapDraft({ ...capDraft, published: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#FF4D00]"
                />
                <span>PUBLISHED</span>
              </label>

              <div className="flex w-full flex-wrap items-center justify-end gap-2.5 sm:w-auto">
                {selectedCapId !== "new" && capDraft.id ? (
                  confirmDeleteId === capDraft.id ? (
                    <HoloButton
                      variant="matte"
                      disabled={saving}
                      onClick={() => handleDeleteCapability(capDraft.id)}
                      className="border-[rgba(255,42,109,0.5)] font-mono text-xs text-[#FCA5A5]"
                    >
                      <span>CONFIRM DELETE</span>
                    </HoloButton>
                  ) : (
                    <HoloButton
                      variant="matte"
                      onClick={() => setConfirmDeleteId(capDraft.id)}
                      className="font-mono text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>DELETE</span>
                    </HoloButton>
                  )
                ) : null}

                <HoloButton
                  variant="holo"
                  disabled={saving}
                  onClick={handleSaveCapability}
                  className="flex-1 sm:flex-initial"
                >
                  <Save className="h-4 w-4" strokeWidth={1.5} />
                  <span>{saving ? "SAVING..." : "Save Capability"}</span>
                </HoloButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 3: OPERATIONAL LOG */}
      {activeTab === "logs" ? (
        <div className="mt-5 grid grid-cols-1 gap-6 lg:mt-6 lg:grid-cols-12">
          <div
            className={`space-y-3 lg:col-span-4 ${
              mobileView === "editor" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                LOG ENTRIES ({initialBundle.logs.length})
              </span>
              <HoloButton
                variant="matte"
                onClick={() => selectLog("new")}
                className="min-h-[44px] px-3.5 font-mono text-[11px]"
              >
                <Plus className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
                <span>NEW LOG</span>
              </HoloButton>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
              {initialBundle.logs.map((entry) => {
                const selected = selectedLogId === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => selectLog(entry)}
                    className={`flex min-h-[68px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-l-2 border-[var(--holo-core)] bg-[var(--bg-surface-2)]"
                        : "hover:bg-[#10131A]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-[var(--ink-accent)]">
                        {entry.period} {!entry.published ? "· DRAFT" : ""}
                      </p>
                      <p className="truncate font-display text-sm font-medium text-[var(--ink-primary)]">
                        {entry.role}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
                        {entry.organization}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] lg:hidden" strokeWidth={1.5} />
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 shadow-[inset_0_1px_0_var(--border-specular)] sm:p-7 lg:col-span-8 ${
              mobileView === "list" ? "hidden lg:block" : "block"
            }`}
          >
            <MobileEditorHeader
              title={logDraft.period || "NEW LOG"}
              saving={saving}
              onBack={() => setMobileView("list")}
              onSave={handleSaveLog}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="log-period">Period</FieldLabel>
                <input
                  id="log-period"
                  value={logDraft.period}
                  onChange={(e) =>
                    setLogDraft({ ...logDraft, period: e.target.value })
                  }
                  placeholder="JAN 2025 — PRESENT"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="log-location">Location</FieldLabel>
                <input
                  id="log-location"
                  value={logDraft.location}
                  onChange={(e) =>
                    setLogDraft({ ...logDraft, location: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="log-role">Role</FieldLabel>
                <input
                  id="log-role"
                  value={logDraft.role}
                  onChange={(e) =>
                    setLogDraft({ ...logDraft, role: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="log-org">Organization / Project</FieldLabel>
                <input
                  id="log-org"
                  value={logDraft.organization}
                  onChange={(e) =>
                    setLogDraft({ ...logDraft, organization: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-4">
              <FieldLabel htmlFor="log-outcomes">
                Engineering Outcomes (one per line)
              </FieldLabel>
              <textarea
                id="log-outcomes"
                rows={4}
                value={logDraft.outcomes.join("\n")}
                onChange={(e) =>
                  setLogDraft({
                    ...logDraft,
                    outcomes: e.target.value.split("\n"),
                  })
                }
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="log-tags">
                  Tags (comma separated)
                </FieldLabel>
                <input
                  id="log-tags"
                  value={logTagsText}
                  onChange={(e) => setLogTagsText(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="log-order">Sort Order</FieldLabel>
                <input
                  id="log-order"
                  type="number"
                  value={logDraft.sortOrder}
                  onChange={(e) =>
                    setLogDraft({
                      ...logDraft,
                      sortOrder: Number(e.target.value) || 0,
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-5">
              <label className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs text-[var(--ink-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={logDraft.published}
                  onChange={(e) =>
                    setLogDraft({ ...logDraft, published: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#FF4D00]"
                />
                <span>PUBLISHED</span>
              </label>

              <div className="flex w-full flex-wrap items-center justify-end gap-2.5 sm:w-auto">
                {selectedLogId !== "new" && logDraft.id ? (
                  confirmDeleteId === logDraft.id ? (
                    <HoloButton
                      variant="matte"
                      disabled={saving}
                      onClick={() => handleDeleteLog(logDraft.id)}
                      className="border-[rgba(255,42,109,0.5)] font-mono text-xs text-[#FCA5A5]"
                    >
                      <span>CONFIRM DELETE</span>
                    </HoloButton>
                  ) : (
                    <HoloButton
                      variant="matte"
                      onClick={() => setConfirmDeleteId(logDraft.id)}
                      className="font-mono text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>DELETE</span>
                    </HoloButton>
                  )
                ) : null}

                <HoloButton
                  variant="holo"
                  disabled={saving}
                  onClick={handleSaveLog}
                  className="flex-1 sm:flex-initial"
                >
                  <Save className="h-4 w-4" strokeWidth={1.5} />
                  <span>{saving ? "SAVING..." : "Save Log Entry"}</span>
                </HoloButton>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 4: PROFILE & LINKS */}
      {activeTab === "profile" ? (
        <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 shadow-[inset_0_1px_0_var(--border-specular)] sm:mt-6 sm:p-7">
          <div className="mb-5 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--ink-accent)]">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
            <span>SINGLE SOURCE PROFILE & LINKS</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="prof-name">Full Name</FieldLabel>
              <input
                id="prof-name"
                value={profileDraft.identity.name}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: { ...profileDraft.identity, name: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-mono">Monogram</FieldLabel>
              <input
                id="prof-mono"
                value={profileDraft.identity.monogram}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: {
                      ...profileDraft.identity,
                      monogram: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-role">Role</FieldLabel>
              <input
                id="prof-role"
                value={profileDraft.identity.role}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: { ...profileDraft.identity, role: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="prof-avail">Availability Status</FieldLabel>
              <input
                id="prof-avail"
                value={profileDraft.identity.availability}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: {
                      ...profileDraft.identity,
                      availability: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-loc">Location</FieldLabel>
              <input
                id="prof-loc"
                value={profileDraft.identity.location}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: {
                      ...profileDraft.identity,
                      location: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-tz">IANA Timezone</FieldLabel>
              <input
                id="prof-tz"
                value={profileDraft.identity.timezone}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: {
                      ...profileDraft.identity,
                      timezone: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-4">
            <FieldLabel htmlFor="prof-eyebrow">Hero Eyebrow</FieldLabel>
            <input
              id="prof-eyebrow"
              value={profileDraft.identity.eyebrow}
              onChange={(e) =>
                setProfileDraft({
                  ...profileDraft,
                  identity: { ...profileDraft.identity, eyebrow: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="prof-hpre">Headline Prefix</FieldLabel>
              <input
                id="prof-hpre"
                value={profileDraft.identity.headlinePrefix}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: {
                      ...profileDraft.identity,
                      headlinePrefix: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-hacc">Headline Accent</FieldLabel>
              <input
                id="prof-hacc"
                value={profileDraft.identity.headlineAccent}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: {
                      ...profileDraft.identity,
                      headlineAccent: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-hsuf">Headline Suffix</FieldLabel>
              <input
                id="prof-hsuf"
                value={profileDraft.identity.headlineSuffix}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    identity: {
                      ...profileDraft.identity,
                      headlineSuffix: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-4">
            <FieldLabel htmlFor="prof-bio">Positioning Bio</FieldLabel>
            <textarea
              id="prof-bio"
              rows={3}
              value={profileDraft.identity.bio}
              onChange={(e) =>
                setProfileDraft({
                  ...profileDraft,
                  identity: { ...profileDraft.identity, bio: e.target.value },
                })
              }
              className={TEXTAREA_CLASS}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="prof-email">Contact Email</FieldLabel>
              <input
                id="prof-email"
                value={profileDraft.contact.email}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    contact: { ...profileDraft.contact, email: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-phone">Phone</FieldLabel>
              <input
                id="prof-phone"
                value={profileDraft.contact.phone}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    contact: { ...profileDraft.contact, phone: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="prof-gh">GitHub URL</FieldLabel>
              <input
                id="prof-gh"
                value={profileDraft.social.github.url}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    social: {
                      ...profileDraft.social,
                      github: { ...profileDraft.social.github, url: e.target.value },
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-li">LinkedIn URL</FieldLabel>
              <input
                id="prof-li"
                value={profileDraft.social.linkedin.url}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    social: {
                      ...profileDraft.social,
                      linkedin: {
                        ...profileDraft.social.linkedin,
                        url: e.target.value,
                      },
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="prof-herourl">Hero External URL</FieldLabel>
              <input
                id="prof-herourl"
                value={profileDraft.contact.heroUrl}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    contact: { ...profileDraft.contact, heroUrl: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-flagship">Flagship Live URL</FieldLabel>
              <input
                id="prof-flagship"
                value={profileDraft.contact.liveFlagshipUrl}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    contact: {
                      ...profileDraft.contact,
                      liveFlagshipUrl: e.target.value,
                    },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-resume">Resume PDF URL (Optional)</FieldLabel>
              <input
                id="prof-resume"
                value={profileDraft.contact.resumeUrl}
                onChange={(e) =>
                  setProfileDraft({
                    ...profileDraft,
                    contact: {
                      ...profileDraft.contact,
                      resumeUrl: e.target.value,
                    },
                  })
                }
                placeholder="https://..."
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-[var(--border-subtle)] pt-5">
            <HoloButton
              variant="holo"
              disabled={saving}
              onClick={handleSaveProfile}
              className="w-full sm:w-auto"
            >
              <Save className="h-4 w-4" strokeWidth={1.5} />
              <span>{saving ? "SAVING..." : "Save Profile & Links"}</span>
            </HoloButton>
          </div>
        </div>
      ) : null}

      {/* Mobile Fixed Bottom App Tab Bar */}
      <nav
        aria-label="Mobile CMS Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-hud)] backdrop-blur-[16px] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-4">
          {CMS_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 font-mono text-[10px] tracking-wider uppercase transition-colors cursor-pointer ${
                  active
                    ? "text-[var(--ink-accent)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]"
                }`}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-5 left-5 h-[2px] rounded-full bg-[var(--holo-core)] shadow-[0_0_8px_rgba(255,77,0,0.85)]"
                  />
                ) : null}
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                <span>{tab.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ToastSignal toast={toast} />
    </div>
  );
}
