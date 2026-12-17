import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/Container";
import { sectionCopy, site } from "@/lib/content";

export function ContactSection() {
  return (
    <section className="contact-invite" id="contact">
      <Container>
        <div>
          <h2>{sectionCopy.contact.title}</h2>
          <p>{sectionCopy.contact.lede}</p>
        </div>
        <div>
          <a className="action action-primary" href={"mailto:" + site.email}>Email me <ArrowUpRight size={17} aria-hidden="true" /></a>
          <Link href="/contact" className="action action-outline">Contact &amp; scheduling</Link>
        </div>
      </Container>
    </section>
  );
}
