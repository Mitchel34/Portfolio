import Image from "next/image";

import { StatusLabel } from "@/components/StatusLabel";
import { TextLink } from "@/components/TextLink";
import type { TalkItem } from "@/lib/content";
import { facts } from "@/lib/facts";

export function TalksList({ items }: { items: TalkItem[] }) {
  return (
    <div className="talk-list">
      {[...items].sort((a, b) => a.order - b.order).map(item => (
        <article key={item.id} id={item.id}>
          <div className="talk-meta">
            <span>{item.kind} · {item.whenLabel}</span>
            <StatusLabel status={item.status} />
          </div>
          <h3>{item.title}</h3>
          <p className="talk-venue">{item.venue}</p>
          <p>{item.description}</p>
          {item.kind === "Poster" && (
            <a href={facts.poster.pdf} className="talk-poster" aria-label="Open the full-resolution HYDRA poster">
              <Image src="/images/agu26-poster.webp" alt="HYDRA poster, methods and forecast errors at each gauge" width={864} height={864} unoptimized />
            </a>
          )}
          <div className="link-row">
            {item.links?.map(link => <TextLink key={link.href} href={link.href} external={link.href.endsWith(".pdf") || undefined}>{link.label}</TextLink>)}
          </div>
        </article>
      ))}
    </div>
  );
}
