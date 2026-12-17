"use client";

import { ArrowUpRight, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";

import { GuideDock } from "@/components/GuideDock";
import { BrandMark } from "@/components/Brand";
import { SiteIndex } from "@/components/SiteIndex";
import { ThemeToggle } from "@/components/ThemeToggle";
import { site, sitePages } from "@/lib/content";

const nav = ["/projects", "/research", "/about", "/resume"].map((href) =>
  sitePages.find((page) => page.href === href)!,
);

export function Nav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <header className="masthead">
      <div className="masthead-inner glass">
        <Link href="/" aria-label={site.name + " home"} aria-current={pathname === "/" ? "page" : undefined} className="brand-link">
          <BrandMark />{site.name}
        </Link>
        <nav aria-label="Primary" className="mast-nav">
          {nav.map(({ label, href }) => (
            <Link key={href} href={href}
              aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}>
              {href === "/projects" ? "Work" : label}
            </Link>
          ))}
        </nav>
        <div className="mast-controls">
          <GuideDock />
          <ThemeToggle />
          <Link href="/contact" className="mast-contact" aria-current={pathname === "/contact" ? "page" : undefined}>
            Contact <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button type="button" aria-label="Open menu" aria-expanded={isOpen}
            aria-haspopup="dialog" aria-controls={isOpen ? "site-index" : undefined} className="menu-trigger"
            onClick={() => setIsOpen(true)}>
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      <SiteIndex isOpen={isOpen} onClose={close} />
    </header>
  );
}
