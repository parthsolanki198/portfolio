import Image from "next/image";
import {
  awards,
  certifications,
  education,
  experience,
  highlights,
  profile,
  projects,
  skills,
} from "@/lib/content";
import { siteUrl } from "@/lib/site";
import SmoothScroll from "@/components/ui/SmoothScroll";
import FloatingNav from "@/components/ui/FloatingNav";
import BlurText from "@/components/ui/BlurText";
import BeamDiagram from "@/components/ui/BeamDiagram";
import Spotlight from "@/components/ui/Spotlight";
import Experience from "@/components/ui/Experience";
import Magnet from "@/components/ui/Magnet";
import CopyEmail from "@/components/ui/CopyEmail";
import Reveal from "@/components/Reveal";
import Term from "@/components/ui/Term";
import SmoothCursor from "@/components/ui/SmoothCursor";
import AskAI from "@/components/ui/AskAI";
import ScrollProgress from "@/components/scroll/ScrollProgress";
import HeroParallax from "@/components/scroll/HeroParallax";
import ScrollWords from "@/components/scroll/ScrollWords";
import MaskHeading from "@/components/scroll/MaskHeading";
import StackCards from "@/components/scroll/StackCards";
import ScrollGrow from "@/components/scroll/ScrollGrow";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Software Engineer",
  url: siteUrl,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Vadodara", addressCountry: "IN" },
  worksFor: { "@type": "Organization", name: "AV Devs Solutions" },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  knowsAbout: ["Java", "Spring Boot", "Quarkus", "NestJS", "Google Cloud Platform", "Microservices", "Model Context Protocol"],
  sameAs: [profile.linkedin, ...(profile.github ? [`https://github.com/${profile.github}`] : [])],
};

export default function Home() {
  const heroCopy = (
    <>
      <Reveal>
        <p className="pill"><span className="live" /> {profile.availability}</p>
      </Reveal>
      <div className="hero-id">
        {profile.photo && (
          <Image className="hero-photo" src={profile.photo} alt={profile.name} width={96} height={96} preload />
        )}
        <div>
          <BlurText as="h1" className="hero-name" text={profile.name} />
          <Reveal delay={0.2}><p className="hero-role">{profile.role}</p></Reveal>
        </div>
      </div>
      <Reveal delay={0.3}>
        <p className="hero-sub">{profile.summary}</p>
        <div className="hero-cta">
          <Magnet>
            <a className="btn btn-primary" href="#contact">Get in touch</a>
          </Magnet>
          <a className="btn btn-ghost" href={profile.resume} target="_blank" rel="noopener noreferrer">View résumé</a>
          <a className="icon-link" href="#ask">Ask my AI →</a>
          <a className="icon-link" href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
        </div>
      </Reveal>
    </>
  );

  const projectCards = projects.map((p) => (
    <Spotlight key={p.title} className="card">
      <div className="card-top">
        <span className="card-ctx">{p.context}</span>
        {p.status && <span className="status">{p.status}</span>}
      </div>
      <h3>{p.title}</h3>
      <p>{p.description}</p>
      <ul className="tags" aria-label="Technologies">
        {p.stack.map((s) => <li key={s}>{s}</li>)}
      </ul>
    </Spotlight>
  ));

  return (
    <SmoothScroll>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a className="skip" href="#content">Skip to content</a>
      <ScrollProgress />
      <div className="aurora" aria-hidden="true"><i /><i /></div>
      <FloatingNav />
      <SmoothCursor />

      <main id="content">
        <HeroParallax copy={heroCopy} visual={<Reveal delay={0.25}><BeamDiagram /></Reveal>} />

        {/* About */}
        <section className="wrap section" aria-labelledby="about">
          <MaskHeading index="01" title="About" id="about" />
          <div className="about">
            <div className="about-copy">
              <ScrollWords className="about-lead" text={profile.headline} />
              <Reveal>
                <p>
                  Since August 2023 I&apos;ve been at AV Devs Solutions, working on a document-delivery platform for a{" "}
                  <Term note="Businesses send letters and e-bills; the platform delivers them by print or digitally.">national postal service</Term>.
                  Businesses send in letters and e-bills, and our{" "}
                  <Term note="Running on Cloud Run and GKE, connected through Pub/Sub.">35+ services</Term> on{" "}
                  <Term note="Cloud Run, Pub/Sub, Cloud Storage and GKE, managed with Terraform and Kustomize.">Google Cloud</Term>{" "}
                  turn them into printed mail or digital delivery.
                </p>
              </Reveal>
              <Reveal delay={0.05}>
                <p>
                  Most of my time goes into{" "}
                  <Term note="Validation, merging, font embedding, QR scanning and delivery, from Node.js to Java 17 and Quarkus.">moving our PDF services to Quarkus</Term>,{" "}
                  <Term note="CloudEvents over Pub/Sub, with replay of events that arrive out of order.">the event layer of a new workflow engine</Term>, and keeping
                  production healthy. Lately I&apos;ve also been building an{" "}
                  <Term note="Lets engineers and support staff ask an AI assistant why a message is stuck.">MCP server</Term>{" "}
                  so support can ask an AI why a message is stuck.
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <p>Before that, I spent six months at Simform building REST APIs with Spring Boot and Hibernate.</p>
              </Reveal>
            </div>
            <Reveal from="right" delay={0.1}>
              <dl className="highlights">
                {highlights.map((h) => (
                  <div key={h.label}>
                    <dt>{h.label}</dt>
                    <dd>{h.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        {/* Experience */}
        <section className="wrap section" aria-labelledby="experience">
          <MaskHeading index="02" title="Experience" id="experience" />
          <Experience roles={experience} />
        </section>

        {/* Projects */}
        <section className="wrap section" aria-labelledby="projects">
          <MaskHeading index="03" title="Things I've built" id="projects" />
          <StackCards items={projectCards} />
          <p className="note">Client work is confidential, so it&apos;s described here rather than linked.</p>
        </section>

        {/* Skills */}
        <section className="wrap section" aria-labelledby="skills">
          <MaskHeading index="04" title="What I work with" id="skills" />
          <div className="skills">
            {skills.map((s, i) => (
              <Reveal key={s.group} from="left" delay={i * 0.06}>
                <div className="skill-row">
                  <h3 className="skill-k">{s.group}</h3>
                  <div>
                    <ul className="tags" aria-label={s.group}>
                      {s.items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="wrap section" aria-labelledby="education">
          <MaskHeading index="05" title="Education & certifications" id="education" />
          <div className="edu">
            <Reveal from="scale" className="edu-block">
              <h3>{education.degree}</h3>
              <p>{education.school}</p>
              <p className="muted">{education.period} · {education.grade}</p>
            </Reveal>
            <Reveal from="scale" delay={0.1} className="edu-block">
              <h3>Certifications</h3>
              <ul className="plain">{certifications.map((c) => <li key={c}>{c}</li>)}</ul>
            </Reveal>
            <Reveal from="scale" delay={0.2} className="edu-block">
              <h3>Recognition</h3>
              <ul className="plain">{awards.map((a) => <li key={a}>{a}</li>)}</ul>
            </Reveal>
          </div>
        </section>

        {/* Ask AI */}
        <section className="wrap section" aria-labelledby="ask">
          <MaskHeading index="06" title="Ask my AI" id="ask" />
          <Reveal from="scale">
            <AskAI email={profile.email} />
          </Reveal>
        </section>

        {/* Contact */}
        <section className="wrap section contact" aria-labelledby="contact">
          <span className="sec-index">07</span>
          <ScrollGrow>
            <h2 id="contact" className="cta-h">Have a backend role in mind?</h2>
          </ScrollGrow>
          <Reveal delay={0.05}>
            <p className="contact-text">
              I&apos;m looking for my next backend role, in Vadodara, Ahmedabad, Bengaluru, Pune or remote. Email is the
              quickest way to reach me.
            </p>
            <div className="hero-cta">
              <Magnet>
                <a className="btn btn-primary" href={`mailto:${profile.email}`}>{profile.email}</a>
              </Magnet>
              <CopyEmail email={profile.email} />
            </div>
            <ul className="socials">
              <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li>
              {profile.github && (
                <li><a href={`https://github.com/${profile.github}`} target="_blank" rel="noopener noreferrer">GitHub ↗</a></li>
              )}
              <li><a href={profile.resume} target="_blank" rel="noopener noreferrer">Résumé ↗</a></li>
            </ul>
          </Reveal>
        </section>
      </main>

      <footer className="wrap foot">
        <span>© 2026 {profile.name} · {profile.location}</span>
        <a href="/how-it-works" className="foot-link">How I built the AI on this site →</a>
      </footer>
    </SmoothScroll>
  );
}
