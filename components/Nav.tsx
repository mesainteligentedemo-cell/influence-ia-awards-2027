"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";
import { initAudio, toggleSound } from "@/lib/audio";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSound = async () => {
    await initAudio();
    const on = await toggleSound();
    setSoundOn(on);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] flex items-center justify-between transition-all duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        scrolled
          ? "py-2.5 px-[clamp(1.2rem,5vw,3rem)] bg-black/70 backdrop-blur-xl border-b border-line"
          : "py-4 px-[clamp(1.2rem,5vw,3rem)]"
      }`}
    >
      {/* Brand logo · sphere + wordmark */}
      <Logo size="sm" href="#hero" />

      <div className="flex items-center gap-2">
        <button
          onClick={handleSound}
          className={`w-[44px] h-[44px] border border-line-strong rounded-full flex items-center justify-center transition-colors duration-300 ${
            soundOn
              ? "border-cyan text-cyan bg-cyan/[0.06]"
              : "text-bone-dim hover:border-cyan hover:text-cyan"
          }`}
          aria-label="Toggle sound"
          data-cursor-text="Sonido"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-[13px] h-[13px]"
            aria-hidden
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            {soundOn && <path d="M15.5 8.5a5 5 0 0 1 0 7" />}
            {soundOn && <path d="M19 5a9 9 0 0 1 0 14" />}
          </svg>
        </button>
        <a
          href="/contacto"
          className="font-mono text-[0.55rem] tracking-[0.26em] uppercase text-bone py-3 px-4 min-h-[44px] flex items-center border border-line-strong rounded-full transition-all duration-300 hover:border-cyan hover:text-cyan hover:bg-cyan/5 active:border-cyan active:text-cyan active:bg-cyan/5 font-medium"
          data-cursor-text="Hablemos"
        >
          Hablemos
        </a>
      </div>
    </header>
  );
}
