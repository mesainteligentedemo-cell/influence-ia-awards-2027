/**
 * Module snap-fit · transforms a scrolling page into a snap-deck for MODO MIRADA.
 *
 * Behavior:
 *   - Discovers all sections tagged `data-mirada-module`
 *   - Provides go-to-next / go-to-prev / go-to-N actions with smooth scroll
 *   - Returns the active module index for HUD display
 *   - Uses Lenis when available (home page) for buttery scroll, falls back to
 *     `window.scrollTo({ behavior: "smooth" })` everywhere else
 *
 * Why we DON'T set `overflow: hidden` on body anymore:
 *   With overflow:hidden on body, programmatic scroll (window.scrollTo or
 *   element.scrollIntoView) gets clamped to 0 and the snap silently no-ops.
 *   Instead, scroll is left enabled and the gestures drive explicit jumps.
 *   CSS scroll-snap still aligns the user's manual scrolls if any.
 */
import { getLenis } from "@/lib/motion";

export interface ModuleInfo {
  index: number;
  element: HTMLElement;
  title: string;
}

export class ModuleSnap {
  private modules: ModuleInfo[] = [];
  private activeIndex = 0;
  private listeners: Set<(idx: number) => void> = new Set();
  private isActive = false;

  /** Scan the document for sections with data-mirada-module · ordered by their position. */
  scan(): void {
    if (typeof document === "undefined") return;
    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-mirada-module]"),
    );
    this.modules = els
      .map((el, i) => ({
        index: i,
        element: el,
        title: el.dataset.miradaTitle || `Módulo ${i + 1}`,
      }))
      .sort((a, b) => {
        // Preserve DOM order
        if (a.element === b.element) return 0;
        const pos = a.element.compareDocumentPosition(b.element);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      })
      .map((m, i) => ({ ...m, index: i }));
  }

  /** Activate snap mode · scroll to the first module. Does NOT disable browser
   *  scroll — that breaks programmatic navigation. CSS scroll-snap on the
   *  body[data-mode="mirada"] descendants is what handles natural alignment if
   *  the user scrolls manually.
   */
  activate(startIndex = 0): void {
    if (typeof document === "undefined") return;
    this.scan();
    if (this.modules.length === 0) return;
    this.isActive = true;
    this.go(startIndex);
  }

  deactivate(): void {
    if (typeof document === "undefined") return;
    this.isActive = false;
  }

  /** Smooth-scroll to module N · clamps to bounds. Uses Lenis when present
   *  (home page) so scroll feels in-sync with the medusa scrub; falls back to
   *  native `window.scrollTo` on all other routes.
   */
  go(index: number): void {
    if (this.modules.length === 0) return;
    const idx = Math.max(0, Math.min(this.modules.length - 1, index));
    this.activeIndex = idx;
    const el = this.modules[idx]?.element;
    if (!el) {
      this.notify();
      return;
    }
    const targetY = el.getBoundingClientRect().top + window.scrollY;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(targetY, {
        duration: 1.0,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
    this.notify();
  }

  next(): void {
    this.go(this.activeIndex + 1);
  }

  prev(): void {
    this.go(this.activeIndex - 1);
  }

  current(): ModuleInfo | null {
    return this.modules[this.activeIndex] || null;
  }

  count(): number {
    return this.modules.length;
  }

  list(): ModuleInfo[] {
    return [...this.modules];
  }

  activeIndexValue(): number {
    return this.activeIndex;
  }

  isCurrentlyActive(): boolean {
    return this.isActive;
  }

  /** Subscribe to active module changes */
  onChange(fn: (idx: number) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn(this.activeIndex));
  }
}

/** Singleton · single instance per app. */
let instance: ModuleSnap | null = null;
export function getModuleSnap(): ModuleSnap {
  if (!instance) instance = new ModuleSnap();
  return instance;
}
