import type { Metadata } from "next";
import { ArrowRight, FileText } from "lucide-react";
import Link from "next/link";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { ForecastChart } from "@/components/ForecastChart";
import { PageHeader } from "@/components/PageHeader";
import { SectionFrame } from "@/components/SectionFrame";
import { TalksList } from "@/components/TalksSection";
import { TextLink } from "@/components/TextLink";
import { recognition, research, sources, talks } from "@/lib/content";
import { facts } from "@/lib/facts";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Research and talks",
  description: "Mitchel Carson’s HYDRA river forecast study, AGU26 poster and agentic AI workshop, DirectFlow experiments and NextGen research software.",
  pathname: "/research",
  keywords: ["HYDRA", "AGU26", "DirectFlow", "NextGen", "National Water Model", "GRU", "streamflow forecasting"],
});

const { directFlow, nextGenSoftware } = research;
const { hydra, poster } = facts;

export default function ResearchPage() {
  return (
    <div>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Research", href: "/research" }]} />
      <PageHeader label="Research & talks" title={research.title} lede={research.summary}
        actions={<>
          <Link href="/projects/hydra-temporal" className="action action-primary">Case study <ArrowRight size={17} aria-hidden="true" /></Link>
          <a className="action action-outline" href={poster.pdf}><FileText size={17} aria-hidden="true" />Poster (PDF)</a>
          <TextLink href="#communication">AGU26 presentations</TextLink>
        </>} />
      <SectionFrame label="AGU26 study" title="Where did local corrections help?" id="results">
        <div className="reading">
          <p>{research.evaluation[1]} {research.evaluation[2]}</p>
          <p>Choose a gauge and model, then point to a forecast hour or use the arrow keys on the chart. Lower error means a closer match to the measured flow.</p>
        </div>
        <ForecastChart />
        <div className="reading">
          <p>{research.scopeNote}</p>
          <div className="link-row">
            <TextLink href={hydra.study}>Interactive findings</TextLink>
            <TextLink href={hydra.code}>Study code</TextLink>
          </div>
        </div>
      </SectionFrame>
      <SectionFrame label="Methods" title="Inside the experiment" id="methods">
        <div className="reading">
          <h3>How the models learn</h3>
          {research.architecture.map(line => <p key={line}>{line}</p>)}
          <h3>What we tested</h3>
          <p>{research.evaluation[0]}</p>
          <p>{research.evaluation[3]}</p>
          <div className="link-row">
            <TextLink href={sources.inputRemovals}>Input removal results</TextLink>
            <TextLink href={sources.methods}>Methods</TextLink>
          </div>
          <h3>Limits and reproducibility</h3>
          {research.constraints.map(line => <p key={line}>{line}</p>)}
          <p>{research.reproducibility[1]}</p>
        </div>
      </SectionFrame>
      <SectionFrame id="communication" label="San Francisco" title="AGU26 presentations">
        <TalksList items={talks.filter(t => t.id.startsWith("agu26-"))} />
      </SectionFrame>
      <SectionFrame id="recognition" label="Recognition" title="Fellowship">
        {recognition.map(r => <div key={r.title} className="reading">
          <h3>{r.title}</h3>
          <p>{r.organization} · {r.year}</p>
          <p>{r.description}</p>
          <TextLink href={r.href}>AGU program</TextLink>
        </div>)}
      </SectionFrame>
      <SectionFrame label="Related research" title="Direct forecasts and research software">
        <div className="reading">
          <h3 id="directflow">DirectFlow</h3>
          <p>{directFlow.summary}</p>
          <p>I compared {facts.directFlow.developmentFits} development runs and assessed {facts.directFlow.assessedModels} saved models. {directFlow.limits}</p>
          <p>{directFlow.assessment}</p>
          <div className="link-row">
            <TextLink href={facts.directFlow.development}>Development</TextLink>
            <TextLink href={directFlow.assessmentHref}>Assessment</TextLink>
            <TextLink href={directFlow.peaksHref}>Peak diagnostics</TextLink>
          </div>
          <h3 id="nextgen">NextGen reforecast software</h3>
          <p>{nextGenSoftware.summary} {nextGenSoftware.limits}</p>
          <TextLink href={nextGenSoftware.href}>NextGen code</TextLink>
        </div>
      </SectionFrame>
      <SectionFrame label="Writing" title="Manuscripts and thesis">
        <TalksList items={talks.filter(t => !t.id.startsWith("agu26-"))} />
      </SectionFrame>
    </div>
  );
}
