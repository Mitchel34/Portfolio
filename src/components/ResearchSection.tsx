import { Award, ArrowRight, FileText, Presentation } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/Container";
import { facts } from "@/lib/facts";
import { recognition, talks } from "@/lib/content";

export function ResearchSection() {
  return (
    <section className="home-section agu-section" id="research">
      <Container>
        <header className="home-head">
          <h2>At AGU26 in San Francisco</h2>
          <Link href="/research">Research &amp; talks <ArrowRight size={17} aria-hidden="true" /></Link>
        </header>
        <div className="agu-grid">
          <a href={facts.poster.pdf} className="poster-print" aria-label="Open the HYDRA poster PDF">
            <Image src="/images/agu26-poster.webp" width={864} height={864} unoptimized
              alt="HYDRA research poster with streamflow error plots at three gauges" />
          </a>
          <div>
            {talks.filter(t => t.id.startsWith("agu26-")).map(talk => (
              <div key={talk.id} className="agu-row">
                {talk.kind === "Poster" ? <FileText aria-hidden="true"/> : <Presentation aria-hidden="true"/>}
                <div>
                  <p>{talk.role} · {talk.whenLabel}</p>
                  <h3><Link href={"/research#" + talk.id}>{talk.title}</Link></h3>
                </div>
              </div>
            ))}
            {recognition.map(r =>
              <div key={r.title} className="agu-row">
                <Award aria-hidden="true" />
                <div>
                  <p>{r.organization} · {r.year}</p>
                  <h3><Link href="/research#recognition">{r.title}</Link></h3>
                </div>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
