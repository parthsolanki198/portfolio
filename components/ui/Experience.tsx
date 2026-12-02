"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import type { Role } from "@/lib/content";

const VISIBLE = 3;
const ease = [0.22, 1, 0.36, 1] as const;

function Points({ points }: { points: string[] }) {
  const [all, setAll] = useState(false);
  const extra = points.length - VISIBLE;

  return (
    <>
      <ul className="xp-points">
        {points.slice(0, VISIBLE).map((p) => <li key={p}>{p}</li>)}
        <AnimatePresence initial={false}>
          {all &&
            points.slice(VISIBLE).map((p, i) => (
              <motion.li
                key={p}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto", transition: { duration: 0.4, ease, delay: i * 0.04 } }}
                exit={{ opacity: 0, height: 0, transition: { duration: 0.22, ease } }}
              >
                {p}
              </motion.li>
            ))}
        </AnimatePresence>
      </ul>
      {extra > 0 && (
        <button type="button" className="view-all" aria-expanded={all} onClick={() => setAll((a) => !a)}>
          {all ? "Show less" : `View all (${extra} more)`}
          <motion.span aria-hidden="true" className="chev" animate={{ rotate: all ? 180 : 0 }}>↓</motion.span>
        </button>
      )}
    </>
  );
}

// Experience list with a rail that fills as you scroll, after Aceternity "Timeline".
export default function Experience({ roles }: { roles: Role[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });

  return (
    <ol className="xp" ref={ref}>
      <span className="xp-rail" aria-hidden="true">
        <motion.span className="xp-fill" style={{ scaleY: scrollYProgress }} />
      </span>
      {roles.map((r) => (
        <li key={r.company + r.title} className="xp-item">
          <span className="xp-dot" aria-hidden="true" />
          <div className="xp-head">
            <div>
              <h3>{r.title}</h3>
              <p className="xp-co">{r.company} · {r.location}</p>
            </div>
            <span className="xp-period">{r.period}</span>
          </div>
          <p className="xp-sum">{r.summary}</p>
          <Points points={r.points} />
          <ul className="tags" aria-label="Technologies">
            {r.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </li>
      ))}
    </ol>
  );
}
