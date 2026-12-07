import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { BlueprintShell } from "@/components/ui/BlueprintShell";
import { HeliosMotionProvider } from "@/components/ui/MotionPrimitives";
import { getPublishedPortfolioData } from "@/lib/cms/queries";
import { TelemetryAudioProvider } from "@/hooks/useTelemetryAudio";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublishedPortfolioData();
  const title = `${data.identity.name} — ${data.identity.role}`;
  return {
    title,
    description: data.identity.bio,
    openGraph: {
      title,
      description: data.identity.bio,
      type: "website",
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        id="top"
        suppressHydrationWarning
        className="relative min-h-full bg-[var(--bg-void)] text-[var(--ink-primary)] selection:bg-[#FF4D00]/30"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[var(--holo-core)] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#060608]"
        >
          Skip to main content
        </a>
        <HeliosMotionProvider>
          <TelemetryAudioProvider>
            <BlueprintShell>{children}</BlueprintShell>
          </TelemetryAudioProvider>
        </HeliosMotionProvider>
      </body>
    </html>
  );
}
