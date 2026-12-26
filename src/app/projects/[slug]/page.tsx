import type { Metadata } from "next";
import { ArrowRight, BellRing, Clock3, Waves } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { TechnicalLink } from "@/components/StudyOverview";
import { PageHeader } from "@/components/PageHeader";
import { ProjectArtwork } from "@/components/ProjectArtwork";
import { SchemaScript } from "@/components/SchemaScript";
import { SectionFrame } from "@/components/SectionFrame";
import { TextLink } from "@/components/TextLink";
import { getProjectBySlug, projects, research, site, type Project } from "@/lib/content";
import { facts } from "@/lib/facts";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  return createPageMetadata({
    title: project.title + (slug === "hydra-temporal" ? " flood research" : " case study"),
    description: project.summary,
    pathname: "/projects/" + slug,
    keywords: [...project.stack, "engineering case study"],
    type: "article",
  });
}

function Paragraphs({ lines }: { lines: string[] }) {
  return lines.map(line => <p key={line}>{line}</p>);
}

const questionIcons = [Clock3, Waves, BellRing];

function HydraProject({ project, next }: { project: Project; next: Project }) {
  return (
    <>
      <PageHeader label="Ongoing research" title={project.title} lede={project.problem}
        aside={<ProjectArtwork slug={project.slug} />}
        actions={<>
          <a href="#results" className="action action-primary">What I’m testing <ArrowRight size={16} aria-hidden="true" /></a>
          <TechnicalLink className="action action-outline" />
        </>} />
      <SectionFrame label="Motivation" title="Why this matters">
        <div className="reading">
          <p>I was in Boone, North Carolina, when Hurricane Helene hit. I wanted to know how early a forecast could tell people that their river was becoming dangerous.</p>
          <p>{project.impact}</p>
        </div>
      </SectionFrame>
      <SectionFrame id="results" label="Study design" title="What I’m testing">
        <div className="reading">
          {research.floodQuestions.map(({ title, detail }, index) => {
            const Icon = questionIcons[index];
            return (
              <div className="study-note" key={title}>
                <Icon size={23} strokeWidth={1.75} aria-hidden="true" />
                <div><h3>{title}</h3><p>{detail}</p></div>
              </div>
            );
          })}
          <p className="study-status">{research.scopeNote}</p>
        </div>
      </SectionFrame>
      <SectionFrame label="Earlier work" title="The AGU26 study">
        <div className="reading">
          <p>I presented an earlier study on correcting streamflow forecasts at AGU26. The technical site includes the methods, code and interactive results from that work.</p>
          <div className="link-row">
            <TechnicalLink className="study-more" />
            <TextLink href={facts.poster.pdf}>Poster (PDF)</TextLink>
            <TextLink href="/research#communication">AGU26 presentations</TextLink>
          </div>
          <Link href={"/projects/" + next.slug} className="action action-outline">
            Next study · {next.title} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </SectionFrame>
    </>
  );
}

function EngineeringProject({ project, next }: { project: Project; next: Project }) {
  const { architecture, delivery, reliability } = project.caseStudy;
  const harmony = project.slug === "harmony";
  return (
    <>
      <PageHeader label="Engineering case study" title={project.title}
        lede={project.subtitle} aside={<ProjectArtwork slug={project.slug} />}
        actions={<a href="#results" className="action action-primary">See the outcome <ArrowRight size={16} aria-hidden="true" /></a>} />
      <SectionFrame label="The problem" title={harmony ? "Who can approve a decision?" : "When two names disagree"}>
        <div className="reading">
          <p className="text-lede">{project.problem}</p>
          <h3>My contribution</h3>
          <p>{project.impact}</p>
          <p className="project-tools">{project.stack.join(" · ")}</p>
        </div>
      </SectionFrame>
      <SectionFrame label="Approach" title={harmony ? "A traceable sequence of decisions" : "A side-by-side comparison"}>
        <div className="reading">
          <Paragraphs lines={project.approach} />
          <details>
            <summary>Implementation and testing</summary>
            <Paragraphs lines={[...architecture, ...reliability]} />
          </details>
        </div>
      </SectionFrame>
      <SectionFrame id="results" label="Outcome" title={harmony ? "Testing the decision log" : "Less time troubleshooting"}>
        <div className="reading"><Paragraphs lines={project.results} /></div>
      </SectionFrame>
      <SectionFrame label="Reflection" title="What I learned">
        <div className="reading">
          <Paragraphs lines={project.learnings} />
          <Paragraphs lines={delivery} />
          <div className="link-row">
            {project.links?.map(link => <TextLink key={link.href} href={link.href}>{link.label}</TextLink>)}
          </div>
          <Link href={"/projects/" + next.slug} className="action action-outline">
            Next study · {next.title} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </SectionFrame>
    </>
  );
}

export default async function ProjectCaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const isHydra = slug === "hydra-temporal";
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <div>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Projects", href: "/projects" },
        { name: project.title, href: "/projects/" + slug }]} />
      <SchemaScript data={{
        "@context": "https://schema.org", "@type": "Article",
        headline: project.title + " · " + project.subtitle, description: project.summary,
        author: { "@type": "Person", name: site.name, url: site.url },
        url: absoluteUrl("/projects/" + slug), keywords: project.stack.join(", "),
        ...(isHydra ? { mentions: { "@type": "CreativeWork", name: "AGU26 HYDRA study", url: facts.study.url } } : {}),
      }} />
      {isHydra ? <HydraProject project={project} next={next} /> : <EngineeringProject project={project} next={next} />}
    </div>
  );
}
