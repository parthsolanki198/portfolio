"use client";

import { motion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

// Section heading that rises out of a clipping mask, with the number and the rule arriving after it.
export default function MaskHeading({ index, title, id }: { index: string; title: string; id: string }) {
  return (
    <motion.div className="sec-head" initial="hide" whileInView="show" viewport={{ once: true, margin: "0px 0px -12% 0px" }}>
      <motion.span
        className="sec-index"
        variants={{ hide: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease, delay: 0.25 } } }}
      >
        {index}
      </motion.span>
      <span className="mask">
        <motion.h2
          id={id}
          variants={{ hide: { y: "110%" }, show: { y: "0%", transition: { duration: 0.8, ease } } }}
        >
          {title}
        </motion.h2>
      </span>
      <motion.span
        className="sec-rule"
        aria-hidden="true"
        variants={{ hide: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.1, ease, delay: 0.15 } } }}
      />
    </motion.div>
  );
}
