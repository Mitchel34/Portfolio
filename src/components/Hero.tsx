import Image from "next/image";
import { ArrowDownToLine, Github, Linkedin, MapPin, Sparkles } from "lucide-react";

import { Container } from "@/components/Container";
import { ForecastChart } from "@/components/ForecastChart";
import { hero, site } from "@/lib/content";

export function Hero() {
  return (
    <section aria-label="Introduction" className="hero-surface">
      <Container className="intro-layout">
        <div className="intro-copy">
          <div className="intro-id">
            <Image src="/images/mitchel-carson-headshot.jpg" alt="Portrait of Mitchel Carson" priority width={104} height={104}
              sizes="(min-width: 900px) 104px, 80px" className="intro-portrait" />
            <div className="intro-place">
              <MapPin size={15} aria-hidden="true" /> {site.location}
            </div>
          </div>
          <h1>{site.name}</h1>
          <p className="intro-role">Software engineer <span>&amp;</span> AI researcher</p>
          <p className="intro-bio">{hero.statement} {hero.background}</p>
          <div className="intro-links">
            <a href="#ask-mitchel" className="action action-primary ask-action" aria-haspopup="dialog">
              <Sparkles size={18} aria-hidden="true" />Ask about Mitchel
            </a>
            <a href={site.resumeUrl} download={site.resumeFilename} className="action glass">
              <ArrowDownToLine size={17} aria-hidden="true" />Résumé
            </a>
            <div className="intro-social">
              <a href={site.github} aria-label="GitHub"><Github size={20} /></a>
              <a href={site.linkedin} aria-label="LinkedIn"><Linkedin size={20} /></a>
            </div>
          </div>
        </div>
        <div className="intro-figure">
          <ForecastChart compact />
        </div>
      </Container>
    </section>
  );
}
