import { ArrowRight, ArrowUpRight, Waves } from "lucide-react";
import Link from "next/link";
import { facts } from "@/lib/facts";

const study = facts.study;

export function TechnicalLink({ className }: { className?: string }) {
  return (
    <a className={className} href={study.url} target="_blank" rel="noopener noreferrer">
      hydramodel.ai <ArrowUpRight size={17} aria-hidden="true" />
      <span className="sr-only">Technical research, opens in a new tab</span>
    </a>
  );
}

export function StudyOverview() {
  return (
    <aside className="study-preview" aria-labelledby="study-name">
      <div className="study-top">
        <h2 id="study-name"><Waves size={23} aria-hidden="true" />{study.name}</h2>
        <span>Ongoing research</span>
      </div>
      <p>{study.question}</p>
      <svg className="river-lines" aria-hidden="true" viewBox="0 0 500 64" preserveAspectRatio="none" fill="none">
        {Array.from({ length: 15 }, (_, n) => (
          <path key={n} stroke="currentColor" strokeWidth="1"
            opacity={0.28 + n / 35}
            d={`M-12 ${46 - n * 1.7} C90 ${-55 + n * 6} 155 ${112 - n * 5.6} 263 ${37 - n * .6} S410 ${7 + n * 6} 512 ${30 - n * 1.5}`}
          />
        ))}
      </svg>
      <div className="study-links">
        <Link href={study.overview}>Study overview <ArrowRight size={17} aria-hidden="true" /></Link>
        <TechnicalLink />
      </div>
    </aside>
  );
}
