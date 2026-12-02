"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

function Layer({ children, i, total, progress }: { children: ReactNode; i: number; total: number; progress: MotionValue<number> }) {
  // Each card shrinks and dims a little once the cards after it start sliding over it.
  const start = i / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - i) * 0.045]);
  // Darken with a filter rather than opacity, so cards stay solid and the one behind never shows through.
  const filter = useTransform(progress, [start, 1], [`brightness(1)`, `brightness(${1 - (total - 1 - i) * 0.18})`]);

  const still = useReducedMotion();

  return (
    <div className="stack-layer" style={{ top: `calc(var(--stack-top) + ${i * 22}px)` }}>
      <motion.div className="stack-card" style={still ? undefined : { scale, filter }}>
        {children}
      </motion.div>
    </div>
  );
}

// Cards pin under the nav and pile on top of each other as you scroll, like a deck being dealt.
export default function StackCards({ items }: { items: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <div className="stack" ref={ref}>
      {items.map((item, i) => (
        <Layer key={i} i={i} total={items.length} progress={scrollYProgress}>
          {item}
        </Layer>
      ))}
    </div>
  );
}
