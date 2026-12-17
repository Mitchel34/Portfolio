/** Public, editable résumé copy. Supply the application phone only at print time. */
import { site, sources, work } from "../src/lib/content";
import { facts } from "../src/lib/facts";

export type Line = readonly (string | { text: string; href?: string })[];

export type Entry = {
  title: string;
  href?: string;
  subtitle?: string;
  dates: string;
  lines: readonly Line[];
};

const { ut, fellowship, workshop, poster, hydra } = facts;
const { mae18 } = hydra;

export const resume = {
  filename: site.resumeFilename,
  name: site.name,
  role: "Software Engineer · Applied AI",
  location: site.location,
  email: site.email,
  web: site.url,
  social: [site.linkedin, site.github],

  experience: [
    {
      title: work.hydra.title,
      href: hydra.study,
      subtitle: "Machine Learning Researcher, Appalachian State University",
      dates: "2025 - Present",
      lines: [
        [
          "Aligned USGS gauge readings with HRRR weather and soil data in Python. Trained ",
          { text: "LSTM, GRU+Conv and Transformer models", href: hydra.code },
          " to correct National Water Model (NWM) streamflow forecasts 1 to 18 hours ahead.",
        ],
        [
          "In retrospective tests, ",
          { text: "18-hour mean absolute error", href: hydra.scores },
          " (MAE) fell ",
          { text: mae18.jefferson },
          " at Jefferson and ",
          { text: mae18.galax },
          " at Galax relative to NWM. ",
          mae18.sugarGrove,
        ],
        [
          "In a separate ",
          { text: "DirectFlow", href: sources.directFlow },
          ` study, compared four architectures across ${facts.directFlow.developmentFits} training runs to predict streamflow directly.`,
        ],
      ],
    },
    {
      title: "Ari Integrated Holdings",
      href: sources.ari,
      subtitle: "Chief Technology Officer & Director",
      dates: "2025 - Present",
      lines: [
        [
          "Built the ",
          { text: "Python state machine", href: sources.pulse },
          " for Harmony’s Coinbase Pulse Trader prototype. Required human approval before execution, recorded events in a tamper-evident SQLite log and tested the workflow with deterministic replay and failure injection.",
        ],
        ["Developed the company website and investor portal with Next.js, TypeScript, Prisma and PostgreSQL."],
      ],
    },
    {
      title: "USAA",
      subtitle: "Software Engineering Intern, San Antonio, TX",
      dates: "May - Aug 2025",
      lines: [
        [
          "Cut troubleshooting time by ",
          { text: work.usaa.metric.value },
          " with side-by-side comparisons and controls to synchronize customer names.",
        ],
        ["Built GraphQL APIs in Java and Spring Boot and connected React and Redux views to REST endpoints."],
      ],
    },
    {
      title: "United States Air Force",
      subtitle: "Executive Missions Aviator, 89th Airlift Wing",
      dates: "Aug 2020 - Apr 2023",
      lines: [
        [
          "Managed passenger safety and logistics on ",
          { text: "50+ executive airlift missions" },
          " in 30+ countries with zero safety-related incidents. Flew with the Vice President aboard Air Force Two.",
        ],
      ],
    },
  ] satisfies Entry[],

  conference: [
    [
      "Presented ",
      { text: `poster ${poster.code}`, href: poster.url },
      ", “",
      { text: poster.title, href: new URL(poster.pdf, site.url).href },
      `,” coauthored with ${poster.authors[1]} and ${poster.authors[2]}`,
    ],
    [
      "Co-designed and co-led an ",
      { text: `${workshop.hours}-hour workshop`, href: workshop.url },
      ` on agentic AI in Earth science with ${workshop.coLead}. Taught a reusable method for designing and testing experiments. Participants checked data provenance and availability before accepting edits proposed by AI.`,
    ],
    [
      { text: fellowship.name },
      `, ${fellowship.organization}, ${fellowship.year}.`,
    ],
  ] satisfies Line[],

  education: [
    {
      title: "The University of Texas at Austin",
      subtitle: "M.S. in Artificial Intelligence",
      dates: `Expected ${ut.graduation}`,
      lines: [
        [`GPA ${ut.gpa} (${ut.gpaStatus}). Prior coursework · ${ut.prior.join(", ")}.`],
        [`Completed Fall 2026 · ${ut.fall.join(", ")}.`],
        [`Planned Spring 2027 · ${ut.spring.join(", ")}.`],
      ],
    },
    {
      title: "Appalachian State University",
      subtitle: "B.S. in Computer Science, cum laude",
      dates: "Dec 2025",
      lines: [
        [`GPA ${facts.appStateGpa}. Data Science Certificate. Honors thesis on deep learning for streamflow forecasting.`],
      ],
    },
  ] satisfies Entry[],

  projects: [
    {
      title: "Time-series foundation model backtest",
      href: sources.chronos,
      dates: "2026",
      lines: [
        [
          "Pre-registered a Chronos-2 backtest on 1,827 BTC-USD and 1,674 ETH-USD forecast dates. One-day log-price MAE exceeded the random walk baseline by 5.8% on BTC and 4.9% on ETH.",
        ],
      ],
    },
    {
      title: "Y86-64 pipeline simulator",
      subtitle: "Team project",
      dates: "Feb - Apr 2025",
      lines: [
        [
          "Co-developed a five-stage processor simulator in C++11. Used a regression suite to test operand forwarding, load-use stalls and branch misprediction recovery.",
        ],
      ],
    },
  ] satisfies Entry[],

  skills: [
    ["Languages", "Python, Java, C/C++, SQL, JavaScript, TypeScript"],
    ["ML & data", "PyTorch, scikit-learn, pandas, NumPy, xarray, PyArrow, time-series evaluation"],
    ["Backend & web", "Spring Boot, GraphQL, REST, FastAPI, React, Redux, Next.js, PostgreSQL, SQLite"],
    ["Cloud & tools", "Google Cloud (Compute Engine, Cloud Storage, BigQuery), Docker, Linux, Git, GitHub Actions, pytest"],
  ],
} as const;
