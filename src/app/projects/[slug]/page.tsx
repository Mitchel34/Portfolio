import type { Metadata } from "next";
import { ArrowRight, FileText } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { ForecastChart } from "@/components/ForecastChart";
import { PageHeader } from "@/components/PageHeader";
import { ProjectArtwork } from "@/components/ProjectArtwork";
import { SchemaScript } from "@/components/SchemaScript";
import { SectionFrame } from "@/components/SectionFrame";
import { TextLink } from "@/components/TextLink";
import { getProjectBySlug, projects, site, type Project } from "@/lib/content";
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
    title: project.title + " case study",
    description: project.summary,
    pathname: "/projects/" + slug,
    keywords: [...project.stack, "engineering case study"],
    type: "article",
  });
}

function Paragraphs({ lines }: { lines: string[] }) {
  return lines.map(line => <p key={line}>{line}</p>);
}

function Results({ project }: { project: Project }) {
  const isHydra = project.slug === "hydra-temporal";
  return (
    <SectionFrame id="results" label={isHydra ? "Three gauges" : "Outcome"}
      title={isHydra ? "The same model can help one river and hurt another" :
        project.slug === "harmony" ? "Testing the decision log" : "Less time troubleshooting"}>
      <div className="reading">
        <Paragraphs lines={project.results} />
        {isHydra && <>
          <p>Compare the original National Water Model forecast with a local correction. Each point shows mean absolute error in cubic meters per second. For each neural network, we averaged the scores over three training seeds.</p>
          <ForecastChart />
          <p>All three models beat NWM on this measure at hours {facts.hydra.lowerMaeHours.jefferson} in Jefferson and {facts.hydra.lowerMaeHours.galax} in Galax. At Sugar Grove, the three never all beat NWM at the same lead time.</p>
        </>}
      </div>
    </SectionFrame>
  );
}

export default async function ProjectCaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const isHydra = slug === "hydra-temporal";
  const { architecture, delivery, reliability } = project.caseStudy;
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
        ...(isHydra ? { citation: [facts.hydra.code, absoluteUrl(facts.poster.pdf)] } : {}),
      }} />
      <PageHeader label={isHydra ? "Research · AGU26" : "Engineering case study"} title={project.title}
        lede={project.subtitle} aside={<ProjectArtwork slug={slug} />}
        actions={<>
          <a href="#results" className="action action-primary">{isHydra ? "Explore results" : "See the outcome"}<ArrowRight size={16} aria-hidden="true" /></a>
          {isHydra && <><a href={facts.poster.pdf} className="action action-outline"><FileText size={16} aria-hidden="true" />Poster (PDF)</a>
            <TextLink href={facts.hydra.code}>Study code</TextLink></>}
        </>} />
      <SectionFrame label="The problem" title={isHydra ? "A national forecast at a local gauge" :
        slug === "harmony" ? "Who can approve a decision?" : "When two names disagree"}>
        <div className="reading">
          <p className="text-lede">{project.problem}</p>
          <h3>My contribution</h3>
          <p>{project.impact}</p>
          <p className="project-tools">{project.stack.join(" · ")}</p>
        </div>
      </SectionFrame>
      <SectionFrame label="Approach" title={isHydra ? "Learning the forecast error" :
        slug === "harmony" ? "A traceable sequence of decisions" : "A side-by-side comparison"}>
        <div className="reading">
          <Paragraphs lines={project.approach} />
          <details>
            <summary>{isHydra ? "Model inputs and evaluation" : "Implementation and testing"}</summary>
            <Paragraphs lines={[...architecture, ...reliability]} />
          </details>
        </div>
      </SectionFrame>
      <Results project={project} />
      <SectionFrame label={isHydra ? "Interpretation" : "Reflection"} title={isHydra ? "Where the evidence stops" : "What I learned"}>
        <div className="reading">
          <Paragraphs lines={project.learnings} />
          {isHydra && <p>We evaluated archived forecasts from {facts.hydra.period}. Some storms affected multiple gauges. We could not confirm that every input would have been available at forecast time.</p>}
          <Paragraphs lines={delivery} />
          <div className="link-row">
            {project.links?.map(link => <TextLink key={link.href} href={link.href} external={link.href.endsWith(".pdf") || undefined}>{link.label}</TextLink>)}
          </div>
          <Link href={"/projects/" + next.slug} className="action action-outline">
            Next study · {next.title} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </SectionFrame>
    </div>
  );
}
