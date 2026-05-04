"use client";

import { getLenis } from "@/lib/motion";
import type { IntentAction } from "./intent-types";

/**
 * Voice action executor · maps a resolved intent to a DOM operation.
 *
 *   - scroll  → window.scrollTo / Lenis (uses Lenis on home page where it's
 *               wired so the medusa scrub stays smooth)
 *   - click   → fuzzy-match the targetText against every button + link
 *               + role="button" element on screen, then dispatch a click.
 *   - navigate → router.push (router instance passed in via deps)
 *
 * `collectVisibleTargets()` is the inverse helper: it scrapes the page
 * for everything click-worthy that the user might reference by name, so
 * the LLM has context when classifying intent.
 */

interface ActionDeps {
  /** Next.js router for soft navigation */
  router: { push: (path: string) => void };
}

export function executeAction(action: IntentAction, deps: ActionDeps): void {
  switch (action.type) {
    case "scroll":
      doScroll(action);
      return;
    case "click":
      doClick(action.targetText);
      return;
    case "navigate":
      doNavigate(action.path, deps.router);
      return;
    case "open_lead_popup":
    case "answer":
    case "ask_name":
    case "noop":
      // These actions are handled by the orchestrator (popup state, TTS,
      // conversation flow) — the executor just no-ops on them.
      return;
  }
}

/* ── scroll ──────────────────────────────────────────────────────── */

function doScroll(action: Extract<IntentAction, { type: "scroll" }>): void {
  if (typeof window === "undefined") return;
  const direction = action.direction;
  const amount = action.amount ?? "page";
  const vh = window.innerHeight;
  let targetY: number | null = null;

  if (direction === "top") {
    targetY = 0;
  } else if (direction === "bottom") {
    targetY = document.documentElement.scrollHeight - vh;
  } else if (direction === "up" || direction === "down") {
    const sign = direction === "down" ? 1 : -1;
    let delta: number;
    if (amount === "small") delta = vh * 0.4;
    else if (amount === "section") delta = jumpToNextSection(sign);
    else delta = vh * 0.92;
    if (amount === "section" && delta === 0) {
      // No section jump found · fall back to a page scroll
      delta = vh * 0.92;
    }
    targetY = Math.max(0, window.scrollY + sign * delta);
  }

  if (targetY === null) return;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(targetY, {
      duration: 0.9,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  } else {
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }
}

/** Returns the y-delta to the next or previous `[data-mirada-module]` /
 *  `<section>` boundary relative to the current scroll position. */
function jumpToNextSection(sign: 1 | -1): number {
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>(
      "[data-mirada-module], main > section, main > div > section",
    ),
  );
  if (sections.length === 0) return 0;
  const cy = window.scrollY + 8; // small bias so the current section isn't picked
  const positions = sections
    .map((el) => el.getBoundingClientRect().top + window.scrollY)
    .sort((a, b) => a - b);
  if (sign === 1) {
    const next = positions.find((y) => y > cy);
    return next != null ? next - window.scrollY : 0;
  }
  const prev = [...positions].reverse().find((y) => y < cy - 40);
  return prev != null ? prev - window.scrollY : 0;
}

/* ── click-by-text ───────────────────────────────────────────────── */

interface ClickableTarget {
  element: HTMLElement;
  text: string;
  visible: boolean;
}

export function collectVisibleTargets(): string[] {
  if (typeof document === "undefined") return [];
  return collectClickables()
    .filter((c) => c.visible && c.text.length > 0 && c.text.length < 60)
    .map((c) => c.text);
}

function collectClickables(): ClickableTarget[] {
  const sel =
    'button, a[href], [role="button"], [role="link"], [data-voice-target]';
  const els = Array.from(document.querySelectorAll<HTMLElement>(sel));
  return els.map((el) => {
    const aria =
      el.getAttribute("aria-label") || el.getAttribute("data-voice-target");
    const raw = aria || el.textContent || "";
    const text = raw.replace(/\s+/g, " ").trim().toLowerCase();
    return { element: el, text, visible: isVisible(el) };
  });
}

function isVisible(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  if (r.width < 4 || r.height < 4) return false;
  const style = window.getComputedStyle(el);
  if (style.visibility === "hidden" || style.display === "none") return false;
  if (parseFloat(style.opacity) < 0.05) return false;
  // Element must overlap the viewport at least partially
  if (r.bottom < 0 || r.top > window.innerHeight + 200) return false;
  return true;
}

function doClick(targetText: string): void {
  if (!targetText) return;
  const needle = targetText.trim().toLowerCase();
  const candidates = collectClickables().filter((c) => c.visible);
  if (candidates.length === 0) return;

  // 1) Exact / contains match
  let pick = candidates.find((c) => c.text === needle)
    ?? candidates.find((c) => c.text.includes(needle))
    ?? candidates.find((c) => needle.includes(c.text) && c.text.length >= 3);

  // 2) Fuzzy match (token overlap + Levenshtein under threshold)
  if (!pick) {
    const scored = candidates
      .map((c) => ({ c, score: similarity(needle, c.text) }))
      .sort((a, b) => b.score - a.score);
    if (scored[0] && scored[0].score >= 0.55) pick = scored[0].c;
  }

  if (!pick) return;

  // Make sure it's in view before firing the click so any "scroll into view"
  // CTA actually triggers visibly.
  pick.element.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => {
    try {
      pick!.element.click();
    } catch (err) {
      console.warn("[voice] click dispatch failed", err);
    }
  }, 240);
}

/* ── navigate ────────────────────────────────────────────────────── */

function doNavigate(path: string, router: ActionDeps["router"]): void {
  if (!path || typeof path !== "string") return;
  router.push(path);
}

/* ── fuzzy text similarity ───────────────────────────────────────── */

/** Token-set similarity + length penalty. Returns 0..1. Cheap, no Damerau. */
function similarity(a: string, b: string): number {
  const aa = tokenize(a);
  const bb = tokenize(b);
  if (aa.length === 0 || bb.length === 0) return 0;
  const setA = new Set(aa);
  const setB = new Set(bb);
  let intersect = 0;
  for (const t of setA) if (setB.has(t)) intersect++;
  const jaccard = intersect / new Set([...aa, ...bb]).size;
  // Boost if the longer string contains a substantial run of the shorter
  const longer = a.length >= b.length ? a : b;
  const shorter = a.length >= b.length ? b : a;
  const containsBoost = longer.includes(shorter) ? 0.25 : 0;
  return Math.min(1, jaccard + containsBoost);
}

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
}
