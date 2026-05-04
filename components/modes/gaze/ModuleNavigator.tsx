"use client";

interface Props {
  activeIndex: number;
  count: number;
}

/**
 * ModuleNavigator · right-side rail · vertical line + dots representing
 * each module. Active dot is cyan + larger · visited dots cyan-soft · pending
 * are bone-dim. Pure visual indicator · doesn't accept input.
 */
export default function ModuleNavigator({ activeIndex, count }: Props) {
  if (count === 0) return null;
  return (
    <div
      className="fixed z-[800] flex flex-col items-center gap-2"
      style={{
        right: "calc(env(safe-area-inset-right, 0px) + 1.25rem)",
        top: "50%",
        transform: "translateY(-50%)",
      }}
      aria-hidden
    >
      {Array.from({ length: count }).map((_, i) => {
        const active = i === activeIndex;
        const visited = i < activeIndex;
        return (
          <span
            key={i}
            style={{
              width: active ? "3px" : "1px",
              height: active ? "20px" : "12px",
              borderRadius: "1.5px",
              background: active
                ? "#00F0FF"
                : visited
                  ? "rgba(0,240,255,0.45)"
                  : "rgba(245,240,229,0.22)",
              boxShadow: active ? "0 0 8px rgba(0,240,255,0.7)" : "none",
              transition: "all 400ms cubic-bezier(0.16,1,0.3,1)",
            }}
          />
        );
      })}
    </div>
  );
}
