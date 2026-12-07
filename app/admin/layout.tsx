import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "HELIOS-01 CMS — Shameen Roopasingha",
  description:
    "Mobile-ready portfolio CMS backed by Supabase Postgres and Row-Level Security.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "HELIOS CMS",
  },
};

export const viewport: Viewport = {
  themeColor: "#060608",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
