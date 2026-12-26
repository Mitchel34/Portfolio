/** Curated public facts shared by the site, guide and printable résumé. */
export const facts = {
  revision: "2026-12-26.1",
  // Date of the full profile and its reproducible résumé snapshot.
  reviewedAt: "2026-12-17",
  updated: "December 2026",
  ut: {
    gpa: "3.90/4.00",
    gpaStatus: "calculated",
    graduation: "May 2027",
    prior: ["Ethics in AI", "Machine Learning", "Deep Learning", "Reinforcement Learning"],
    fall: ["Advances in Deep Learning", "Natural Language Processing", "Optimization"],
    spring: ["Case Studies in Machine Learning", "Advances in Deep Generative Models", "Agentic Software Engineering"],
  },
  appStateGpa: "3.6/4.0",
  clearance: "Prior TS/SCI (adjudicated May 2022)",
  workshop: {
    title: "Best Practices for AI and Agentic Workflows in Earth Science Research",
    code: "SCIWS10",
    date: "December 6, 2026",
    hours: 8.5,
    coLead: "Dr. Mohammad Ali Javidian",
    url: "https://studio.m-anage.com/agu/agu26/meetingapp.cgi/Session/280856",
  },
  fellowship: {
    name: "Bridges to the Future Fellowship",
    organization: "American Geophysical Union, Hydrology Section",
    year: "2026",
  },
  poster: {
    title: "Hydra: Identifying Data That Improve Local National Water Model Streamflow Estimates",
    code: "H51P-1404",
    date: "December 11, 2026",
    authors: ["Mitchel Carson", "Mohammad Ali Javidian", "William P. Anderson Jr."],
    url: "https://studio.m-anage.com/agu/agu26/meetingapp.cgi/Paper/2094875",
    pdf: "/hydra-agu26.pdf",
  },
  /** The current question. The conference study and DirectFlow have separate evidence below. */
  study: {
    reviewedAt: "2026-12-26",
    name: "HYDRA–NWM v3.0",
    question: "Can HYDRA improve predictions of the most hazardous floods early enough to support meaningful protective action, without creating an unacceptable false-alarm burden?",
    summary: "I’m testing whether machine learning can improve the National Water Model’s forecasts of dangerous floods. I look at how much time people would have to act, which floods the forecasts miss and how often they raise a false alarm.",
    contribution: "Mitchel builds the software that compares National Water Model v3.0 forecasts with river gauge observations and tests whether machine learning can flag dangerous floods sooner.",
    limits: "The study is ongoing. Earlier warnings and a reduction in false alarms have yet to be demonstrated.",
    url: "https://www.hydramodel.ai/",
    overview: "/projects/hydra-temporal",
  },
  /** Earlier AGU26 correction study. Its scores cannot be attributed to NWM v3.0. */
  hydra: {
    code: "https://github.com/Mitchel34/agu-hydra-streamflow-correction",
    scores: "https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/main/results/scores_by_lead.csv",
    study: "https://www.hydramodel.ai/",
    methods: "https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/main/METHODS.md",
    inputRemovals: "https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/main/results/input_removals.csv",
    period: "May 2022 to April 2023",
    // All three networks had lower MAE than NWM over these lead hours, based on scores_by_lead.csv.
    lowerMaeHours: { jefferson: "2–18", galax: "5–18", sugarGrove: "none" },
    // % increase in pooled H1–18 MSE vs matched full-input refits. The 61% is Galax's Transformer.
    soilRemoval: { jefferson: "16–30%", galax: "22–61%", galaxTransformer: "61%", sugarGrove: "less than 1%" },
    // Separate comparison against the original NWM, pooled across forecast hours 1–18.
    pooledMse: { jefferson: "41–46%", galax: "36–49%", sugarGrove: "within about 1%" },
    mae18: {
      jefferson: "30–38%",
      galax: "22–29%",
      sugarGrove: "At Sugar Grove, two models reduced error by less than 1% and the Transformer increased it by 15%.",
    },
  },
  directFlow: {
    code: "https://github.com/Mitchel34/hydra-directflow",
    development: "https://github.com/Mitchel34/hydra-directflow/blob/main/docs/primary-development-review.md",
    assessment: "https://github.com/Mitchel34/hydra-directflow/blob/main/reports/assessment-firstpass-v1/README.md",
    peaks: "https://github.com/Mitchel34/hydra-directflow/blob/main/reports/assessment-event-diagnostics-v1/README.md",
    developmentFits: 180,
    assessedModels: 36,
    forecastHours: "1–18",
    matchedHours: "1–16",
  },
} as const;
