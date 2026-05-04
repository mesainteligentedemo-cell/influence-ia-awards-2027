"use client";

import { useEffect, useState } from "react";
import { getModuleSnap } from "./lib/module-snap";

/**
 * useCtaFocus · re-scans focusable CTAs each time the active module changes,
 * exposes focusedIndex + focusNext/focusPrev/clickFocused.
 *
 * "CTAs" = any <button> or <a> with href in the current module · plus
 * elements explicitly tagged with `data-mirada-cta`.
 *
 * Visual highlight is applied via CSS class `is-mirada-focused` on the focused
 * element (we apply that class only when in mirada mode + that element is the
 * focused one).
 */
export function useCtaFocus(activeModuleIndex: number) {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [ctas, setCtas] = useState<HTMLElement[]>([]);

  useEffect(() => {
    const snap = getModuleSnap();
    const current = snap.current();
    if (!current) {
      setCtas([]);
      return;
    }
    // Discover CTAs in current module
    const found = Array.from(
      current.element.querySelectorAll<HTMLElement>(
        "button, a[href], [role='button'], [data-mirada-cta]",
      ),
    ).filter((el) => {
      // Filter visible elements only (not display:none, not aria-hidden, not 0-size)
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      if (el.getAttribute("aria-hidden") === "true") return false;
      return true;
    });
    setCtas(found);
    setFocusedIndex(0);
  }, [activeModuleIndex]);

  // Apply visual highlight to focused CTA
  useEffect(() => {
    ctas.forEach((el, i) => {
      if (i === focusedIndex) {
        el.classList.add("is-mirada-focused");
      } else {
        el.classList.remove("is-mirada-focused");
      }
    });
    return () => {
      ctas.forEach((el) => el.classList.remove("is-mirada-focused"));
    };
  }, [ctas, focusedIndex]);

  return {
    focusedIndex,
    ctaCount: ctas.length,
    focusNext() {
      if (ctas.length === 0) return;
      setFocusedIndex((i) => (i + 1) % ctas.length);
    },
    focusPrev() {
      if (ctas.length === 0) return;
      setFocusedIndex((i) => (i - 1 + ctas.length) % ctas.length);
    },
    clickFocused() {
      const el = ctas[focusedIndex];
      if (el) el.click();
    },
  };
}
