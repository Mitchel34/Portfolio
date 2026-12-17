import type { ReactNode } from "react";
import { Container } from "@/components/Container";

type PageHeaderProps = {
  label: string;
  title: string;
  lede?: string;
  actions?: ReactNode;
  aside?: ReactNode;
  meta?: ReactNode;
};

export function PageHeader({ label, title, lede, actions, aside, meta }: PageHeaderProps) {
  return (
    <header className="page-heading">
      <Container>
        <div className={aside ? "heading-split" : ""}>
          <div>
            <p className="mono-label text-primary">{label}</p>
            <h1 className="text-display">{title}</h1>
            {lede && <p className="text-lede text-muted-foreground">{lede}</p>}
            {meta && <div className="heading-meta">{meta}</div>}
            {actions && <div className="heading-actions">{actions}</div>}
          </div>
          {aside && <div className="heading-aside">{aside}</div>}
        </div>
      </Container>
    </header>
  );
}
