"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

// Arrow cursor that trails the pointer on a spring and tilts toward the direction of travel,
// switching to a hand over links and buttons. After Magic UI "Smooth Cursor" (MIT);
// icon shapes from Lucide (ISC). Only enabled for mouse/trackpad users who allow motion.
const INTERACTIVE = "a, button, [role='button'], summary, label, [data-cursor='hand']";

export default function SmoothCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hand, setHand] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 900, damping: 45, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 900, damping: 45, mass: 0.6 });
  const angle = useMotionValue(0);
  const rotate = useSpring(angle, { stiffness: 260, damping: 26 });

  useEffect(() => {
    const fine = matchMedia("(pointer: fine)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || still.matches) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- only known after checking the device on the client
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");

    let lastX = 0;
    let lastY = 0;
    let lastAngle = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (dx * dx + dy * dy > 16) {
        // The arrow points up at 0deg; take the shortest turn so it never spins the long way round.
        let target = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        const diff = ((target - lastAngle + 540) % 360) - 180;
        target = lastAngle + diff;
        lastAngle = target;
        angle.set(target);
        lastX = e.clientX;
        lastY = e.clientY;
      }
      const el = e.target as Element | null;
      setHand(!!el?.closest?.(INTERACTIVE));
    };
    const leave = () => setVisible(false);
    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [x, y, angle]);

  if (!enabled) return null;

  return (
    <motion.div
      className="cursor"
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      animate={{ opacity: visible ? 1 : 0, scale: pressed ? 0.82 : 1 }}
      transition={{ opacity: { duration: 0.2 }, scale: { type: "spring", stiffness: 500, damping: 25 } }}
    >
      <motion.svg
        className="cursor-arrow"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        style={{ rotate }}
        animate={{ opacity: hand ? 0 : 1, scale: hand ? 0.6 : 1 }}
        transition={{ duration: 0.18 }}
      >
        <polygon points="12 2 19 21 12 17 5 21 12 2" />
      </motion.svg>
      <motion.svg
        className="cursor-hand"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        animate={{ opacity: hand ? 1 : 0, scale: hand ? 1 : 0.6 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
      >
        {/* Drawn twice: a dark halo underneath keeps the light outline readable on any background. */}
        {["cursor-halo", "cursor-line"].map((cls) => (
          <g key={cls} className={cls}>
            <path d="M22 14a8 8 0 0 1-8 8" />
            <path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
            <path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" />
            <path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" />
            <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          </g>
        ))}
      </motion.svg>
    </motion.div>
  );
}
