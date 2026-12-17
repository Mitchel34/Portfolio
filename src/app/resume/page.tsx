import type { Metadata } from "next";
import { ArrowDownToLine, FileText } from "lucide-react";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { SectionFrame } from "@/components/SectionFrame";
import { TextLink } from "@/components/TextLink";
import { site } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";
import { resume, type Entry, type Line } from "../../../scripts/resume-data";

export const metadata: Metadata = createPageMetadata({
  title: "Résumé",
  description: "Mitchel Carson’s software engineering and applied AI résumé, including HYDRA research, Ari Integrated Holdings, USAA, the U.S. Air Force and UT Austin.",
  pathname: "/resume",
  keywords: ["software engineer resume", "applied AI resume", "veteran"],
});

/** Render the same curated public entries as the one-page download. */
function Bullets({ lines }: { lines: readonly Line[] }) {
  return <ul className="resume-lines">{lines.map((line, i) =>
    <li key={i}>{line.map((part, index) => {
      if (typeof part === "string") return part;
      return part.href
        ? <a href={part.href.replace(site.url + "/", "/")} key={index} className="link-text text-primary">{part.text}</a>
        : <strong key={index}>{part.text}</strong>;
    })}</li>)}</ul>;
}

function Entries({ entries }: { entries: readonly Entry[] }) {
  return <div className="resume-entries">{entries.map(entry =>
    <article key={entry.title}>
      <header>
        <h3>{entry.href ? <a className="link-text" href={entry.href}>{entry.title}</a> : entry.title}</h3>
        <span>{entry.dates}</span>
      </header>
      {entry.subtitle && <p>{entry.subtitle}</p>}
      <Bullets lines={entry.lines} />
    </article>)}</div>;
}

export default function ResumePage() {
  return (
    <div>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Résumé", href: "/resume" }]} />
      <PageHeader label={"Résumé · " + site.resumePdfUpdated} title={resume.name} lede={resume.role}
        meta={<span>{site.location} · {site.clearance}</span>}
        actions={<>
          <a href={site.resumeUrl} download={site.resumeFilename} className="action action-primary">
            <ArrowDownToLine size={18} aria-hidden="true" />Download résumé
          </a>
          <a className="action action-outline" href={site.resumeUrl}><FileText size={17} aria-hidden="true" />Open PDF</a>
          <TextLink href={"mailto:" + site.email}>{site.email}</TextLink>
        </>} />
      <Container>
        <details className="resume-preview">
          <summary>Preview the one-page PDF</summary>
          <iframe title="Mitchel Carson’s résumé PDF" loading="lazy" src={site.resumeUrl + "#view=FitH"} />
        </details>
      </Container>
      <SectionFrame id="experience" label="Work" title="Experience"><Entries entries={resume.experience} /></SectionFrame>
      <SectionFrame id="agu26" label="San Francisco · December 2026" title="AGU26 presentations and recognition">
        <Bullets lines={resume.conference} />
        <TextLink href="/research#communication" className="mt-5">Research and talks</TextLink>
      </SectionFrame>
      <SectionFrame id="education" label="Degrees" title="Education">
        <Entries entries={resume.education} />
        <TextLink href="/coursework" className="mt-5">Graduate coursework</TextLink>
      </SectionFrame>
      <SectionFrame label="Other work" title="Selected projects"><Entries entries={resume.projects} /></SectionFrame>
      <SectionFrame label="Toolkit" title="Technical skills">
        <dl className="resume-skills">{resume.skills.map(([title, tools]) =>
          <div key={title}><dt>{title}</dt><dd>{tools}</dd></div>)}</dl>
      </SectionFrame>
    </div>
  );
}
