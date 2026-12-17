import { Plane } from "lucide-react";
import { TextLink } from "@/components/TextLink";
import { service } from "@/lib/content";

export function ServiceSection() {
  return (
    <section id="service" className="service-panel">
      <div className="service-label"><Plane size={21} aria-hidden="true" /> {service.kicker}</div>
      <h2>{service.title}</h2>
      <p>{service.intro[0]}</p>
      <div className="service-metrics">
        {service.stats.map(stat => <p key={stat.label}><strong>{stat.value}</strong>{stat.label}</p>)}
      </div>
      <p className="service-history">{service.record.find(item => item.term === "Clearance")?.value}</p>
      <TextLink href={service.aboutLink.href}>{service.aboutLink.label}</TextLink>
    </section>
  );
}
