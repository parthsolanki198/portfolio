"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

// Grows from slightly small and soft into place as it scrolls into the middle of the screen.
export default function ScrollGrow({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 55%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const still = useReducedMotion();

  return (
    <motion.div ref={ref} className={className} style={still ? undefined : { scale, opacity, y, transformOrigin: "left center" }}>
      {children}
    </motion.div>
  );
}
