import { facts } from "./facts";

const { ut, hydra, poster, workshop, fellowship } = facts;
const { mae18 } = hydra;
const list = new Intl.ListFormat("en-US");
export const almaMater = "Appalachian State University";

export const site = {
  name: "Mitchel Carson",
  title: "Software Engineer · Applied AI & Scientific Computing",
  headline: "Software Engineer · Applied AI & Scientific Computing",
  tagline: "From Air Force Two to applied AI.",
  summary:
    "Mitchel Carson is a software engineer, UT Austin graduate student in artificial intelligence and U.S. Air Force veteran. He researches streamflow forecasting through HYDRA, leads engineering at Ari Integrated Holdings and built customer data tools at USAA.",
  metaDescription:
    "Explore Mitchel Carson’s work in software engineering and applied AI, from HYDRA streamflow forecasts to customer data tools at USAA.",
  schemaJobTitle: "Software engineer",
  focusLine: "Air Force veteran · Applied AI · Scientific computing",
  runningHead: "Mitchel Carson · Portfolio",
  updated: facts.updated,
  updatedYear: facts.reviewedAt.slice(0, 4),
  resumePdfUpdated: facts.updated,
  resumeFilename: "mitchelcarson_resume.pdf",
  resumeUrl: "/mitchelcarson_resume.pdf",
  email: "mitchel.carson@gmail.com",
  github: "https://github.com/Mitchel34",
  sourceUrl: "https://github.com/Mitchel34/Portfolio",
  linkedin: "https://www.linkedin.com/in/mitchelcarson",
  url: "https://mitchelcarson.com",
  calendlyUrl: "https://calendly.com/mitchel-carson/30min",
  location: "Austin, Texas",
  timezone: "Central Time",
  clearance: facts.clearance,
};

// ---------------------------------------------------------------------------
// Evidence status system. Every research output, project, and course carries a
// status word next to a glyph; the tone decides the glyph (filled / half / hollow).
// ---------------------------------------------------------------------------

export type EvidenceStatus =
  | "accepted"
  | "completed"
  | "production"
  | "delivered"
  | "under-review"
  | "preliminary"
  | "submitted"
  | "in-progress"
  | "planned"
  | "active-development";

export type EvidenceTone = "confirmed" | "provisional" | "pending";

export const evidenceTone: Record<EvidenceStatus, EvidenceTone> = {
  accepted: "confirmed",
  completed: "confirmed",
  production: "confirmed",
  delivered: "confirmed",
  "under-review": "provisional",
  preliminary: "provisional",
  submitted: "provisional",
  "in-progress": "pending",
  planned: "pending",
  "active-development": "pending",
};

export const evidenceWord: Record<EvidenceStatus, string> = {
  accepted: "Accepted",
  completed: "Completed",
  production: "Production",
  delivered: "Delivered",
  "under-review": "Under review",
  preliminary: "Preliminary",
  submitted: "Submitted",
  "in-progress": "In progress",
  planned: "Planned",
  "active-development": "Active development",
};

// ---------------------------------------------------------------------------
// Navigation. Insertion order is the home-page order; numbers are rendered.
// ---------------------------------------------------------------------------

export type LandingSection = {
  id: string;
  number: string;
  label: string;
  href: string;
  description: string;
};

export const landingSections = {
  ask: {
    id: "ask-mitchel",
    number: "00",
    label: "Ask the AI guide",
    href: "/#ask-mitchel",
    description: "Questions about my work, answered by an AI guide",
  },
  work: {
    id: "work",
    number: "01",
    label: "Work",
    href: "/#work",
    description: "HYDRA, USAA, Ari’s Harmony platform and client work",
  },
  research: {
    id: "research",
    number: "02",
    label: "Research & Talks",
    href: "/#research",
    description: "AGU26 poster, workshop, fellowship and ongoing research",
  },
  service: {
    id: "service",
    number: "03",
    label: "Service",
    href: "/#service",
    description: "U.S. Air Force, 89th Airlift Wing",
  },
  path: {
    id: "path",
    number: "04",
    label: "Path",
    href: "/#path",
    description: "Air Force, computer science, USAA, UT Austin",
  },
  contact: {
    id: "contact",
    number: "05",
    label: "Contact",
    href: "/#contact",
    description: "Email, scheduling, and profiles",
  },
} as const satisfies Record<string, LandingSection>;

export const landingSectionList: LandingSection[] = Object.values(landingSections);

export type SitePage = { label: string; href: string; description: string };

export const sitePages: SitePage[] = [
  { label: "About", href: "/about", description: "The longer story and how I work" },
  { label: "Projects", href: "/projects", description: "Case studies and public code" },
  { label: "Research", href: "/research", description: "HYDRA in full" },
  { label: "Coursework", href: "/coursework", description: "UT Austin M.S. AI courses" },
  { label: "Résumé", href: "/resume", description: "PDF, experience, education" },
  { label: "Contact", href: "/contact", description: "Form and scheduling" },
];

// ---------------------------------------------------------------------------
// Home page: introduction and AI guide, work, research, service, path, contact.
// The home page introduces; detail lives on the project, research, and résumé
// pages. Each fact has one home, and everything else links to it:
//   service numbers and clearance  -> home, Service
//   USAA result                    -> home, Work (detail in the case study)
//   degrees and GPA                -> home, Path (courses on /coursework)
//   AGU26 and manuscript status    -> home, Research (detail on /research)
// The résumé page is the one deliberate full record, because it mirrors the PDF.
// Components read these; they never inline copy.
// ---------------------------------------------------------------------------

export const hero = {
  eyebrow: "Software engineer · Austin, Texas",
  statement: "With HYDRA, I test when local data can improve river forecasts.",
  background: "I’m an Air Force veteran pursuing an M.S. in Artificial Intelligence at UT Austin.",
};

/** The AI guide's visible copy. Each answer carries its own label: prepared, or generated by OpenAI. */
export const guide = {
  label: "AI guide",
  title: "Ask about Mitchel",
  placeholder: "Ask about his work",
};

export type SectionCopy = { title: string; lede?: string };

export const sectionCopy = {
  work: {
    title: "Selected work",
    lede: "I’ve built tools to evaluate streamflow forecasts, resolve customer record mismatches and review automated decisions.",
  },
  research: {
    title: "Research and talks",
    lede: "At AGU26 in San Francisco, I presented HYDRA and co-led a workshop on using AI to design and test scientific experiments.",
  },
  path: {
    title: "The path so far",
  },
  contact: {
    title: "Let’s talk.",
    lede:
      "I’m looking for full-time software engineering and applied AI roles. Email is the fastest way to reach me about a role or a research collaboration.",
  },
} satisfies Record<string, SectionCopy>;

// ---------------------------------------------------------------------------
// Service. Facts come only from Mitchel's own résumés; nothing here is inferred.
// ---------------------------------------------------------------------------

export type ServiceItem = { title: string; body: string };

export const service = {
  kicker: "U.S. Air Force · 89th Airlift Wing",
  title: "Aboard Air Force Two",
  intro: [
    "As an Executive Missions Aviator, I served on the aircrew for senior U.S. officials, including the Vice President and the Secretary of State.",
    "My job was to coordinate passenger safety and logistics with the flight crew, security teams and White House staff. During those years, I decided to pursue AI.",
  ],
  stats: [
    { value: "50+", label: "executive airlift missions" },
    { value: "30+", label: "countries" },
    { value: "Zero", label: "safety-related incidents" },
  ],
  record: [
    { term: "Role", value: "Executive Missions Aviator" },
    { term: "Station", value: "Joint Base Andrews, Maryland" },
    { term: "Service", value: "August 2020 – April 2023" },
    { term: "Clearance", value: site.clearance },
  ],
  clearanceNote: "I welcome conversations with defense, intelligence, and other mission-driven AI teams.",
  aboutLink: { label: "From aircrew to engineering", href: "/about#service" },
  // The job and its lessons are told on /about.
  duties: [
    {
      title: "On board",
      body: "As an Executive Missions Aviator, I served on the aircrew that flew senior U.S. officials, including the Vice President aboard Air Force Two.",
    },
    {
      title: "Passenger safety",
      body: "I coordinated passenger safety and logistics with pilots, fellow crew members, security teams and White House staff.",
    },
    {
      title: "Between flights",
      body: "I handled crew lodging and ground transport, visa applications, baggage, meal planning and travel billing.",
    },
  ] satisfies ServiceItem[],
  lessonsTitle: "What I carried into engineering",
  lessons: [
    {
      title: "Check the details early",
      body: "On an international mission, I had to check visas and lodging ahead of time. In research, I start by asking which observations a forecaster could have seen when the model ran.",
    },
    {
      title: "Help the next person act",
      body: "On a flight, the crew and security teams needed a shared understanding of what was happening. At USAA, I put conflicting records side by side so engineers could see which value needed attention.",
    },
  ] satisfies ServiceItem[],
};

// ---------------------------------------------------------------------------
// Path: the chronological story, one short chapter per stage.
// ---------------------------------------------------------------------------

export type StoryChapter = {
  marker: string;
  period: string;
  title: string;
  role: string;
  body?: string;
  link: { label: string; href: string };
};

export const story: StoryChapter[] = [
  {
    marker: "I",
    period: "2020 – 2023",
    title: "U.S. Air Force",
    role: "Executive Missions Aviator",
    link: { label: "Service", href: "/#service" },
  },
  {
    marker: "II",
    period: "Summer 2025",
    title: "USAA",
    role: "Software Engineering Intern",
    body: "I built comparison and synchronization tools for customer records in San Antonio.",
    link: { label: "Case study", href: "/projects/usaa-risk-services" },
  },
  {
    marker: "III",
    period: "Graduated December 2025",
    title: almaMater,
    role: "B.S. Computer Science, cum laude",
    body: "I earned a Data Science Certificate and wrote the honors thesis on runoff forecasting that grew into HYDRA.",
    link: { label: "Thesis code", href: "https://github.com/Mitchel34/Runoff_Forcasting" },
  },
  {
    marker: "IV",
    period: "2025 – present",
    title: "Ari Integrated Holdings",
    role: "Chief Technology Officer & Director",
    link: { label: "Harmony", href: "/projects/harmony" },
  },
  {
    marker: "V",
    period: `2026 – expected ${ut.graduation}`,
    title: "The University of Texas at Austin",
    role: `M.S. Artificial Intelligence · ${ut.gpa} GPA (${ut.gpaStatus})`,
    body: `I completed ${list.format(ut.fall)} in Fall 2026.`,
    link: { label: "Coursework", href: "/coursework" },
  },
];

// ---------------------------------------------------------------------------
// Work. Short summaries only; methods and background live on the project pages.
// Each project has its own treatment in WorkSection.
// ---------------------------------------------------------------------------

export const work = {
  hydra: {
    kicker: "Research",
    title: "HYDRA",
    subtitle: "Can local observations improve a national forecast?",
    summary:
      "I tested whether deep learning could correct streamflow forecasts at three Appalachian gauges. Two saw substantial improvements at 18 hours. The third showed why a model needs local testing.",
    status: "in-progress" as EvidenceStatus,
    href: "/projects/hydra-temporal",
    linkLabel: "Case study",
    codeHref: hydra.code,
  },
  usaa: {
    kicker: "Industry",
    title: "USAA",
    subtitle: "Reconciling customer records",
    metric: { value: "30%", label: "less troubleshooting time" },
    summary:
      "I built a side-by-side view and sync tools so engineers could trace different versions of a customer’s name back to the source record.",
    tags: ["React", "Redux", "GraphQL", "Java", "Spring Boot"],
    status: "production" as EvidenceStatus,
    href: "/projects/usaa-risk-services",
    linkLabel: "Case study",
  },
  harmony: {
    kicker: "Systems",
    title: "Harmony",
    subtitle: "Human review at Ari Integrated Holdings",
    summary: "I built a Python system that records each decision and requires a person to approve consequential actions. AI can flag a risk or veto a proposal.",
    /** Schematic of the declared path a decision takes. `advisory` marks the step that cannot execute. */
    steps: [
      { label: "Proposed action", note: "declared path" },
      { label: "LLM review", note: "can flag or veto", advisory: true },
      { label: "Human approval", note: "required" },
      { label: "Action", note: "executed" },
    ],
    logNote: "Tamper-evident log of every step",
    tags: ["Python", "scikit-learn", "SQLite", "React", "AWS"],
    status: "active-development" as EvidenceStatus,
    href: "/projects/harmony",
    linkLabel: "Case study",
  },
  greenspace: {
    kicker: "Client work",
    title: "GreenSpace Lawn Care",
    summary: "I built and launched GreenSpace’s website and advise the business on its social media strategy.",
    status: "delivered" as EvidenceStatus,
    href: "https://www.greenspacelawncare.us/",
    displayUrl: "greenspacelawncare.us",
  },
};

// ---------------------------------------------------------------------------
// Skills, each group grounded in where it was used. Rendered on /resume.
// ---------------------------------------------------------------------------

export type ToolkitGroup = {
  label: string;
  items: string[];
  /** Where the group was used; omitted when it would only restate the résumé. */
  usedIn?: string;
};

export const toolkit: ToolkitGroup[] = [
  {
    label: "Machine learning and data",
    items: [
      "PyTorch · MLX · scikit-learn",
      "LSTM, Transformer, and Mamba-style models",
      "Leakage-aware temporal evaluation",
      "RMSE · NSE · MAE",
      "pandas · NumPy · xarray · PyArrow",
      "PostgreSQL · SQLite",
    ],
    usedIn: "HYDRA, Harmony, UT Austin coursework",
  },
  {
    label: "Backend and web",
    items: ["Java · Spring Boot", "GraphQL · REST", "FastAPI", "React · Redux · Next.js", "Node.js", "HTML/CSS · Tailwind CSS"],
    usedIn: "USAA, Harmony, client work, this site",
  },
  {
    label: "Cloud and tools",
    items: ["Google Cloud · Compute Engine · BigQuery · Cloud Storage", "AWS", "Docker · Linux", "Git · GitHub Actions · pytest · Jira"],
    usedIn: "HYDRA, Harmony, USAA",
  },
  {
    label: "Languages",
    items: ["Java", "Python", "JavaScript / TypeScript", "SQL", "C · C++ · Assembly", "Swift · R"],
  },
  {
    label: "Operations and leadership",
    items: [
      "Safety-critical operations",
      "In-flight service for distinguished visitors",
      "International mission logistics",
      "Visas, crew hotels, and subsistence billing",
      "Coordination with White House staff and security teams",
      "Technical communication",
    ],
    usedIn: "U.S. Air Force (89th Airlift Wing, Air Force Two), USAA, AGU26 workshop",
  },
];

export const focusAreas = [
  "Watershed forecasting and forecast reliability",
  "Recurrent networks, Transformers and state-space models",
  "Leakage-aware evaluation by lead time",
  "Human review in AI-assisted decision systems",
  "Research computing on Google Cloud and AWS",
  "Production software and APIs",
];

export type ProjectLink = {
  label: string;
  href: string;
};

export type ProjectCaseStudy = {
  architecture: string[];
  reliability: string[];
  delivery: string[];
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  status: "Active" | "Production" | "Active Development";
  /** One or two sentences for the /projects index; the case study carries the rest. */
  summary: string;
  problem: string;
  impact: string;
  approach: string[];
  stack: string[];
  results: string[];
  learnings: string[];
  caseStudy: ProjectCaseStudy;
  links?: ProjectLink[];
};

export function projectEvidenceStatus(status: Project["status"]): EvidenceStatus {
  switch (status) {
    case "Production":
      return "production";
    case "Active Development":
      return "active-development";
    case "Active":
    default:
      return "in-progress";
  }
}

export const about = {
  lede: "I served on executive airlift missions, then studied computer science in Boone, North Carolina. That’s where a question about flood forecasting took hold.",
  summary: [
    "I decided to pursue AI while serving in the Air Force. After leaving the 89th Airlift Wing, I enrolled at Appalachian State University.",
    "I was in Boone when Hurricane Helene hit. I wanted to understand how well a national forecast could describe what would happen on a particular river. My senior honors thesis on runoff forecasting grew into HYDRA.",
    "I spent a summer building customer data tools at USAA. Today I lead engineering at Ari Integrated Holdings and study artificial intelligence at UT Austin.",
  ],
  links: [
    { label: "Service record", href: "/#service" },
    { label: "Projects", href: "/projects" },
    { label: "Résumé", href: "/resume" },
  ],
  values: [
    {
      title: "Test against a simple alternative",
      description: "For a short river forecast, start with the last gauge reading. A more complex model has to earn its place.",
    },
    {
      title: "Make the result repeatable",
      description: "I keep data sources, model settings and random seeds with my experiments so a reviewer can retrace the steps.",
    },
    {
      title: "Look for the exception",
      description: "Two gauges showed lower error at 18 hours. The third told a different story. I show all three.",
    },
  ],
};

export const sources = {
  methods: hydra.methods,
  inputRemovals: hydra.inputRemovals,
  directFlow: facts.directFlow.code,
  assessment: facts.directFlow.assessment,
  peaks: facts.directFlow.peaks,
  nextGen: "https://github.com/Mitchel34/nextgen-reforecast-software",
  colab: "https://github.com/Mitchel34/agu26-colab",
  pulse: "https://github.com/Mitchel34/coinbase-pulse-trader-showcase",
  ari: "https://www.ariintegratedholdings.com/",
  chronos: "https://github.com/Mitchel34/chronos-vs-random-walk",
} as const;

const resultsAt18 = `At 18 hours, all three models lowered mean absolute error relative to the National Water Model by ${mae18.jefferson} at Jefferson and ${mae18.galax} at Galax.`;
const forecastLimit = "Earlier flash-flood warnings are a research goal. This study measured streamflow error and did not test when people received warnings.";

export const projects: Project[] = [
  {
    slug: "hydra-temporal",
    title: "HYDRA",
    subtitle: "Local corrections to National Water Model forecasts",
    status: "Active",
    summary:
      "I tested three neural networks against USGS gauge observations. At 18 hours, all three improved forecasts at Jefferson and Galax, with mixed results at Sugar Grove.",
    problem:
      "Can recent river observations and local weather forecasts tell us where a national streamflow forecast will miss?",
    impact:
      "I built the data pipelines, trained models and compared forecasts against gauge readings. I presented our three-gauge study at AGU26 in San Francisco.",
    approach: [
      "I matched each National Water Model (NWM) forecast to observed flow at the same gauge and hour. Subtracting the forecast from the observation gave the model a correction to learn.",
      "I tested an LSTM, a GRU with forecast convolutions and a temporal Transformer at each site, then compared their predictions with the original NWM forecasts.",
      "To learn which inputs mattered, I retrained the models with one group of predictors removed at a time.",
    ],
    stack: ["Python", "PyTorch", "USGS", "NWM", "HRRR", "LSTM", "GRU", "Transformer"],
    results: [resultsAt18, mae18.sugarGrove],
    learnings: [
      "Averages can hide a reversal. At Sugar Grove the Transformer made the 18-hour forecast worse, even though it helped at the other two gauges.",
      forecastLimit,
    ],
    caseStudy: {
      architecture: [
        "Each network used a week of hourly gauge history, the NWM forecast, weather predictions and initial soil moisture from the High-Resolution Rapid Refresh (HRRR) model.",
        "For each hour from 1 to 18, the network predicted a correction that we added to the NWM value. It could move that forecast up or down.",
      ],
      reliability: [
        `We developed models on the first year of records and evaluated them from ${hydra.period}. Earlier work had already used that evaluation period.`,
        "We compared forecasts at matching lead times and averaged the scores across three training seeds. Shared storms limit how far these results generalize.",
      ],
      delivery: [
        `I presented poster ${poster.code} at AGU26. My coauthors were ${poster.authors[1]} and ${poster.authors[2]}`,
        "The public study includes the model code, score tables and instructions for regenerating the tables from the archived results.",
      ],
    },
    links: [
      { label: "Poster (PDF)", href: poster.pdf },
      { label: "Interactive figures", href: hydra.study },
      { label: "AGU study code", href: hydra.code },
      { label: "Scores by lead time", href: hydra.scores },
      { label: "Methods", href: sources.methods },
      { label: "Research and talks", href: "/research" },
    ],
  },
  {
    slug: "usaa-risk-services",
    title: "USAA",
    subtitle: "Finding and fixing mismatched customer records",
    status: "Production",
    summary:
      `I built full-stack tools to compare and synchronize names across customer records. Side-by-side views and sync controls cut troubleshooting time by ${work.usaa.metric.value}.`,
    problem:
      "A customer’s name could differ between the source record and a downstream system. Engineers needed to see where the values diverged before they could resolve the mismatch.",
    impact:
      "During my software engineering internship in San Antonio, I built comparison views, synchronization features and GraphQL APIs for the customer data team.",
    approach: [
      "I placed the source name beside its downstream counterpart so engineers could compare the two values directly.",
      "I added sync actions to correct mismatches from the same workflow.",
    ],
    stack: ["Java", "Spring Boot", "GraphQL", "REST", "React", "Redux"],
    results: [
      `The comparison views and sync actions reduced troubleshooting time by ${work.usaa.metric.value}.`,
    ],
    learnings: [
      "The source of a value matters as much as the value itself. Showing both records together helped engineers decide which one needed a correction.",
    ],
    caseStudy: {
      architecture: [
        "I used React and Redux to display the comparison and connected the front end to REST services.",
        "I built GraphQL APIs in Java and Spring Boot for customer records.",
      ],
      reliability: [
        "I kept the source and downstream records distinct in the comparison so engineers could check a mismatch before syncing.",
      ],
      delivery: [
        "I presented feature demos to the core customer data team, participated in sprint planning and worked through code review with other engineers.",
      ],
    },
    links: [{ label: "Résumé", href: "/resume" }],
  },
  {
    slug: "harmony",
    title: "Harmony",
    subtitle: "A reviewable decision system for Ari Integrated Holdings",
    status: "Active Development",
    summary:
      "I built Coinbase Pulse Trader, the alpha of Ari’s Harmony platform. A state machine defines the allowed actions, a person approves consequential decisions and a chained log records each step.",
    problem:
      "How can a team use language models for research while keeping a human responsible for every consequential action?",
    impact:
      "As CTO and director at Ari Integrated Holdings, I built an event-driven Python system and a separate web portal for investors.",
    approach: [
      "I defined the steps a proposal can take and the transitions the system must reject.",
      "I gave the language model an advisory role. It can flag a risk or veto a proposal. Only a person can approve an action.",
    ],
    stack: ["Python", "SQLite", "scikit-learn", "React", "AWS"],
    results: [
      "The offline demo rejects an invalid transition and pinpoints a changed entry in a synthetic log. It runs locally without an exchange connection.",
    ],
    learnings: [
      "Logging a decision is only useful if another engineer can replay it and identify exactly where the record diverged.",
    ],
    caseStudy: {
      architecture: [
        "Each event carries a hash tied to the previous record. Changing an earlier payload breaks the chain.",
        "The public example uses an in-memory SQLite database and repeatable synthetic inputs.",
      ],
      reliability: [
        "I tested the workflow by replaying the same events and injecting failures, including an altered log entry.",
        "A human must approve each consequential action. The AI components cannot execute trades.",
      ],
      delivery: [
        "I published selected engineering components as a standalone demonstration. The internal platform and trading implementation remain private.",
        "I also built Ari’s website and investor portal with Next.js, TypeScript, Prisma, PostgreSQL and NextAuth.",
      ],
    },
    links: [
      { label: "Offline engineering demo", href: sources.pulse },
      { label: "Ari Integrated Holdings", href: sources.ari },
    ],
  },
];

export const harmonyBoundaryNote =
  "Harmony is in active development. The public code demonstrates software behavior with synthetic inputs. It provides no evidence of investment returns or live execution.";

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

function isExternalLink(href: string) {
  return href.startsWith("http://") || href.startsWith("https://");
}

function isRepositoryLink(link: ProjectLink) {
  const label = link.label.toLowerCase();
  const href = link.href.toLowerCase();

  return (
    isExternalLink(link.href) &&
    (label.includes("github") ||
      label.includes("repo") ||
      href.includes("github.com") ||
      href.includes("gitlab.com") ||
      href.includes("bitbucket.org"))
  );
}

export function getProjectRepositoryUrl(project: Project) {
  return project.links?.find(isRepositoryLink)?.href;
}

export function getProjectPrimaryExternalLink(project: Project) {
  return getProjectRepositoryUrl(project) ?? project.links?.find((link) => isExternalLink(link.href))?.href;
}

/** The AGU study, independent DirectFlow experiment and NextGen software have separate evidence. */
export const research = {
  reviewedAt: facts.reviewedAt,
  title: "HYDRA streamflow research",
  status: "AGU26 study presented · Research ongoing",
  summary:
    "HYDRA began with a question about rivers in the southern Appalachians. Can a model learn from recent gauge readings and local weather to improve National Water Model streamflow forecasts?",
  scopeNote: forecastLimit,
  figures: {
    explorer: "Mean absolute error at three gauges, compared with the original National Water Model forecasts. Lower error means the predictions were closer to the observed flow.",
  },
  architecture: [
    "Each network learned the difference between a USGS gauge observation and the National Water Model (NWM) forecast for that hour. Adding the predicted difference to NWM yielded a local forecast.",
    "We paired 168 hours of gauge history and NWM forecasts with weather predictions and initial soil moisture from the High-Resolution Rapid Refresh (HRRR) model.",
    "We compared a sequence-to-sequence LSTM, a GRU with forecast convolutions and a temporal Transformer.",
    "We trained models separately at each gauge to predict corrections from 1 to 18 hours ahead.",
  ],
  evaluation: [
    `We used May 2021 through April 2022 for development, then evaluated the models from ${hydra.period}. We averaged each model’s scores over three training seeds.`,
    resultsAt18,
    mae18.sugarGrove,
    `When we retrained without initial soil moisture, mean squared error pooled over hours 1–18 rose ${hydra.soilRemoval.jefferson} at Jefferson and ${hydra.soilRemoval.galax} at Galax relative to the same models with all inputs. At Sugar Grove it changed by ${hydra.soilRemoval.sugarGrove}.`,
  ],
  reproducibility: [
    "The study repository includes code for all three architectures and the predictor groups used in each experiment.",
    "A Python script reproduces the score tables from a published snapshot. Rebuilding the training data also requires the original archived exports.",
  ],
  constraints: [
    "The archives do not establish when every input became available to a forecaster. The study measures retrospective performance.",
    "Earlier work used the same evaluation year. The three gauges shared storms, so they provide limited evidence about other basins and future floods.",
  ],
  directFlow: {
    summary: "In DirectFlow, I predicted hourly discharge from past flow, issued HRRR weather forecasts and soil conditions. The National Water Model served as an external benchmark.",
    assessment:
      "I evaluated saved LSTM, Transformer, GRU–Transformer and Mamba2–Transformer models without retraining. NWM had higher mean Nash–Sutcliffe efficiency at Jefferson and Galax. Results at Sugar Grove varied, and the saved models underestimated extreme peaks.",
    limits:
      `DirectFlow forecasts span hours ${facts.directFlow.forecastHours}. We matched NWM forecasts at hours ${facts.directFlow.matchedHours} using runs issued two hours earlier. We simulated an observation delay using revised historical USGS records.`,
    href: sources.directFlow,
    assessmentHref: sources.assessment,
    peaksHref: sources.peaks,
  },
  nextGenSoftware: {
    status: "Research software in development",
    summary: "I built tools to plan historical NextGen forecast runs, validate their inputs and trace where each result came from. A local browser prototype accompanies a tested workflow for specific Watauga inputs.",
    limits: "Hosted execution and scientific release remain unfinished. These checks establish software behavior only.",
    href: sources.nextGen,
  },
  links: [
    { label: "HYDRA case study", href: "/projects/hydra-temporal" },
    { label: "AGU26 poster (PDF)", href: poster.pdf },
    { label: "AGU study code", href: hydra.code },
    { label: "Interactive figures", href: hydra.study },
    { label: "Scores by lead time", href: hydra.scores },
    { label: "Input removal results", href: sources.inputRemovals },
    { label: "Methods and reproducibility", href: sources.methods },
    { label: "DirectFlow assessment", href: sources.assessment },
    { label: "Peak diagnostics", href: sources.peaks },
  ],
};

// ---------------------------------------------------------------------------
// Open source. Only verified public repositories; no counts or vanity metrics.
// An "Upstream contributions" group exists for future pull requests to other
// projects; a group with no entries is not rendered.
// ---------------------------------------------------------------------------

export type OpenSourceGroup = "Research code" | "Upstream contributions" | "Tooling" | "Coursework & explorations";

export const openSourceGroupOrder: OpenSourceGroup[] = [
  "Research code",
  "Upstream contributions",
  "Tooling",
  "Coursework & explorations",
];

export type OpenSourceEntry = {
  name: string;
  url: string;
  language: string;
  kind: "maintained" | "contribution";
  group: OpenSourceGroup;
  what: string;
  why: string;
  note?: string;
  evidence?: ProjectLink[];
  upstream?: { repo: string; prTitle: string; prUrl: string; mergedLabel: string };
};

export const openSource: OpenSourceEntry[] = [
  {
    name: "agu-hydra-streamflow-correction",
    url: hydra.code,
    language: "Python",
    kind: "maintained",
    group: "Research code",
    note: `AGU26 · ${poster.code}`,
    what: "Learn local corrections to National Water Model forecasts for three Appalachian gauges.",
    why: "The published tables show where each model improved forecasts and where it increased error.",
    evidence: [
      { label: "Scores by lead time", href: hydra.scores },
      { label: "Input removal results", href: sources.inputRemovals },
      { label: "Methods", href: sources.methods },
    ],
  },
  {
    name: "quantized-linear-inference-lab",
    url: "https://github.com/Mitchel34/quantized-linear-inference-lab",
    language: "Python",
    kind: "maintained",
    group: "Tooling",
    note: "completed synthetic evaluation",
    what: "Compare int8 quantization error using a single scale for a tensor or separate scales for each output row.",
    why: "Small, reproducible examples isolate rounding error. The lab measures accuracy in reconstructed arithmetic, without benchmarking inference speed.",
    evidence: [{ label: "Quantization lab results", href: "https://github.com/Mitchel34/quantized-linear-inference-lab/blob/3e0239f9e3232b2d18ccad4b537ea8490ce6794f/RESULTS.md" }],
  },
  {
    name: "batch-inference-contract-guard",
    url: "https://github.com/Mitchel34/batch-inference-contract-guard",
    language: "Python",
    kind: "maintained",
    group: "Tooling",
    note: "completed synthetic evaluation",
    what: "A Python library and command-line tool that check whether predictions match their IDs and score arrays meet the expected format.",
    why: "Tests use both intact and intentionally corrupted batches to catch silent alignment errors.",
    evidence: [{ label: "Contract guard results", href: "https://github.com/Mitchel34/batch-inference-contract-guard/blob/5b42348668e0e4a1b37aa4200f34a43fcb260403/RESULTS.md" }],
  },
  {
    name: "agent-replay-bench",
    url: "https://github.com/Mitchel34/agent-replay-bench",
    language: "Python",
    kind: "maintained",
    group: "Tooling",
    note: "completed synthetic evaluation",
    what: "Replay short agent traces using four simulated tools and compare the results across runs.",
    why: "Deliberate changes reveal which errors the comparison catches in synthetic runs.",
    evidence: [{ label: "Agent replay results", href: "https://github.com/Mitchel34/agent-replay-bench/blob/9731acb1c0125f9e6a400bec759647a3d1eeb080/evaluation/RESULTS.md" }],
  },
  {
    name: "hydra-directflow",
    url: sources.directFlow,
    language: "Python",
    kind: "maintained",
    group: "Research code",
    what: "Direct hourly streamflow forecasting with LSTM, Transformer, GRU–Transformer, and Mamba2–Transformer models in PyTorch.",
    why: "The assessment and peak analysis trace where the direct forecasts missed extreme flows.",
    evidence: [
      { label: "Saved-model assessment", href: sources.assessment },
      { label: "Peak diagnostics", href: sources.peaks },
    ],
  },
  {
    name: "nextgen-reforecast-software",
    url: sources.nextGen,
    language: "Python",
    kind: "maintained",
    group: "Research code",
    what: "Plan NextGen reforecasts, check inputs and run historical diagnostics for the Watauga basin.",
    why: "The local prototype records which inputs and settings produced each run. Hosted execution is in development.",
  },
  {
    name: "NextGen_Hydra",
    url: "https://github.com/Mitchel34/NextGen_Hydra",
    language: "Python",
    kind: "maintained",
    group: "Research code",
    what: "End-to-end automation to acquire, verify, and tidy historical NOAA NextGen streamflow data.",
    why: "These early tools prepared historical streamflow data for later NextGen research.",
  },
  {
    name: "hydra-nwm-streamflow-correction",
    url: "https://github.com/Mitchel34/hydra-nwm-streamflow-correction",
    language: "Python",
    kind: "maintained",
    group: "Research code",
    note: "earlier phase · 2025–2026",
    what: "GRU, Transformer, and conditioning-head models for National Water Model streamflow time-series regression.",
    why: "Earlier HYDRA phase on the National Water Model, kept public for lineage.",
  },
  {
    name: "Runoff_Forcasting",
    url: "https://github.com/Mitchel34/Runoff_Forcasting",
    language: "Python",
    kind: "maintained",
    group: "Research code",
    note: "thesis-era · 2025",
    what: "Prepare runoff records, train a neural network and evaluate corrected forecasts.",
    why: "Predecessor to HYDRA from the senior honors thesis, kept public so the lineage is visible.",
  },
  {
    name: "chronos-vs-random-walk",
    url: sources.chronos,
    language: "Python",
    kind: "maintained",
    group: "Research code",
    what: "Backtest Chronos models against simple forecasts on daily Bitcoin and Ether prices.",
    why: "A no-change forecast beat Chronos-2 on one-day log-price error in both tests.",
  },
  {
    name: "coinbase-pulse-trader-showcase",
    url: sources.pulse,
    language: "Python",
    kind: "maintained",
    group: "Tooling",
    what: "Run an offline demonstration of state transitions, repeatable event IDs and a tamper-evident SQLite log.",
    why: "Reproduce a rejected transition and detect a changed record with synthetic data, without connecting to an exchange.",
  },
  {
    name: "agu26-colab",
    url: sources.colab,
    language: "Python",
    kind: "maintained",
    group: "Coursework & explorations",
    what: "Participant notebooks from the AGU26 Arroyo Hondo workshop.",
    why: "Work through a streamflow experiment, check validation results and visualize errors at different forecast horizons.",
  },
  {
    name: "Portfolio",
    url: site.sourceUrl,
    language: "TypeScript",
    kind: "maintained",
    group: "Tooling",
    what: "I built this site with Next.js, React and TypeScript. The AI guide combines prepared answers with the OpenAI Responses API for custom questions.",
    why: "The guide, pages and résumé share the same public records so a new result or course update carries through.",
  },
  {
    name: "Bayesian_Network",
    url: "https://github.com/Mitchel34/Bayesian_Network",
    language: "R",
    kind: "maintained",
    group: "Coursework & explorations",
    what: "Test conditional independence and run inference in Bayesian networks.",
    why: "Probabilistic foundations that shape how I treat forecast uncertainty.",
  },
  {
    name: "MazeApp",
    url: "https://github.com/Mitchel34/MazeApp",
    language: "Java",
    kind: "maintained",
    group: "Coursework & explorations",
    what: "Generate a maze by randomized depth-first search and solve it with A* in a Java Swing interface.",
    why: "Follow how a search algorithm explores the available paths.",
  },
];

// ---------------------------------------------------------------------------
// Talks, workshops, and writing. Single source of truth for the home Research &
// Talks section, /research, and /resume. Statuses use the evidence system and match
// the current conference and manuscript milestones.
// ---------------------------------------------------------------------------

export type TalkKind = "Workshop" | "Talk" | "Abstract" | "Manuscript" | "Thesis" | "Poster";

export type TalkItem = {
  id: string;
  kind: TalkKind;
  order: number;
  title: string;
  venue: string;
  whenLabel: string;
  status: EvidenceStatus;
  role?: string;
  description: string;
  links?: { label: string; href: string }[];
  past?: boolean;
};

export const talks: TalkItem[] = [
  {
    id: "agu26-poster",
    kind: "Poster",
    order: 1,
    title: poster.title,
    venue: `AGU26 · ${poster.code} · San Francisco`,
    whenLabel: poster.date,
    status: "completed",
    role: "Presenting author",
    description:
      `I presented our study of local corrections to National Water Model forecasts. My coauthors were ${poster.authors[1]} and ${poster.authors[2]}`,
    links: [
      { label: "Poster (PDF)", href: poster.pdf },
      { label: "AGU abstract", href: poster.url },
      { label: "Study code", href: hydra.code },
    ],
    past: true,
  },
  {
    id: "agu26-workshop",
    kind: "Workshop",
    order: 2,
    title: workshop.title,
    venue: `AGU26 · ${workshop.code} · San Francisco`,
    whenLabel: workshop.date,
    status: "completed",
    role: "Co-designer and co-facilitator",
    description:
      `${workshop.coLead} and I co-designed and co-led this ${workshop.hours}-hour workshop on agentic AI in Earth and environmental science. I advocated teaching a workflow researchers could reuse to design and test experiments. In one exercise, participants checked where the data came from and when they were available before accepting an AI-suggested edit.`,
    links: [
      { label: "AGU workshop program", href: workshop.url },
      { label: "Workshop notebooks", href: sources.colab },
    ],
    past: true,
  },
  {
    id: "wrr-manuscript",
    kind: "Manuscript",
    order: 3,
    title: "Information-Source Attribution in Local National Water Model Streamflow Correction",
    venue: "Water Resources Research (target journal)",
    whenLabel: "In preparation",
    status: "in-progress",
    role: "First author",
    description:
      "We’re examining how much each input contributes to local corrections by retraining the models with one group of inputs withheld.",
    links: [{ label: "Input removal results", href: sources.inputRemovals }],
  },
  {
    id: "ems-software-paper",
    kind: "Manuscript",
    order: 4,
    title: "NextGen reforecast generation software",
    venue: "Environmental Modelling & Software (target journal)",
    whenLabel: "Planned",
    status: "planned",
    role: "Author",
    description:
      "A planned software paper on how to prepare and verify historical NextGen forecast runs.",
    links: [{ label: "Code on GitHub", href: sources.nextGen }],
  },
  {
    id: "honors-thesis",
    kind: "Thesis",
    order: 5,
    title: "Senior honors thesis on runoff forecasting with deep learning",
    venue: almaMater,
    whenLabel: "December 2025",
    status: "completed",
    role: "Author",
    description: "My undergraduate work on runoff forecasting laid the foundation for HYDRA.",
    links: [{ label: "Thesis code", href: "https://github.com/Mitchel34/Runoff_Forcasting" }],
    past: true,
  },
];

export const recognition = [
  {
    title: fellowship.name,
    organization: fellowship.organization,
    year: fellowship.year,
    description: "The Hydrology Section selected me for its fellowship supporting students in hydrologic science.",
    href: "https://connect.agu.org/hydrology/resources/bridges-to-the-future1/bridges-to-the-future-program-mission",
  },
];

export type DiscussionTopic = {
  title: string;
  prompt: string;
  groundedIn?: string;
};

export const discussions = {
  title: "Research and engineering conversations",
  intro: "A few questions I’d enjoy working through together.",
  topics: [
    {
      title: "Testing forecasts",
      prompt: "How do we check what data a model could have used at the time of a forecast?",
      groundedIn: "/research",
    },
    {
      title: "Local forecast errors",
      prompt: "Why did the same three models help at two gauges and struggle at a third?",
      groundedIn: "/projects/hydra-temporal",
    },
    {
      title: "AI in Earth science",
      prompt: "How can a team test an AI-suggested change to a scientific experiment?",
      groundedIn: "/#research",
    },
    {
      title: "Reviewing AI decisions",
      prompt: "What can a model recommend and which decisions should require a person’s approval?",
      groundedIn: "/projects/harmony",
    },
    {
      title: "From the military to software engineering",
      prompt: "How did I move from executive airlift into computer science and graduate research?",
      groundedIn: "/about",
    },
  ] satisfies DiscussionTopic[],
};

export type ExperienceItem = {
  role: string;
  org: string;
  period: string;
  highlights: string[];
  bridgingSentence?: string;
};

export const experience: ExperienceItem[] = [
  {
    role: "Machine Learning Researcher · HYDRA",
    org: almaMater,
    period: "2025 – present",
    highlights: [
      "Built Python and Google Cloud workflows to align river observations, weather data and National Water Model forecasts. Trained neural networks to correct those forecasts at three Appalachian gauges.",
      resultsAt18,
      mae18.sugarGrove,
      "Compared four architectures across 180 training runs in DirectFlow, a separate study of direct streamflow prediction.",
      `Presented poster ${poster.code} at AGU26 and co-led an ${workshop.hours}-hour research workshop with ${workshop.coLead}.`,
    ],
  },
  {
    role: "Chief Technology Officer & Director",
    org: "Ari Integrated Holdings",
    period: "2025 – present",
    highlights: [
      "Built Coinbase Pulse Trader, the alpha of Ari’s Harmony platform, with an explicit state machine, a tamper-evident event log and human approval before execution.",
      "Tested the system through deterministic replay and failure injection. Built the company website and investor portal with Next.js, TypeScript, Prisma, PostgreSQL and NextAuth.",
    ],
  },
  {
    role: "Software Engineering Intern",
    org: "USAA · San Antonio, TX",
    period: "May 2025 – August 2025",
    highlights: [
      "Built React and Redux comparison views connected to REST services, plus GraphQL APIs in Java and Spring Boot.",
      `Reduced troubleshooting time by ${work.usaa.metric.value} with side-by-side comparisons and sync actions for customer name mismatches.`,
    ],
  },
  {
    role: "Executive Missions Aviator",
    org: "United States Air Force · 89th Airlift Wing",
    period: "August 2020 – April 2023",
    highlights: [
      "Served on 50+ executive airlift missions across 30+ countries with zero safety incidents, including flights with the Vice President aboard Air Force Two.",
      "Managed passenger safety and logistics with flight crews, security teams and White House staff.",
      `${site.clearance}.`,
    ],
  },
];

export const selectedProjects: {
  title: string;
  period: string;
  description: string;
  href?: string;
}[] = [
  {
    title: "Time-series foundation model backtest",
    period: "2026",
    description:
      "I tested Chronos-2 against a no-change forecast on daily BTC-USD and ETH-USD prices. With log prices as input, the simpler forecast had lower one-day mean absolute error in both tests.",
    href: sources.chronos,
  },
  {
    title: "Y86-64 pipeline simulator",
    period: "February – April 2025",
    description:
      "I co-developed a five-stage processor simulator in C++11 for a team course project. We tested operand forwarding, load-use stalls and branch misprediction recovery with a regression suite.",
  },
];

export type CourseworkItem = {
  title: string;
  status: "Completed" | "Planned";
  term?: "Fall 2026" | "Spring 2027";
  description: string;
};

export function courseEvidenceStatus(status: CourseworkItem["status"]): EvidenceStatus {
  return status === "Completed" ? "completed" : "planned";
}

export const coursework = {
  program: "M.S. Artificial Intelligence",
  institution: "University of Texas at Austin",
  completed: [
    {
      title: ut.prior[0],
      status: "Completed",
      description: "How the design and use of AI affect individuals and communities.",
    },
    {
      title: ut.prior[1],
      status: "Completed",
      description: "Supervised and unsupervised learning, model selection and performance evaluation.",
    },
    {
      title: ut.prior[2],
      status: "Completed",
      description: "Neural network architectures, training and implementation.",
    },
    {
      title: ut.prior[3],
      status: "Completed",
      description: "How agents learn to choose actions from experience and feedback.",
    },
    {
      title: ut.fall[0],
      status: "Completed",
      term: "Fall 2026",
      description: "Advanced methods and recent research in deep learning.",
    },
    {
      title: ut.fall[1],
      status: "Completed",
      term: "Fall 2026",
      description: "Computational methods for understanding and generating language.",
    },
    {
      title: ut.fall[2],
      status: "Completed",
      term: "Fall 2026",
      description: "Mathematical methods for finding solutions under constraints.",
    },
  ] satisfies CourseworkItem[],
  planned: [
    {
      title: ut.spring[0],
      status: "Planned",
      term: "Spring 2027",
      description: "Applying machine learning to practical problems.",
    },
    {
      title: ut.spring[1],
      status: "Planned",
      term: "Spring 2027",
      description: "Theory and applications of modern generative models.",
    },
    {
      title: ut.spring[2],
      status: "Planned",
      term: "Spring 2027",
      description: "Using AI agents in software development.",
    },
  ] satisfies CourseworkItem[],
};

export const education = [
  {
    degree: coursework.program,
    org: coursework.institution,
    period: `In progress – expected ${ut.graduation}`,
    details: [
      `GPA ${ut.gpa} (${ut.gpaStatus}).`,
      `Completed in Spring and Summer 2026 · ${list.format(ut.prior)}.`,
      `Completed in Fall 2026 · ${list.format(ut.fall)}.`,
      `Planned for Spring 2027 · ${list.format(ut.spring)}.`,
    ],
  },
  {
    degree: "B.S. Computer Science",
    org: almaMater,
    period: "December 2025",
    details: [
      `Cum laude · GPA ${facts.appStateGpa}.`,
      "Senior honors thesis on runoff forecasting with deep learning.",
      "Data Science Certificate.",
    ],
  },
];

export const contact = {
  email: site.email,
  github: site.github,
  linkedin: site.linkedin,
};
