"use client";

import { useEffect, useRef, useState } from "react";

export default function CursorVoid() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [isHover, setIsHover] = useState(false);
  const [label, setLabel] = useState("");
  const target = useRef({ x: 0, y: 0 });
  const lerped = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    const onMove = (e: MouseEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      cursorRef.current?.classList.add("is-active");
    };
    const onLeave = () => cursorRef.current?.classList.remove("is-active");

    const onOver = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest(
        "a, button, [data-cursor-text], [role='button']",
      );
      if (t) {
        setIsHover(true);
        const txt = t.getAttribute("data-cursor-text");
        if (txt) setLabel(txt);
      }
    };
    const onOut = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest(
        "a, button, [data-cursor-text], [role='button']",
      );
      if (t) {
        setIsHover(false);
        setLabel("");
      }
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    let raf: number;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.max(1, Math.min(50, now - last));
      last = now;
      const alpha = 1 - Math.exp(-dt / 16);
      lerped.current.x +=
        (target.current.x - lerped.current.x) * alpha * 0.6;
      lerped.current.y +=
        (target.current.y - lerped.current.y) * alpha * 0.6;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${lerped.current.x}px, ${lerped.current.y}px) translate(-50%, -50%)`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate(${target.current.x}px, ${target.current.y + 40}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div
        ref={cursorRef}
        aria-hidden
        className={`fixed top-0 left-0 w-3.5 h-3.5 rounded-full bg-cyan pointer-events-none z-[99999] -translate-x-1/2 -translate-y-1/2 mix-blend-difference opacity-0 transition-[width,height,background,opacity] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
          isHover ? "!w-20 !h-20" : ""
        }`}
        style={{ transition: "width .42s var(--ease-luxe), height .42s var(--ease-luxe), opacity .3s ease" }}
      />
      <div
        ref={labelRef}
        aria-hidden
        className={`fixed top-0 left-0 pointer-events-none z-[99999] -translate-x-1/2 -translate-y-1/2 font-mono text-[0.5rem] tracking-[0.22em] uppercase text-black mix-blend-difference font-medium transition-opacity duration-300 ${
          label ? "opacity-100" : "opacity-0"
        }`}
      >
        {label}
      </div>
      <style jsx>{`
        :global(.is-active) {
          opacity: 1 !important;
        }
      `}</style>
    </>
  );
}
