"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Loader from "@/components/Loader";
import HeroMobileMarquees from "@/components/HeroMobileMarquees";
// import BackgroundAmbient from "@/components/BackgroundAmbient"; // música deshabilitada · re-enable cuando se pida
import CursorOrb from "@/components/CursorOrb";
import ScrollCue from "@/components/ScrollCue";
import VerticalsPreview from "@/components/home/VerticalsPreview";
import Footer from "@/components/Footer";
import { initSmoothScroll } from "@/lib/motion";

// Client-only canvas component (medusa scroll-driven frame scrub)
const HeroFrameScrub = dynamic(() => import("@/components/HeroFrameScrub"), {
  ssr: false,
  loading: () => null,
});

/**
 * PAGE · pure cinematic experience · Apple-tier scroll.
 *  - Medusa animation (HeroFrameScrub) scrub-driven by scroll · 350vh runway
 *  - Stereo spatial soundscape (BackgroundAmbient) · starts on first user gesture
 *  - Single CTA button fades in when scroll reaches end of hero
 *  - Lenis smooth scroll lerp 0.1
 */
export default function Home() {
  const [loaded, setLoaded] = useState(false);

  // Force-scroll-to-top on every page entry (refresh / back-button / first load).
  // Disable browser auto scroll-restoration so the experience always starts at frame 1.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    // Run on next tick after hydration · ensures Lenis/scroll handlers don't
    // race with the reset
    window.scrollTo(0, 0);
    const t = window.setTimeout(() => window.scrollTo(0, 0), 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    // Reset scroll once more right after the loader finishes (insurance)
    window.scrollTo(0, 0);
    initSmoothScroll();
  }, [loaded]);

  return (
    <>
      {!loaded && <Loader onDone={() => setLoaded(true)} />}

      {/* Custom luxury cursor · self-hides on touch devices via (hover: hover) media query */}
      <CursorOrb />

      {/* The medusa animation · fixed full-screen at z-0 */}
      <HeroFrameScrub />

      {/* Subtle radial vignette · cinematic depth, doesn't compete with the medusa */}
      <div
        className="fixed inset-0 z-[1] pointer-events-none"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.5) 100%)",
        }}
      />

      {/* Stereo spatial soundscape · DISABLED por el momento · re-enable cuando se pida */}
      {/* <BackgroundAmbient /> */}

      {/* Scroll cue · animated chevron + DESLIZA · fades out at first scroll · only after loader done */}
      {loaded && <ScrollCue />}

      {/* The single CTA · fades in at end of scroll */}
      <HeroMobileMarquees />

      {/* Hero scroll-runway · 350vh + verticals preview + footer */}
      <main id="main" className="relative z-10">
        <section
          id="hero"
          className="h-[350vh]"
          data-section="01"
          data-mirada-module
          data-mirada-title="Hero · Medusa"
          aria-hidden
        />

        {/* AFTER the cinematic medusa scroll · 5 verticales preview gateway */}
        <div data-mirada-module data-mirada-title="Verticales · 05 caminos">
          <VerticalsPreview />
        </div>

        {/* Universal footer · last module in MIRADA mode */}
        <div data-mirada-module data-mirada-title="Footer · contacto">
          <Footer />
        </div>
      </main>
    </>
  );
}
