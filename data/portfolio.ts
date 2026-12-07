import type { PortfolioData } from "@/types/portfolio";

export const PORTFOLIO_DATA: PortfolioData = {
  identity: {
    name: "Shameen Roopasingha",
    monogram: "SR",
    role: "AI Native Developer",
    location: "Colombo, LK",
    timezone: "Asia/Colombo",
    availability: "AVAILABLE FOR ENGINEERING ROLES",
    eyebrow: "SYS.00 // AI NATIVE DEVELOPER — COLOMBO, LK",
    headlinePrefix: "Engineering ",
    headlineAccent: "AI-native",
    headlineSuffix: " software built for production.",
    bio: "Final-year Computer Science (Applied AI) undergraduate shipping web and mobile systems with Cursor, Claude Code, Antigravity, and OpenBot. Every AI-accelerated build is backed by manual code audits, strict TypeScript checks, and OWASP security hardening.",
  },
  social: {
    github: {
      id: "github",
      label: "GitHub",
      handle: "github.com/ShameenRoopasingha",
      url: "https://github.com/ShameenRoopasingha",
    },
    linkedin: {
      id: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/shameen-roopasingha",
      url: "https://www.linkedin.com/in/shameen-roopasingha",
    },
  },
  contact: {
    email: "shameenroopasingha@gmail.com",
    phone: "+94 70 370 3986",
    resumeUrl: "",
    heroUrl: "https://bitgard.tech",
    liveFlagshipUrl: "https://vigil.bitgard.tech",
  },
  heroHighlights: [
    {
      code: "01 // DEPLOYMENTS",
      value: "04+ // Production Systems Shipped",
      detail: "Cloud SaaS, Offline Mobile & Desktop POS",
    },
    {
      code: "02 // RELIABILITY",
      value: "OFFLINE-FIRST // Local-Sync Architecture",
      detail: "Expo SQLite, Electron WAL & 99.9% Web Uptime",
    },
    {
      code: "03 // SECURITY & AI",
      value: "AI-NATIVE // OWASP-Hardened Builds",
      detail: "CSP Nonces, RBAC, Zod & Sentry Telemetry",
    },
  ],
  heroTelemetryTabs: [
    {
      id: "STATUS",
      label: "STATUS",
      lines: [
        { key: "OPERATOR", value: "Shameen Roopasingha (SR)", accent: true },
        { key: "ACADEMIC", value: "BSc (Hons) CS + Applied AI · Final Year" },
        { key: "PRIMARY_BUILD", value: "VIGIL SaaS + Daruneli PHM" },
        { key: "AVAILABILITY", value: "AI Native Intern / Full-Cycle Dev", accent: true },
      ],
    },
    {
      id: "ARCHITECTURE",
      label: "ARCHITECTURE",
      lines: [
        { key: "SECURITY_POSTURE", value: "OWASP · Strict CSP Nonces · RBAC", accent: true },
        { key: "TENANCY_MODEL", value: "Multi-Tenant Isolation (Next.js/Node)" },
        { key: "LOCAL_PERSISTENCE", value: "expo-sqlite + Supabase Sync" },
        { key: "OBSERVABILITY", value: "Sentry Error Telemetry + Zod Gates" },
      ],
    },
    {
      id: "STACK",
      label: "STACK",
      lines: [
        { key: "AI_WORKFLOWS", value: "Cursor · Claude Code · Antigravity · OpenBot", accent: true },
        { key: "FRONTEND_MOBILE", value: "React · Next.js · Expo · TypeScript" },
        { key: "BACKEND_DATA", value: "Node.js · REST APIs · Supabase · SQLite" },
        { key: "QA_DELIVERY", value: "Strict TS/ESLint · Git · Vercel CI/CD" },
      ],
    },
  ],
  projects: [
    {
      id: "vigil-saas",
      code: "SYS.01",
      title: "VIGIL — Travel & Fleet SaaS",
      tagline: "Multi-tenant cloud fleet, booking, and automated billing platform",
      status: "PRODUCTION",
      featured: true,
      summary:
        "Built and launched a live production SaaS platform (vigil.bitgard.tech) migrating legacy desktop POS and inventory workflows into a hardened multi-tenant cloud architecture.",
      problem:
        "Legacy desktop POS and fleet tracking tools locked booking, vehicle-hire billing, and inventory data onto isolated single-machine installations without centralized multi-tenant security or live observability.",
      architecture:
        "Engineered a Next.js and Node.js SaaS boundary enforced by strict OWASP CSP nonces, role-based access control (RBAC), tenant-scoped SQL isolation, automated billing APIs, and Sentry runtime telemetry.",
      decisions: [
        "Paired AI-native rapid scaffolding with manual line-by-line security audits before every production release.",
        "Enforced strict Content-Security-Policy nonces and RBAC middleware to isolate multi-tenant fleet records.",
        "Instrumented Sentry tracing across vehicle-hire billing and booking APIs to catch edge-case regressions immediately.",
      ],
      impactMetric: "LIVE SAAS // OWASP + SENTRY",
      techStack: ["Next.js", "Node.js", "OWASP / RBAC", "Sentry"],
      fullTechStack: [
        "Next.js",
        "TypeScript",
        "Node.js",
        "REST APIs",
        "OWASP CSP Nonces",
        "RBAC",
        "Multi-Tenant SQL",
        "Sentry",
      ],
      nodes: [
        {
          id: "vigil-client",
          label: "Next.js App",
          sublabel: "CSP Nonce Edge",
          layer: "client",
        },
        {
          id: "vigil-auth",
          label: "RBAC Guard",
          sublabel: "OWASP Auth Layer",
          layer: "core",
        },
        {
          id: "vigil-billing",
          label: "Fleet & Billing",
          sublabel: "Tenant-Isolated API",
          layer: "ai",
        },
        {
          id: "vigil-store",
          label: "Cloud DB + Sentry",
          sublabel: "Live Telemetry",
          layer: "data",
        },
      ],
      liveUrl: "https://vigil.bitgard.tech",
    },
    {
      id: "daruneli-phm",
      code: "SYS.02",
      title: "Daruneli — Gov. Midwife Assistant",
      tagline: "Offline-first clinical field companion for Public Health Midwives",
      status: "ACTIVE DEV",
      featured: false,
      summary:
        "Developing an offline-first Public Health Midwife (PHM) clinical companion using Expo (React Native), TypeScript, expo-sqlite, and Supabase sync via structured AI-native specs.",
      problem:
        "Field midwives operate in clinics and rural visits with intermittent connectivity while needing deterministic clinical growth charting and compliant Ministry of Health reporting.",
      architecture:
        "Spec-driven via CLAUDE.md and AGENTS.md contracts: writes all maternal/child records to local expo-sqlite with Zod validation, renders offline SVG clinical charts, and syncs to Supabase when online.",
      decisions: [
        "Built deterministic offline SVG clinical growth charts (CHDR, SFH, MEOWS) with zero network dependency.",
        "Enforced strict Zod schema validation prior to local SQLite writes and Ministry of Health Form H-509 exports.",
        "Gated every AI-generated module behind strict TypeScript and ESLint QA verification pipelines.",
      ],
      impactMetric: "OFFLINE-FIRST // MOH H-509",
      techStack: ["React Native", "Expo SQLite", "TypeScript", "Supabase"],
      fullTechStack: [
        "Expo (React Native)",
        "TypeScript",
        "expo-sqlite",
        "Supabase Sync",
        "Zod Validation",
        "Offline SVG Charts",
        "CLAUDE.md / AGENTS.md",
        "ESLint QA",
      ],
      nodes: [
        {
          id: "daruneli-ui",
          label: "Expo Mobile UI",
          sublabel: "CHDR / SFH / MEOWS",
          layer: "client",
        },
        {
          id: "daruneli-zod",
          label: "Zod Validator",
          sublabel: "Strict Schema Gate",
          layer: "core",
        },
        {
          id: "daruneli-sqlite",
          label: "expo-sqlite",
          sublabel: "0ms Local Persistence",
          layer: "data",
        },
        {
          id: "daruneli-sync",
          label: "Supabase + H-509",
          sublabel: "Sync & MoH Export",
          layer: "ai",
        },
      ],
    },
    {
      id: "pharmacy-pos",
      code: "SYS.03",
      title: "Pharmacy POS & Inventory System",
      tagline: "Uninterrupted local-first dispensary billing and stock platform",
      status: "PRODUCTION",
      featured: false,
      summary:
        "Built and shipped an offline-first Pharmacy POS and Inventory System using Electron.js, React, and SQLite engineered for uninterrupted clinic operations.",
      problem:
        "Clinic pharmacies could not afford checkout or stock-lookup stalls during internet outages or unstable local ISP links.",
      architecture:
        "Combined a responsive React desktop storefront inside Electron.js with a transactional local SQLite ledger for instant barcode billing and inventory reconciliation.",
      decisions: [
        "Selected local SQLite persistence over cloud-only APIs so every dispense and invoice commits locally in milliseconds.",
        "Structured clean separation between Electron IPC storage handlers and React POS state.",
      ],
      impactMetric: "ZERO-DOWNTIME // CLINIC POS",
      techStack: ["Electron.js", "React", "SQLite", "POS Engine"],
      fullTechStack: [
        "Electron.js",
        "React",
        "JavaScript / TypeScript",
        "SQLite",
        "Local Inventory Ledger",
      ],
      nodes: [
        {
          id: "pos-react",
          label: "React POS UI",
          sublabel: "Dispensary Terminal",
          layer: "client",
        },
        {
          id: "pos-ipc",
          label: "Electron IPC",
          sublabel: "Desktop Runtime",
          layer: "core",
        },
        {
          id: "pos-sqlite",
          label: "SQLite Engine",
          sublabel: "Transactional Ledger",
          layer: "data",
        },
        {
          id: "pos-receipt",
          label: "Stock & Invoice",
          sublabel: "Clinic Output",
          layer: "ai",
        },
      ],
    },
    {
      id: "weighbridge-rd",
      code: "SYS.04",
      title: "Weighbridge Control & R&D UI",
      tagline: "Industrial hardware interfaces and QA-tested desktop workflows",
      status: "RESEARCH",
      featured: false,
      summary:
        "Designed operator-centric weighbridge interfaces in Adobe XD, customized VB.Net applications alongside hardware engineers, and executed structured user and QA testing at Ceylon Weighing Machines.",
      problem:
        "Industrial weighbridge operators needed clearer high-contrast visual telemetry and fewer entry errors under high-throughput vehicle weighing workflows.",
      architecture:
        "Prototyped streamlined UI flows in Adobe XD and implemented custom VB.Net desktop forms integrated directly with weighing hardware pipelines.",
      decisions: [
        "Conducted structured operator usability and QA test runs directly with engineers before rollout.",
        "Reduced screen clutter around live weight capture and ticket dispatch controls.",
      ],
      impactMetric: "R&D HARDWARE // QA VERIFIED",
      techStack: ["VB.Net", "Adobe XD", "UI Systems", "QA Testing"],
      fullTechStack: [
        "VB.Net",
        "Adobe XD",
        "Industrial UI/UX",
        "Hardware Integration",
        "Structured QA Testing",
      ],
      nodes: [
        {
          id: "wb-proto",
          label: "Adobe XD Spec",
          sublabel: "Operator Ergonomics",
          layer: "client",
        },
        {
          id: "wb-vb",
          label: "VB.Net Client",
          sublabel: "Custom Desktop Logic",
          layer: "core",
        },
        {
          id: "wb-scale",
          label: "Weighbridge I/O",
          sublabel: "Hardware Telemetry",
          layer: "data",
        },
        {
          id: "wb-qa",
          label: "QA Verification",
          sublabel: "Field Acceptance",
          layer: "ai",
        },
      ],
    },
  ],
  capabilities: [
    {
      code: "CAP.01",
      title: "Frontend & Interface Systems",
      focus: "Responsive web SaaS, offline SVG clinical charts, and native mobile UI.",
      items: [
        "React.js / Next.js",
        "TypeScript / JS",
        "React Native / Expo",
        "Tailwind & HTML/CSS",
        "Figma / Adobe XD",
      ],
    },
    {
      code: "CAP.02",
      title: "Backend, APIs & Data Layer",
      focus: "Multi-tenant APIs, OWASP security hardening, and local-first storage.",
      items: [
        "Node.js / Express",
        "REST APIs & Auth",
        "OWASP Security",
        "Supabase / SQL",
        "MongoDB / SQLite",
      ],
    },
    {
      code: "CAP.03",
      title: "AI Agents & Automation",
      focus: "Spec-driven AI engineering backed by critical review and validation.",
      items: [
        "Cursor / Antigravity",
        "Claude Code / Agents",
        "OpenBot",
        "N8N / Automation",
        "CLAUDE.md / AGENTS.md",
      ],
    },
    {
      code: "CAP.04",
      title: "Infrastructure & Dev Tooling",
      focus: "Production observability, strict type gates, and full-cycle delivery.",
      items: [
        "QA & Debugging",
        "Sentry Observability",
        "Git / GitHub",
        "Vercel / CI-CD",
        "Agile / SDLC",
      ],
    },
  ],
  operationalLog: [
    {
      period: "NOV 2026 — PRESENT",
      role: "AI Native Developer",
      organization: "Daruneli — Gov. Midwife Assistant App",
      location: "Colombo, LK",
      outcomes: [
        "Developing an offline-first PHM clinical companion using Expo (React Native), TypeScript, expo-sqlite, and Supabase sync via AI-native specs.",
        "Implemented offline SVG clinical growth charts (CHDR, SFH, MEOWS), Zod validation, and Ministry of Health Form H-509 exports.",
      ],
      tags: ["Expo", "expo-sqlite", "Supabase", "Zod"],
    },
    {
      period: "JAN 2025 — PRESENT",
      role: "AI Native Developer",
      organization: "VIGIL — Travel & Fleet SaaS (vigil.bitgard.tech)",
      location: "Colombo, LK",
      outcomes: [
        "Built and launched a live production SaaS using AI-native rapid engineering paired with manual code audits and Sentry observability.",
        "Hardened Next.js/Node.js under OWASP standards with strict CSP nonces, multi-tenant data isolation, RBAC, and automated vehicle-hire billing APIs.",
      ],
      tags: ["Next.js", "Node.js", "OWASP", "Sentry"],
    },
    {
      period: "APR 2024 — OCT 2024",
      role: "UI/UX Developer (R&D)",
      organization: "Ceylon Weighing Machines",
      location: "Sri Lanka",
      outcomes: [
        "Designed user-centric weighbridge interfaces in Adobe XD and customized VB.Net applications alongside hardware engineers.",
        "Executed structured user and QA testing prior to operational deployment.",
      ],
      tags: ["Adobe XD", "VB.Net", "QA Testing"],
    },
    {
      period: "JAN 2023 — MAR 2024",
      role: "Freelance Software Developer",
      organization: "Independent Practice",
      location: "Sri Lanka",
      outcomes: [
        "Built and shipped an offline-first Pharmacy POS & Inventory System using Electron.js, React, and SQLite for uninterrupted clinic operations.",
      ],
      tags: ["Electron.js", "React", "SQLite"],
    },
    {
      period: "MAY 2021 — MAY 2022",
      role: "Assistant Project Manager / Web Developer",
      organization: "Global Cloud Tech",
      location: "Sri Lanka",
      outcomes: [
        "Developed and maintained dynamic PHP, SQL, HTML, and CSS websites sustaining 99.9% production uptime.",
      ],
      tags: ["PHP", "SQL", "HTML/CSS"],
    },
    {
      period: "2021 — 2025 (READING)",
      role: "BSc (Hons) Computer Science with Applied AI",
      organization: "Coventry University (SCU & NIBM)",
      location: "Colombo, LK",
      outcomes: [
        "2025 Final Year (Reading); preceded by Higher National Diploma in Software Engineering (2024) and Diploma in Software Engineering.",
      ],
      tags: ["Applied AI", "HND SE (2024)", "Diploma SE"],
    },
  ],
};
