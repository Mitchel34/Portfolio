import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { PageHeader } from "@/components/PageHeader";
import { SectionFrame } from "@/components/SectionFrame";
import { TechnicalLink } from "@/components/StudyOverview";
import { TalksList } from "@/components/TalksSection";
import { TextLink } from "@/components/TextLink";
import { recognition, research, talks } from "@/lib/content";
import { facts } from "@/lib/facts";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Research and talks",
  description: "Mitchel Carson’s HYDRA–NWM v3.0 study asks how early dangerous floods can be identified without too many false alarms. Explore his AGU26 poster and workshop.",
  pathname: "/research",
  keywords: ["HYDRA", "National Water Model v3.0", "AGU26", "flood forecasting", "false alarms"],
});

export default function ResearchPage() {
  return (
    <div>
      <BreadcrumbJsonLd items={[{ name: "Home", href: "/" }, { name: "Research", href: "/research" }]} />
      <PageHeader label="Ongoing research" title={research.title} lede={facts.study.question}
        actions={<>
          <Link href={facts.study.overview} className="action action-primary">Study overview <ArrowRight size={17} aria-hidden="true" /></Link>
          <TechnicalLink className="action action-outline" />
          <TextLink href="#communication">AGU26 presentations</TextLink>
        </>} />
      <SectionFrame label="Flood forecasting" title="How much time would people have to act?" id="results">
        <div className="reading">
          <p>I compare forecasts from the National Water Model with readings from river gauges in the Appalachians. A useful forecast needs to catch the most dangerous floods with enough time to act while limiting false alarms.</p>
          <p>{research.scopeNote}</p>
          <p id="methods">For the science and engineering behind the earlier HYDRA study, explore the methods, code and interactive figures on <TechnicalLink className="study-more" />.</p>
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
      <SectionFrame label="Writing" title="Manuscripts and thesis">
        <TalksList items={talks.filter(t => !t.id.startsWith("agu26-"))} />
        <div className="link-row mt-7">
          <TextLink href={research.directFlow.href} className="text-sm"><span id="directflow">DirectFlow research</span></TextLink>
          <TextLink href={research.nextGenSoftware.href} className="text-sm"><span id="nextgen">NextGen software</span></TextLink>
        </div>
      </SectionFrame>
    </div>
  );
}
