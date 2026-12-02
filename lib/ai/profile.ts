import { awards, certifications, education, experience, highlights, profile, projects, skills } from "@/lib/content";

// The model's only source of truth about Parth. Built from lib/content.ts so the site and the AI never disagree.
// Kept deterministic (no dates, no randomness) so the prompt prefix stays cacheable.
export function buildProfileText(): string {
  const lines: string[] = [];
  lines.push(`Name: ${profile.name}`);
  lines.push(`Title: ${profile.role}`);
  lines.push(`Location: ${profile.location}`);
  lines.push(`Availability: ${profile.availability}. Open to Vadodara, Ahmedabad, Bengaluru, Pune or remote.`);
  lines.push(`Contact: email ${profile.email}; LinkedIn ${profile.linkedin}`);
  lines.push(`Summary: ${profile.summary}`);
  lines.push(`Highlights: ${highlights.map((h) => `${h.value} ${h.label}`).join("; ")}`);

  lines.push("\nEXPERIENCE");
  for (const r of experience) {
    lines.push(`- ${r.title}, ${r.company} (${r.location}), ${r.period}. ${r.summary}`);
    for (const p of r.points) lines.push(`  * ${p}`);
    lines.push(`  Technologies: ${r.stack.join(", ")}`);
  }

  lines.push("\nPROJECTS");
  for (const p of projects) {
    lines.push(`- ${p.title} (${p.context}${p.status ? `, ${p.status.toLowerCase()}` : ""}): ${p.description} Technologies: ${p.stack.join(", ")}`);
  }

  lines.push("\nSKILLS");
  for (const s of skills) lines.push(`- ${s.group}: ${s.items.join(", ")}`);

  lines.push("\nEDUCATION");
  lines.push(`- ${education.degree}, ${education.school}, ${education.period}, ${education.grade}`);

  lines.push("\nCERTIFICATIONS");
  for (const c of certifications) lines.push(`- ${c}`);

  lines.push("\nRECOGNITION");
  for (const a of awards) lines.push(`- ${a}`);

  return lines.join("\n");
}
