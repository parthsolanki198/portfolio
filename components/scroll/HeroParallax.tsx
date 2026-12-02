"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

// As you scroll past the hero, the text drifts up and fades while the diagram sinks back,
// so the page feels layered instead of a flat block sliding away.
export default function HeroParallax({ copy, visual }: { copy: ReactNode; visual: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const copyY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const copyOpacity = useTransform(scrollYProgress, [0.15, 0.95], [1, 0]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const visualOpacity = useTransform(scrollYProgress, [0.2, 0.9], [1, 0.25]);
  const still = useReducedMotion();

  return (
    <header id="top" className="hero wrap" ref={ref}>
      <motion.div className="hero-copy" style={still ? undefined : { y: copyY, opacity: copyOpacity }}>
        {copy}
      </motion.div>
      <motion.div className="hero-visual" style={still ? undefined : { y: visualY, scale: visualScale, opacity: visualOpacity }}>
        {visual}
      </motion.div>
    </header>
  );
}
