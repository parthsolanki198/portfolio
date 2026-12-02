"use client";

import type { MouseEvent, ReactNode } from "react";

// Card with a glow that follows the pointer, after React Bits "SpotlightCard" (MIT). Pure CSS variables, no re-renders.
export default function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  function move(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  }
  return (
    <div className={`spot ${className}`} onMouseMove={move}>
      {children}
    </div>
  );
}
