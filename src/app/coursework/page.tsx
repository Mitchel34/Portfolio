import type { Metadata } from "next";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { CourseworkList } from "@/components/CourseworkSection";
import { PageHeader } from "@/components/PageHeader";
import { SectionFrame } from "@/components/SectionFrame";
import { coursework } from "@/lib/content";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Coursework",
  description:
    "Completed and planned graduate artificial intelligence coursework for Mitchel Carson's UT Austin M.S. AI program.",
  pathname: "/coursework",
  keywords: [
    "UT Austin M.S. AI",
    "machine learning coursework",
    "deep learning coursework",
    "reinforcement learning coursework",
    "natural language processing coursework",
  ],
});

export default function CourseworkPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", href: "/" },
          { name: "Coursework", href: "/coursework" },
        ]}
      />
      <div className="pb-20">
        <PageHeader
          label="Coursework"
          title="Graduate coursework"
          lede="My graduate work at UT Austin spans machine learning, optimization, language models and responsible AI."
          meta={
            <span className="mono-label text-muted-foreground">
              {coursework.institution} · {coursework.program}
            </span>
          }
        />

        <SectionFrame rule="none" label="Completed" title="Seven courses completed">
          <CourseworkList items={coursework.completed} />
        </SectionFrame>

        <SectionFrame label="Spring 2027" title="Planned coursework">
          <CourseworkList items={coursework.planned} />
        </SectionFrame>
      </div>
    </>
  );
}
