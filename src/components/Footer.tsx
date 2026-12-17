import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/Brand";
import { Container } from "@/components/Container";
import { site, sitePages } from "@/lib/content";

export function Footer() {
  return (
    <footer className="site-foot">
      <Container>
        <div className="footer-inner">
          <Link href="/" className="brand-link" aria-label={site.name + " home"}><BrandMark />{site.name}</Link>
          <nav aria-label="Footer pages">
            {sitePages.map(page => <Link key={page.href} href={page.href}>{page.label}</Link>)}
          </nav>
        </div>
        <div className="footer-bottom">
          <p>© {site.updatedYear} {site.name} · Updated {site.updated}</p>
          <nav aria-label="Profiles and source">
            <a href={site.linkedin}>LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a>
            <a href={site.github}>GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
            <a href={site.sourceUrl}>Site source <ArrowUpRight size={14} aria-hidden="true" /></a>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
