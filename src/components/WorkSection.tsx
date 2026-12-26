import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/Container";
import { ProjectArtwork } from "@/components/ProjectArtwork";
import { sectionCopy, work } from "@/lib/content";

export function WorkSection() {
  const featured = [work.hydra, work.usaa, work.harmony];
  return (
    <section className="home-section work-section" id="work">
      <Container>
        <header className="home-head">
          <h2>{sectionCopy.work.title}</h2>
          <Link href="/projects">All projects <ArrowRight size={17} aria-hidden="true" /></Link>
        </header>
        <div className="work-grid">
          {featured.map(item => (
            <article key={item.href} className="work-card">
              <ProjectArtwork slug={item.href.split("/").at(-1)!} />
              <div className="work-info">
                <p className="mono-label">{item.kicker}</p>
                <h3><Link href={item.href}>{"studyName" in item ? item.studyName : item.title} <ArrowUpRight size={23} aria-hidden="true" /></Link></h3>
                <p>{item.summary}</p>
                {"metric" in item && <p className="work-impact">{item.metric.value} {item.metric.label}</p>}
              </div>
            </article>
          ))}
        </div>
        <div className="work-more">
          <a href={work.greenspace.href}>Client work · {work.greenspace.title} <ArrowUpRight size={16} aria-hidden="true" /></a>
          <Link href="/projects#open-source">Public repositories <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </Container>
    </section>
  );
}
