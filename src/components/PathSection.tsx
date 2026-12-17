import { Container } from "@/components/Container";
import { TextLink } from "@/components/TextLink";
import { ServiceSection } from "@/components/ServiceSection";
import { story } from "@/lib/content";

export function PathSection() {
  return (
    <Container className="home-section background-grid">
      <ServiceSection />
      <section id="path" className="timeline">
        <h2>Experience &amp; education</h2>
        <ol>{[...story].reverse().map(chapter => (
          <li key={chapter.title}>
            <p>{chapter.period}</p>
            <h3>{chapter.title}</h3>
            <p>{chapter.role}</p>
          </li>
        ))}</ol>
        <div className="flex flex-wrap gap-5">
          <TextLink href="/coursework">UT coursework</TextLink>
          <TextLink href="/resume">Full résumé</TextLink>
        </div>
      </section>
    </Container>
  );
}
