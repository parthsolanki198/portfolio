"use client";

import type { ReactNode } from "react";
import { ReactLenis } from "lenis/react";
import { MotionConfig, useReducedMotion } from "motion/react";

// Lenis (MIT, darkroom.engineering) gives the inertial scroll; anchors makes nav links glide to sections.
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <MotionConfig reducedMotion="user">
      {reduce ? children : (
        <ReactLenis root options={{ lerp: 0.09, anchors: { offset: -72 }, wheelMultiplier: 1 }}>
          {children}
        </ReactLenis>
      )}
    </MotionConfig>
  );
}
