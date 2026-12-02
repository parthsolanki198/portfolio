"use client";

import { motion } from "motion/react";
import DecodeText from "./DecodeText";

const ease = [0.22, 1, 0.36, 1] as const;

// Section heading: the title decodes from random characters into place, then a gradient line sweeps in under it.
export default function MaskHeading({ title, id }: { title: string; id: string }) {
  return (
    <motion.div className="sec-head" initial="hide" whileInView="show" viewport={{ once: true, margin: "0px 0px -12% 0px" }}>
      <h2 id={id}>
        <DecodeText text={title} />
      </h2>
      <motion.span
        className="sec-rule"
        aria-hidden="true"
        variants={{ hide: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.2, ease, delay: 0.2 } } }}
      />
    </motion.div>
  );
}
