import type { ReactNode } from "react";
import { Container } from "@/components/Container";
import { cn } from "@/lib/utils";

type SectionFrameProps = {
  id?: string;
  label: string;
  title: string;
  lede?: string;
  children: ReactNode;
  className?: string;
  wide?: boolean;
};

export function SectionFrame({ id, label, title, lede, children, className, wide }: SectionFrameProps) {
  return (
    <section id={id} className={cn("page-section", className)}>
      <Container>
        <div className={wide ? "page-wide" : "page-columns"}>
          <header>
            <p className="mono-label text-primary">{label}</p>
            <h2>{title}</h2>
            {lede && <p className="text-muted-foreground">{lede}</p>}
          </header>
          <div className="section-body">{children}</div>
        </div>
      </Container>
    </section>
  );
}
