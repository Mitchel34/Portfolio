import { almaMater, coursework, recognition, site } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";
import { SchemaScript } from "@/components/SchemaScript";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": absoluteUrl("/#person"),
  name: site.name,
  url: site.url,
  image: absoluteUrl("/images/mitchel-carson-headshot.jpg"),
  jobTitle: site.schemaJobTitle,
  description: site.summary,
  email: site.email,
  sameAs: [site.github, site.linkedin],
  award: recognition.map(({ title, organization, year }) => `${title}, ${organization} (${year})`),
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: coursework.institution,
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: almaMater,
  },
  homeLocation: {
    "@type": "Place",
    name: site.location,
  },
  knowsAbout: [
    "Software engineering",
    "Applied AI",
    "Scientific computing",
    "Streamflow forecasting",
    "National Water Model v3.0",
    "Flood forecasting",
    "Deep learning",
    "State-space and attention sequence models",
    "Leakage-aware temporal evaluation",
    "Java and Spring Boot GraphQL APIs",
    "LLM decision systems with human approval",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": absoluteUrl("/#website"),
  name: site.name,
  url: site.url,
  description: site.summary,
  inLanguage: "en-US",
};

const profilePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: `${site.name} Portfolio`,
  url: site.url,
  description: site.summary,
  mainEntity: { "@id": personJsonLd["@id"] },
  isPartOf: { "@id": websiteJsonLd["@id"] },
};

export function StructuredData() {
  return (
    <>
      <SchemaScript data={personJsonLd} />
      <SchemaScript data={websiteJsonLd} />
      <SchemaScript data={profilePageJsonLd} />
    </>
  );
}
