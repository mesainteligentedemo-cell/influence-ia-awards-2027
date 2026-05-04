import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { ModeProvider } from "@/components/modes/ModeProvider";
import GazeOrchestrator from "@/components/modes/gaze/GazeOrchestrator";
import VoiceOrchestrator from "@/components/modes/voice/VoiceOrchestrator";

// Fraunces · variable italic display · luxury editorial
// opsz axis lets it look soft at small sizes, dramatic at huge sizes
const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  style: ["italic", "normal"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Víctor·IA — Studio of impossible systems",
  description:
    "Agencia UX/UI multi-sensorial · AI agents, automation, immersive web, AI video, custom software. Studio en Playa del Carmen, México.",
  metadataBase: new URL("https://victor-ia.com.mx"),
  openGraph: {
    title: "Víctor·IA — Studio of impossible systems",
    description: "Agencia UX/UI multi-sensorial · sound, voice, biometric experiences.",
    type: "website",
    locale: "es_MX",
  },
  twitter: {
    card: "summary_large_image",
    title: "Víctor·IA",
    description: "Studio of impossible systems.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es-MX"
      className={`${GeistSans.variable} ${GeistMono.variable} ${fraunces.variable}`}
    >
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[1000] focus:bg-cyan focus:text-black focus:px-4 focus:py-2 focus:rounded"
        >
          Skip to content
        </a>
        <ModeProvider>
          {children}
          {/* MODO MIRADA · runtime overlay · spans every route once activated */}
          <GazeOrchestrator />
          {/* MODO VOZ · STT + LLM intent + TTS · spans every route */}
          <VoiceOrchestrator />
        </ModeProvider>
      </body>
    </html>
  );
}
