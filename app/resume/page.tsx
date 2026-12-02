import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/lib/content";
import ResumeViewer from "@/components/ui/ResumeViewer";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: `Résumé · ${profile.name}`,
  description: `View or download ${profile.name}'s résumé.`,
  alternates: { canonical: "/resume" },
};

const DOWNLOAD_NAME = "Parth_Solanki_Resume.pdf";

export default function ResumePage() {
  return (
    <main className="wrap resume">
      <div className="aurora" aria-hidden="true"><i /><i /></div>
      <Reveal className="resume-head">
        <div>
          <Link href="/" className="back-link">← Back to portfolio</Link>
          <h1 className="resume-title">Résumé</h1>
        </div>
        <div className="resume-actions">
          <a className="btn btn-primary" href={profile.resume} download={DOWNLOAD_NAME}>
            Download PDF <span aria-hidden="true">↓</span>
          </a>
          <a className="btn btn-ghost" href={profile.resume} target="_blank" rel="noopener noreferrer">
            Open in new tab
          </a>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <ResumeViewer src={profile.resume} downloadName={DOWNLOAD_NAME} />
      </Reveal>
    </main>
  );
}
