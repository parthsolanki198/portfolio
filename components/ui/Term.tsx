"use client";

import { useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";

// Dotted-underline keyword with a short note that springs in on hover, focus or tap.
export default function Term({ children, note }: { children: ReactNode; note: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const rotate = useSpring(useTransform(x, [-80, 80], [-6, 6]), { stiffness: 220, damping: 16 });
  const shift = useSpring(useTransform(x, [-80, 80], [-10, 10]), { stiffness: 220, damping: 16 });

  function track(e: MouseEvent) {
    const r = ref.current?.getBoundingClientRect();
    if (r) x.set(e.clientX - (r.left + r.width / 2));
  }

  return (
    <span
      ref={ref}
      className="term"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        setOpen(false);
        x.set(0);
      }}
      onMouseMove={track}
    >
      <button
        type="button"
        className="term-word"
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {children}
      </button>
      <span className="term-anchor">
        <AnimatePresence>
          {open && (
            <motion.span
              id={id}
              role="tooltip"
              className="term-pop"
              style={{ rotate, x: shift }}
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
            >
              {note}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </span>
  );
}
