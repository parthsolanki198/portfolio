"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { profile } from "@/lib/content";

const links = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#ask", label: "Ask AI" },
  { href: "#contact", label: "Contact" },
];

// Pill nav that hides while scrolling down and returns on scroll up, after Aceternity "Floating Navbar".
export default function FloatingNav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240);
  });

  return (
    <motion.nav
      className="fnav"
      aria-label="Sections"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: hidden ? -90 : 0, opacity: hidden ? 0 : 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      <a href="#top" className="fnav-logo" aria-label="Back to top">{profile.initials}</a>
      {links.map((l) => (
        <a key={l.href} href={l.href} className="fnav-link">{l.label}</a>
      ))}
      <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="fnav-cta">Résumé</a>
    </motion.nav>
  );
}
