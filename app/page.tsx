"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Loader from "@/components/Loader";
import HeroMobileMarquees from "@/components/HeroMobileMarquees";
// import BackgroundAmbient from "@/components/BackgroundAmbient"; // música deshabilitada · re-enable cuando se pida
import CursorOrb from "@/components/CursorOrb";
import ScrollCue from "@/components/ScrollCue";
import VerticalsPreview from "@/components/home/VerticalsPreview";
import JuradoSection from "@/components/home/JuradoSection";
import TimelineSection from "@/components/home/TimelineSection";
import RegisterSection from "@/components/home/RegisterSection";
import PatrocinadoresSection from "@/components/home/PatrocinadoresSection";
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
        data-vignette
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
        >
          {/* Luxury title — sticky so it stays while medusa scrolls */}
          {loaded && (
            <div
              className="sticky top-0 h-screen flex flex-col justify-end pointer-events-none select-none"
              style={{ padding: "clamp(2.5rem,6vh,5rem) clamp(1.5rem,5vw,6rem)" }}
            >
              <p
                className="font-mono text-white/40 uppercase mb-6"
                style={{ fontSize: "0.6rem", letterSpacing: "0.42em" }}
              >
                Influence IA · Awards 2027 · México
              </p>
              <h1
                className="font-serif italic text-white"
                style={{
                  fontSize: "clamp(52px, 9.5vw, 148px)",
                  lineHeight: 0.88,
                  letterSpacing: "-0.04em",
                  fontVariationSettings: '"opsz" 144, "SOFT" 0, "WONK" 0',
                  maxWidth: "12ch",
                }}
              >
                Intelligence,<br />refined.
              </h1>
              <p
                className="font-sans text-white/50 mt-7"
                style={{
                  fontSize: "clamp(13px, 1.2vw, 16px)",
                  lineHeight: 1.65,
                  maxWidth: "42ch",
                  fontWeight: 350,
                }}
              >
                La inteligencia artificial que define la próxima era de los negocios en México y Latinoamérica.
              </p>
              {/* Thin white hairline accent */}
              <div
                aria-hidden
                className="mt-10"
                style={{
                  width: "min(80px, 15vw)",
                  height: "1px",
                  background: "rgba(255,255,255,0.3)",
                }}
              />
            </div>
          )}
        </section>

        {/* AFTER the cinematic medusa scroll · 5 verticales preview gateway */}
        <div data-mirada-module data-mirada-title="Verticales · 05 caminos">
          <VerticalsPreview />
        </div>

        {/* Jury — 06 leaders */}
        <div data-mirada-module data-mirada-title="Jurado · 06 voces">
          <JuradoSection />
        </div>

        {/* Award phases timeline */}
        <div data-mirada-module data-mirada-title="Timeline · 05 fases">
          <TimelineSection />
        </div>

        {/* Registration / lead capture */}
        <div data-mirada-module data-mirada-title="Registro · candidaturas">
          <RegisterSection />
        </div>

        {/* Sponsors & partners ecosystem */}
        <div data-mirada-module data-mirada-title="Patrocinadores · ecosistema">
          <PatrocinadoresSection />
        </div>

        {/* Universal footer · last module in MIRADA mode */}
        <div data-mirada-module data-mirada-title="Footer · contacto">
          <Footer />
        </div>
      </main>
    </>
  );
}
