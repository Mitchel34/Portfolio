import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProjectArtwork } from "@/components/ProjectArtwork";
import { StatusLabel } from "@/components/StatusLabel";
import { type Project, projectEvidenceStatus } from "@/lib/content";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-row">
      <ProjectArtwork slug={project.slug} />
      <div>
        <StatusLabel status={projectEvidenceStatus(project.status)} />
        <h2><Link href={"/projects/" + project.slug}>{project.title}<ArrowUpRight size={24} aria-hidden="true" /></Link></h2>
        <p>{project.summary}</p>
        <p className="project-tools">{project.stack.slice(0,5).join(" · ")}</p>
      </div>
    </article>
  );
}
