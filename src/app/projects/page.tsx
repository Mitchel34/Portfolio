import type { Metadata } from "next";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { Container } from "@/components/Container";
import { PageHeader } from "@/components/PageHeader";
import { OpenSourceTable } from "@/components/OpenSourceTable";
import { ProjectCard } from "@/components/ProjectCard";
import { SchemaScript } from "@/components/SchemaScript";
import { SectionFrame } from "@/components/SectionFrame";
import { TextLink } from "@/components/TextLink";
import { projects, selectedProjects, work } from "@/lib/content";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Projects",
  description: "Engineering case studies by Mitchel Carson, including local corrections to National Water Model forecasts, USAA customer data and Harmony’s human approval workflow.",
  pathname: "/projects",
  keywords: ["AI projects", "forecasting projects", "software engineering portfolio projects"],
});

export default function ProjectsPage() {
  return (
    <div>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Projects", href: "/projects" }]} />
      <SchemaScript data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "Mitchel Carson Project Case Studies",
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem", position: index + 1, name: project.title, url: absoluteUrl("/projects/" + project.slug),
        })),
      }} />
      <PageHeader label="Projects" title="Selected work"
        lede="Forecasting rivers, reconciling customer records and building systems that keep people in control."
        actions={<TextLink href="#open-source">Browse public repositories</TextLink>} />
      <Container>
        <div className="projects-list">
          {projects.map(project => <ProjectCard key={project.slug} project={project} />)}
        </div>
      </Container>
      <SectionFrame label="More projects" title="Experiments and client work">
        <div className="reading">
          {selectedProjects.map(project => <div key={project.title}>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            {project.href && <TextLink href={project.href}>Study and code</TextLink>}
          </div>)}
          <div>
            <h3>{work.greenspace.title}</h3>
            <p>{work.greenspace.summary}</p>
            <TextLink href={work.greenspace.href}>Visit the site</TextLink>
          </div>
        </div>
      </SectionFrame>
      <SectionFrame id="open-source" label="GitHub" title="Public repositories" wide>
        <OpenSourceTable />
      </SectionFrame>
    </div>
  );
}
