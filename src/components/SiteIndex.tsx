"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { BrandMark } from "@/components/Brand";
import { site, sitePages } from "@/lib/content";

const pages = [{ label: "Home", href: "/" }, ...sitePages];

export function SiteIndex({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const panel = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const menu = panel.current!;
    menu.showModal();
    const wide = matchMedia("(min-width: 921px)");
    const onResize = () => { if (wide.matches) onClose(); };
    wide.addEventListener("change", onResize);
    return () => {
      wide.removeEventListener("change", onResize);
      menu.close();
    };
  }, [isOpen, onClose]);

  return (
    <dialog ref={panel} id="site-index" aria-label="Menu" className="site-menu glass" onCancel={onClose}
      onClick={e => { if (e.target === panel.current) onClose(); }}>
      <div>
        <div className="site-menu-head">
          <Link href="/" className="brand-link" onClick={onClose}><BrandMark />{site.name}</Link>
          <button type="button" className="guide-close" aria-label="Close menu" onClick={onClose} autoFocus>
            <X aria-hidden="true" size={21} />
          </button>
        </div>
        <nav className="site-menu-items" aria-label="Pages">
          {pages.map(({ href, label }) => (
            <Link key={href} href={href} onClick={onClose}
              aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}>
              {label}<ArrowRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <div className="site-menu-social">
          <a href={site.github}>GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
          <a href={site.linkedin}>LinkedIn <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </dialog>
  );
}
