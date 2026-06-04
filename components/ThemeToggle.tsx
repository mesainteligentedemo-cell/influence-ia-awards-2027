"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "iia-theme";

export default function ThemeToggle() {
  const [light, setLight] = useState(false);

  // Sync from DOM on mount (the layout inline script may have already set it)
  useEffect(() => {
    setLight(document.documentElement.getAttribute("data-theme") === "light");
  }, []);

  const toggle = () => {
    const next = !light;
    setLight(next);
    document.documentElement.setAttribute("data-theme", next ? "light" : "dark");
    try { localStorage.setItem(STORAGE_KEY, next ? "light" : "dark"); } catch { /* ignore */ }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="w-[44px] h-[44px] border border-line-strong rounded-full flex items-center justify-center transition-colors duration-300 text-bone-dim hover:border-cyan hover:text-cyan active:border-cyan active:text-cyan active:bg-cyan/5"
      aria-label={light ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
      data-cursor-text={light ? "Oscuro" : "Claro"}
    >
      {light ? (
        /* Moon */
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-[13px] h-[13px]" aria-hidden>
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        /* Sun */
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-[13px] h-[13px]" aria-hidden>
          <circle cx="12" cy="12" r="5" />
          <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
      )}
    </button>
  );
}