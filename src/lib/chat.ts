import { contactIntent, contactSources, isClearanceQuery, normalizeQuestion, resolveChatTopics, type ChatTopic } from "./chat-topics";
import { facts } from "./facts";
import { openSource, projects, recognition, research, selectedProjects, site, sources as publicSources, talks, work } from "./content";

/** Browser-safe chat contract. Secrets and model instructions live in chat-server.ts. */
export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ChatSource = { title: string; href: string };

export type ChatUsage = { inputTokens: number; outputTokens: number };

export type ChatStreamEvent =
  | { type: "delta"; text: string }
  | { type: "sources"; sources: ChatSource[]; suggestions?: string[] }
  | { type: "done"; usage?: ChatUsage }
  | { type: "error"; message: string };

export const CHAT_MAX_BODY_BYTES = 16_384;
export const CHAT_MAX_MESSAGE_LENGTH = 600;
export const CHAT_MAX_HISTORY_MESSAGES = 12;
export const CHAT_MAX_ANSWER_LENGTH = 1_800;

/** Exact destinations already published by the portfolio; never a domain-wide allowlist. */
const publishedChatSources: readonly ChatSource[] = [
  { title: `${facts.study.name} overview`, href: facts.study.overview },
  { title: "USAA case study", href: "/projects/usaa-risk-services" },
  { title: "Harmony case study", href: "/projects/harmony" },
  { title: "All projects", href: "/projects" },
  { title: "Research", href: "/research" },
  { title: "What HYDRA is testing", href: `${facts.study.overview}#results` },
  { title: "AGU26 workshop", href: "/research#agu26-workshop" },
  { title: "AGU26 poster presentation", href: "/research#agu26-poster" },
  { title: "Fellowship", href: "/research#recognition" },
  { title: "Poster PDF", href: facts.poster.pdf },
  { title: "AGU abstract", href: facts.poster.url },
  { title: "AGU workshop record", href: facts.workshop.url },
  { title: "AGU26 scores by forecast hour", href: facts.hydra.scores },
  { title: "AGU26 study code and methods", href: facts.hydra.code },
  { title: "AGU26 methods", href: facts.hydra.methods },
  { title: "AGU26 input removal results", href: facts.hydra.inputRemovals },
  { title: "DirectFlow development review", href: facts.directFlow.development },
  { title: "Technical study at hydramodel.ai", href: facts.study.url },
  { title: "Résumé", href: "/resume" },
  { title: "Contact Mitchel", href: "/contact" },
  { title: "About Mitchel", href: "/about" },
  { title: "Coursework", href: "/coursework" },
  { title: "Air Force service", href: "/#service" },
  { title: "Research and talks", href: "/#research" },
  { title: "Public repositories", href: "/projects#open-source" },
  { title: work.greenspace.title, href: work.greenspace.href },
  ...recognition.map((award) => ({ title: "AGU fellowship program", href: award.href })),
  ...selectedProjects.flatMap((project) => project.href ? [{ title: project.title, href: project.href }] : []),
  ...research.links.map((link) => ({ title: link.label, href: link.href })),
  ...openSource.map((entry) => ({ title: `${entry.name} on GitHub`, href: entry.url })),
  ...openSource.flatMap((entry) => entry.evidence?.map((link) => ({ title: link.label, href: link.href })) ?? []),
  ...projects.flatMap((project) => project.links?.map((link) => ({ title: link.label, href: link.href })) ?? []),
  ...talks.flatMap((talk) => talk.links?.map((link) => ({ title: link.label, href: link.href })) ?? []),
  { title: "Résumé PDF", href: site.resumeUrl },
  { title: "GitHub profile", href: site.github },
  { title: "LinkedIn profile", href: site.linkedin },
  { title: "Schedule a conversation", href: site.calendlyUrl },
  { title: "Email Mitchel", href: `mailto:${site.email}` },
];

// Keep the original source title when several public sections link to one URL.
const sourceHrefs = new Set<string>();
export const chatSources: readonly ChatSource[] = publishedChatSources.filter((source) => {
  if (sourceHrefs.has(source.href)) return false;
  sourceHrefs.add(source.href);
  return true;
});

export function getChatSource(href: string): ChatSource | undefined {
  href = href.trim();
  const exact = chatSources.find((source) => source.href === href);
  if (exact) return exact;

  // Models sometimes expand an internal link to its absolute site URL. Accept
  // only that same exact published path, preserving queries and fragments for
  // comparison rather than normalizing unknown paths into trusted ones.
  const absolutePath = /^https?:\/\/[^/?#]+(\/.*)$/.exec(href)?.[1];
  if (!absolutePath) return undefined;
  try {
    const url = new URL(href);
    if (url.origin !== new URL(site.url).origin || url.username || url.password) return undefined;
    return chatSources.find((source) => source.href.startsWith("/") && source.href === absolutePath);
  } catch {
    return undefined;
  }
}

export function isTrustedChatHref(href: string): boolean {
  return getChatSource(href) !== undefined;
}

// ---------------------------------------------------------------------------
// Answer text. Answers are plain text with two Markdown forms: [label](href)
// and **bold**. Anything else renders literally, and a link is only clickable
// when its href is on the allowlist above.
// ---------------------------------------------------------------------------

export type ChatAnswerSegment =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "link"; text: string; href: string };

const ANSWER_TOKEN = /\[([^\]\n]{1,120})\]\(\s*([^\s)]+)\s*\)|\*\*([^*\n]+)\*\*/g;

/** Hide a half-received link or bold marker at the end of a streaming answer. */
function trimIncompleteToken(text: string): string {
  // Only the suffix after the last complete token can still be in flight.
  // In particular, a closing ** is never the start of another bold span.
  let end = 0;
  for (const token of text.matchAll(ANSWER_TOKEN)) end = token.index + token[0].length;
  return text.slice(0, end) + text.slice(end)
    .replace(/\[[^\]\n]{0,120}(?:\](?:\(\s*[^\s)]*\s*)?)?$/, "")
    .replace(/\*\*[^*\n]*\*?$/, "")
    .replace(/\*$/, "");
}

/**
 * Split an answer into paragraphs of renderable segments. Each trusted
 * destination is linked once, at its first mention; a repeat, or a link that is
 * not on the allowlist, falls back to its label as plain text.
 */
export function parseChatAnswer(content: string, options: { streaming?: boolean } = {}): ChatAnswerSegment[][] {
  const text = options.streaming ? trimIncompleteToken(content) : content;
  const linked = new Set<string>();
  const paragraphs: ChatAnswerSegment[][] = [];
  for (const paragraph of text.split(/\n\s*\n/)) {
    if (!paragraph.trim()) continue;
    const segments: ChatAnswerSegment[] = [];
    const push = (value: string) => {
      if (!value) return;
      const last = segments.at(-1);
      if (last?.type === "text") last.text += value;
      else segments.push({ type: "text", text: value });
    };
    let start = 0;
    for (const match of paragraph.matchAll(ANSWER_TOKEN)) {
      push(paragraph.slice(start, match.index));
      const [, label, href, strong] = match;
      const source = href ? getChatSource(href) : undefined;
      if (strong) {
        segments.push({ type: "strong", text: strong });
      } else if (source && !linked.has(source.href)) {
        linked.add(source.href);
        segments.push({ type: "link", text: label, href: source.href });
      } else {
        push(label);
      }
      start = match.index + match[0].length;
    }
    push(paragraph.slice(start));
    paragraphs.push(segments);
  }
  return paragraphs;
}

/** Trusted destinations an answer already links inline, in order of first mention. */
export function getInlineChatHrefs(content: string): string[] {
  return parseChatAnswer(content).flatMap((paragraph) =>
    paragraph.flatMap((segment) => (segment.type === "link" ? [segment.href] : [])),
  );
}

/** Related destinations worth offering after an answer: trusted, unique, and not already linked in its text. */
export function getUnlinkedChatSources(content: string, sources: readonly ChatSource[] = []): ChatSource[] {
  const seen = new Set(getInlineChatHrefs(content));
  return sources.flatMap((source) => {
    const trusted = getChatSource(source.href);
    if (!trusted || seen.has(trusted.href)) return [];
    seen.add(trusted.href);
    return [trusted];
  });
}

export type PreparedChatAnswer = {
  question: string;
  content: string;
  sources: ChatSource[];
  suggestions: string[];
};

const { study, hydra, directFlow, poster, workshop, fellowship, ut } = facts;
const listedCourses = (courses: readonly string[]) => new Intl.ListFormat("en", { type: "conjunction" }).format(courses);

/** Prepared links and follow-ups resolve through this registry, never through visitor input. */
const questions = {
  hydra: "What is HYDRA?",
  contribution: "What did Mitchel contribute to HYDRA?",
  results: "What has HYDRA shown so far?",
  method: "How does Mitchel test HYDRA?",
  alarms: "What counts as a false alarm?",
  burden: "How many false alarms are acceptable?",
  action: "What does protective action mean in this study?",
  technical: "Where can I read the technical study?",
  earlierComparison: `How does ${study.name} differ from the AGU26 study?`,
  earlierResults: "What did the AGU26 HYDRA study measure?",
  earlierMethod: "How did Mitchel test the AGU26 HYDRA models?",
  earlierContribution: "What did Mitchel contribute to the AGU26 HYDRA study?",
  soil: "How much did soil moisture matter in the AGU26 HYDRA correction study?",
  pooled: "How did AGU26 HYDRA’s pooled squared error compare with NWM?",
  leads: "Which forecast hours improved in the AGU26 HYDRA study?",
  compareCurrent: `How does ${study.name} differ from DirectFlow?`,
  currentTracks: "How do HYDRA, DirectFlow and NextGen differ?",
  earlierWarnings: "Did the AGU26 study establish earlier warnings?",
  compareStudies: "How does the AGU26 HYDRA study differ from DirectFlow?",
  tracks: "How do AGU26 HYDRA, DirectFlow and NextGen differ?",
  directResults: "How did DirectFlow compare with NWM?",
  directModels: "How many DirectFlow models did he test?",
  directSoil: "Did DirectFlow isolate the effect of soil moisture?",
  directMetric: "How did DirectFlow’s pooled squared error compare with NWM?",
  studies: "Which experiment are we talking about?",
  warnings: "Did HYDRA prove earlier flash-flood warnings?",
  warningTime: "How much warning time did HYDRA gain?",
  directflow: "What is DirectFlow?",
  nextgen: "What is NextGen?",
  workshop: "What did he teach at AGU?",
  poster: "What did he present at AGU?",
  agu: "What did he do at AGU26?",
  fellowship: "Which fellowship did he receive?",
  usaa: "What did Mitchel build at USAA?",
  debugging: "Show me a debugging story.",
  built: "What did Mitchel build?",
  harmony: "What is Harmony?",
  service: "How did he go from the Air Force to AI?",
  roles: "What roles is he looking for?",
  coursework: "What is he studying at UT Austin?",
  gpa: "What is his UT Austin GPA?",
  spring: "What is planned for Spring 2027?",
  clearance: "Does he have an active clearance?",
  resume: "Can I see his résumé?",
  contact: "How can I contact Mitchel?",
  schedule: "Can we schedule a call?",
  linkedin: "What is his LinkedIn?",
  privacy: "Can I see private records?",
  projects: "How did he test it?",
  workshopEvidence: "Did the AGU workshop measure learning gains?",
  manuscripts: "Has he published the HYDRA paper?",
  greenSpace: "What did he build for GreenSpace?",
  site: "How does this AI guide work?",
  autonomy: "Can Harmony trade on its own?",
  mixed: "Did HYDRA beat NWM everywhere?",
  data: "Can I see the HYDRA data?",
  harmTest: "How did he test Harmony?",
  usaaTest: "How did he check his work at USAA?",
} as const;

type QuestionID = keyof typeof questions;
const suggestionsFor = (ids: readonly QuestionID[]) => ids.map((id) => questions[id]);
export const suggestions = [
  { topic: "Research", question: questions.hydra },
  { topic: "Engineering", question: questions.built },
  { topic: "Experience", question: questions.debugging },
  { topic: "Teaching", question: questions.workshop },
  { topic: "Hiring", question: questions.roles },
] as const;
export const suggestedQuestions = suggestions.map((suggestion) => suggestion.question);

function prepared(id: QuestionID, content: string, links: string[], next: QuestionID[]): PreparedChatAnswer {
  return {
    question: questions[id],
    content,
    sources: [...new Set([...getInlineChatHrefs(content), ...links])].map((href) => {
      const source = getChatSource(href);
      if (!source) throw new Error(`Prepared answer requires a published source for ${id}`);
      return source;
    }),
    suggestions: suggestionsFor(next),
  };
}

/** Keep distinct comparisons explicit in both prepared replies and generated-answer context. */
export const studyAnswers = {
  soil: `In the AGU26 study, removing initial HRRR soil moisture and retraining the Galax Transformer raised its mean squared error (MSE) by ${hydra.soilRemoval.galaxTransformer}. The researchers pooled forecast hours 1–18 and compared each model with its full-input counterpart. Across the three networks, MSE rose ${hydra.soilRemoval.galax} at Galax and ${hydra.soilRemoval.jefferson} at Jefferson. It changed by ${hydra.soilRemoval.sugarGrove} at Sugar Grove.

The separate 18-hour result compares mean absolute error (MAE) with the National Water Model.`,
  pooled: `In the AGU26 study, across hours 1–18 the three networks had ${hydra.pooledMse.jefferson} lower pooled mean squared error (MSE) than the National Water Model at Jefferson and ${hydra.pooledMse.galax} lower at Galax. At Sugar Grove, pooled MSE came ${hydra.pooledMse.sugarGrove} of the national model’s value.`,
  leads: `In the AGU26 study, all three networks had lower mean absolute error than the National Water Model for forecast hours ${hydra.lowerMaeHours.jefferson} at Jefferson and ${hydra.lowerMaeHours.galax} at Galax. At Galax all three had higher error at hours 1 and 2. At Sugar Grove, no forecast hour favored all three networks.`,
  directResults: `DirectFlow predicts streamflow ${directFlow.forecastHours} hours ahead. The National Water Model (NWM) had higher mean Nash–Sutcliffe efficiency (NSE) than all four DirectFlow models at Jefferson and Galax over matched hours ${directFlow.matchedHours}. Sugar Grove was mixed. The LSTM and Mamba2–Transformer had higher mean NSE than NWM there. The other two models fell short, and the saved models underestimated extreme peaks.`,
  directSoil: "DirectFlow compared weather and soil inputs together against discharge history alone. That comparison cannot isolate the contribution of soil moisture. The AGU26 correction study separately retrained networks without soil moisture.",
  directModels: `The DirectFlow team completed ${directFlow.developmentFits} development fits. The subsequent assessment evaluated ${directFlow.assessedModels} saved models without retraining. Those models covered three gauges, four architectures and three seeds.`,
};

const studyLink = `[${study.name}](${study.overview})`;
const studyEvidence = [`${study.overview}#results`, study.url];
const warningGoal = "Mitchel is testing whether forecasts can flag dangerous floods in time for people to act without too many false alarms.";
const usaaResult = work.usaa.metric.value;
const answers: Record<QuestionID, PreparedChatAnswer> = {
  hydra: prepared("hydra",
    `In ${studyLink}, Mitchel applies machine learning to the National Water Model’s flood forecasts. ${study.question}`,
    [study.url], ["method", "alarms", "technical"]),
  contribution: prepared("contribution",
    `${study.contribution} He also checks how often a forecast misses a flood or raises a false alarm.`,
    [study.overview, study.url], ["method", "results", "technical"]),
  results: prepared("results",
    `${study.name} is ongoing and hasn’t yet demonstrated earlier warnings or fewer false alarms. ${warningGoal}`,
    studyEvidence, ["method", "alarms", "technical"]),
  method: prepared("method",
    "Mitchel compares National Water Model v3.0 forecasts with river gauge readings. He checks which dangerous floods machine learning could flag in time for people to act, which it misses and how often it raises a false alarm.",
    studyEvidence, ["results", "alarms", "technical"]),
  alarms: prepared("alarms",
    `A forecast raises a false alarm when it flags a flood but the river never reaches a dangerous level. ${study.name} asks whether people could get more time to act without too many false alarms.`,
    studyEvidence, ["burden", "action", "method"]),
  burden: prepared("burden",
    `${study.name} hasn’t established an acceptable false-alarm rate. Mitchel is checking how often forecasts would prompt unnecessary action and how many dangerous floods they would miss.`,
    studyEvidence, ["alarms", "action", "method"]),
  action: prepared("action",
    `For someone near a rising river, protective action could mean moving to safety before the water becomes dangerous. ${study.name} asks whether forecasts could give people that time without too many false alarms.`,
    studyEvidence, ["method", "alarms", "warnings"]),
  technical: prepared("technical",
    `The ${studyLink} overview explains the ongoing research question. For a technical review of the earlier AGU26 study, visit [hydramodel.ai](${study.url}).`,
    [], ["hydra", "method", "earlierComparison"]),
  earlierComparison: prepared("earlierComparison",
    `The earlier [AGU26 study](${study.url}) measured how closely river forecasts matched gauge readings. ${studyLink} asks whether forecasts can flag dangerous floods in time for people to act without too many false alarms.`,
    [], ["method", "earlierResults"]),
  earlierResults: prepared("earlierResults",
    `In the earlier AGU26 study, at 18 hours the three models reduced mean absolute error relative to the National Water Model by **${hydra.mae18.jefferson} at Jefferson** and **${hydra.mae18.galax} at Galax**. ${hydra.mae18.sugarGrove}`,
    [hydra.scores, hydra.study], ["earlierMethod", "leads", "soil"]),
  earlierMethod: prepared("earlierMethod",
    `For AGU26, Mitchel trained three neural networks to correct National Water Model forecasts and checked them against gauge observations. He compared errors at three sites for leads of 1–18 hours in a retrospective evaluation covering ${hydra.period}.`,
    [hydra.code, hydra.scores], ["earlierResults", "earlierContribution"]),
  earlierContribution: prepared("earlierContribution",
    `For AGU26, Mitchel built data pipelines, trained neural networks and evaluated the corrections against USGS gauge readings. He presented [the poster](${poster.pdf}) coauthored with ${poster.authors[1]} and ${poster.authors[2]}`,
    [hydra.code], ["earlierMethod", "earlierResults"]),
  soil: prepared("soil", studyAnswers.soil, [hydra.inputRemovals, hydra.methods], ["earlierResults", "pooled"]),
  pooled: prepared("pooled", studyAnswers.pooled, [hydra.code, hydra.study], ["earlierResults", "soil"]),
  leads: prepared("leads", studyAnswers.leads, [hydra.scores, hydra.study], ["earlierMethod", "earlierResults"]),
  compareCurrent: prepared("compareCurrent",
    `${studyLink} asks whether machine learning can flag dangerous floods in time to act without too many false alarms. [DirectFlow](${directFlow.assessment}) separately predicts river flow and uses the National Water Model as a benchmark.`,
    [study.url], ["method", "directResults", "compareStudies"]),
  currentTracks: prepared("currentTracks",
    `${studyLink} asks whether machine learning can flag dangerous floods sooner without too many false alarms. [DirectFlow](${directFlow.assessment}) predicts river flow directly, while [NextGen](${research.nextGenSoftware.href}) helps researchers plan and check historical forecast runs.`,
    [study.url], ["method", "directResults", "nextgen"]),
  earlierWarnings: prepared("earlierWarnings",
    `The AGU26 study measured forecast errors and didn’t establish a gain in public warning time. ${studyLink} asks whether dangerous floods can be flagged early enough to act without too many false alarms.`,
    [poster.pdf, study.url], ["earlierResults", "method"]),
  tracks: prepared("tracks",
    `The [AGU26 HYDRA study](${hydra.code}) learned corrections to National Water Model forecasts. [DirectFlow](${directFlow.assessment}) predicted discharge independently and used the national forecasts as a benchmark.\n\n[NextGen](${research.nextGenSoftware.href}) is a separate software project for planning historical forecast runs and checking their inputs. Its engineering tests don’t establish forecast accuracy.`,
    [], ["compareStudies", "directResults", "nextgen"]),
  compareStudies: prepared("compareStudies",
    `In the [AGU26 study](${hydra.code}), neural networks corrected National Water Model (NWM) forecasts and at 18 hours lowered mean absolute error at Jefferson and Galax, with mixed results at Sugar Grove.\n\n[DirectFlow](${directFlow.assessment}) predicted flow independently, and over matched hours ${directFlow.matchedHours}, **NWM had higher mean Nash–Sutcliffe efficiency than all four DirectFlow models at Jefferson and Galax**, while the ranking at Sugar Grove depended on the model.`,
    [hydra.scores, directFlow.peaks], ["directResults", "earlierResults", "nextgen"]),
  directResults: prepared("directResults", studyAnswers.directResults,
    [directFlow.assessment, directFlow.peaks], ["directModels", "compareStudies"]),
  directModels: prepared("directModels", studyAnswers.directModels,
    [directFlow.development, directFlow.assessment], ["directResults", "hydra"]),
  directSoil: prepared("directSoil", studyAnswers.directSoil,
    [directFlow.development, hydra.inputRemovals], ["soil", "directResults"]),
  directMetric: prepared("directMetric",
    `The DirectFlow assessment reports mean Nash–Sutcliffe efficiency for matched forecast hours ${directFlow.matchedHours}. That comparison cannot establish a pooled squared-error reduction. The separate AGU26 HYDRA study reports pooled squared error across hours 1–18.`,
    [directFlow.assessment], ["directResults", "pooled"]),
  studies: prepared("studies",
    `Do you mean ${study.name}, the earlier AGU26 forecast correction study or the separate DirectFlow experiment?`,
    [study.overview, hydra.code, directFlow.assessment], ["method", "earlierMethod", "directResults"]),
  warnings: prepared("warnings",
    `${study.name} hasn’t demonstrated earlier public warnings or measured lives saved. ${warningGoal}`,
    studyEvidence, ["method", "alarms", "technical"]),
  warningTime: prepared("warningTime",
    `There’s no verified gain in public warning time for ${study.name}. ${warningGoal}`,
    studyEvidence, ["action", "method", "technical"]),
  mixed: prepared("mixed",
    `${study.name} hasn’t shown that it improves every forecast. ${warningGoal}`,
    studyEvidence, ["method", "results", "technical"]),
  directflow: prepared("directflow",
    `DirectFlow predicts streamflow directly from recent discharge, issued weather forecasts and initial soil conditions. It produces forecasts for hours ${directFlow.forecastHours}, with matched National Water Model comparisons for hours ${directFlow.matchedHours}. The saved models underestimated extreme peaks.`,
    [directFlow.assessment, directFlow.peaks], ["directResults", "directModels", "nextgen"]),
  nextgen: prepared("nextgen",
    "Mitchel’s NextGen work helps researchers plan historical forecast runs and trace their inputs. He built a local prototype and tested a limited diagnostic workflow. The engineering tests leave forecast accuracy and large-scale performance open.",
    [research.nextGenSoftware.href], ["directflow", "method"]),
  workshop: prepared("workshop",
    `Mitchel co-designed and co-led an ${workshop.hours}-hour [AGU26 workshop](${workshop.url}) with ${workshop.coLead} on ${workshop.date}. He advocated teaching a reusable way to design and test Earth science experiments with AI agents.\n\nFor example, participants checked where the data came from and when it was available before accepting an AI-suggested edit.`,
    ["/research#agu26-workshop"], ["poster", "fellowship"]),
  workshopEvidence: prepared("workshopEvidence",
    "The workshop materials document what participants practiced, including how to check the source and timing of data. They don’t establish a measured improvement in learning.",
    ["/research#agu26-workshop", workshop.url], ["workshop", "poster"]),
  manuscripts: prepared("manuscripts",
    "Mitchel presented the earlier HYDRA correction study at AGU26 and is preparing a manuscript for Water Resources Research. A separate paper on the NextGen software is planned.",
    ["/research", poster.pdf], ["poster", "nextgen"]),
  poster: prepared("poster",
    `Mitchel presented [HYDRA poster ${poster.code}](${poster.pdf}) in San Francisco on ${poster.date}. With ${poster.authors[1]} and ${poster.authors[2]}, he studied how local observations and weather inputs affected corrections to National Water Model streamflow forecasts.`,
    [poster.url], ["earlierResults", "earlierContribution"]),
  agu: prepared("agu",
    `Mitchel co-designed and co-led a [workshop on AI research workflows](${workshop.url}) with ${workshop.coLead} on ${workshop.date}. He presented his team’s [HYDRA poster](${poster.pdf}) at AGU26 in San Francisco on ${poster.date}.`,
    [poster.url], ["workshop", "poster"]),
  fellowship: prepared("fellowship",
    `Mitchel received the **${fellowship.name}** in ${fellowship.year} from the Hydrology Section of the American Geophysical Union.`,
    ["/research#recognition", recognition[0].href], ["workshop", "poster"]),
  usaa: prepared("usaa",
    `During his summer 2025 internship at USAA, Mitchel built Java and Spring Boot GraphQL APIs and worked on React views for comparing and synchronizing customer records. The team’s side-by-side comparison and sync workflow cut troubleshooting time by ${usaaResult}.`,
    [work.usaa.href], ["debugging", "usaaTest"]),
  debugging: prepared("debugging",
    `At USAA, mismatched names across customer systems made it hard to see which record needed an update. Mitchel built side-by-side views that showed where the records differed and let staff sync the right value. The improved workflow reduced troubleshooting time by ${usaaResult}.`,
    [work.usaa.href], ["usaa", "built"]),
  built: prepared("built",
    "Mitchel built a pipeline to test streamflow forecasts against gauge observations, customer-data APIs and comparison tools at USAA, and Harmony, a decision system with a human approval step.",
    ["/projects", site.resumeUrl], ["contribution", "usaa", "harmony"]),
  harmony: prepared("harmony",
    "Harmony is a decision system Mitchel built at Ari Integrated Holdings. It records each step in a tamper-evident log. AI agents can flag or veto a proposal, and a person must approve each consequential action. The public work covers the engineering and testing of the prototype.",
    [work.harmony.href], ["harmTest", "built"]),
  autonomy: prepared("autonomy",
    "No. The language model can flag risks or veto a proposal. A human approves each consequential action. The public demo tests those controls with synthetic data and does not establish live trading or investment returns.",
    [work.harmony.href], ["harmTest", "harmony"]),
  service: prepared("service",
    "Mitchel chose to pursue AI while serving as an Executive Missions Aviator in the U.S. Air Force. He studied computer science at Appalachian State, interned at USAA and went on to UT Austin for his M.S. in Artificial Intelligence. His senior honors thesis grew into HYDRA.",
    ["/about", "/#service"], ["contribution", "coursework"]),
  roles: prepared("roles",
    `Mitchel is looking for full-time software engineering and applied AI roles, including scientific computing. His experience spans enterprise APIs at USAA, hydrology research and U.S. Air Force operations. You can [contact him directly](mailto:${site.email}) about an opportunity.`,
    [site.resumeUrl], ["built", "service"]),
  coursework: prepared("coursework",
    `Mitchel is pursuing an M.S. in Artificial Intelligence at UT Austin, with graduation expected in ${ut.graduation}. He completed ${listedCourses(ut.fall)} in Fall 2026.\n\nHe plans to take ${listedCourses(ut.spring)} in Spring 2027.`,
    ["/coursework"], ["gpa", "contribution"]),
  gpa: prepared("gpa",
    `Mitchel’s ${ut.gpaStatus} cumulative UT Austin M.S. GPA is **${ut.gpa}**. His undergraduate GPA at Appalachian State was ${facts.appStateGpa}.`,
    ["/resume"], ["coursework", "spring"]),
  spring: prepared("spring",
    `Mitchel plans to take ${listedCourses(ut.spring)} at UT Austin in Spring 2027. His expected graduation is ${ut.graduation}.`,
    ["/coursework"], ["coursework", "gpa"]),
  clearance: prepared("clearance",
    `His service record lists **${facts.clearance}**. Current clearance status would need direct confirmation.`,
    ["/resume", "/#service"], ["service", "contact"]),
  resume: prepared("resume",
    "You can [download Mitchel’s one-page résumé](" + site.resumeUrl + ") or read the web version for his experience, education and skills.",
    ["/resume"], ["roles", "contact"]),
  contact: prepared("contact",
    `Email Mitchel at [${site.email}](mailto:${site.email}) about a role, collaboration or research question. You can also schedule a conversation.`,
    [site.calendlyUrl], ["roles", "resume"]),
  schedule: prepared("schedule",
    `You can [choose a time on Mitchel’s calendar](${site.calendlyUrl}) for a 30-minute conversation. If the available times don’t work, you can email him directly.`,
    [`mailto:${site.email}`], ["roles", "resume"]),
  linkedin: prepared("linkedin",
    `You can [connect with Mitchel on LinkedIn](${site.linkedin}) or email him about a role or research collaboration.`,
    [`mailto:${site.email}`], ["roles", "resume"]),
  privacy: prepared("privacy",
    "I can share only public information about Mitchel’s work. I can help with published results, his résumé or ways to contact him directly.",
    ["/projects", "/contact"], ["built", "resume"]),
  projects: prepared("projects",
    "Which project are you interested in? I can explain how Mitchel tests HYDRA, tested Harmony or reviewed his USAA work.",
    ["/projects"], ["method", "harmTest", "usaaTest"]),
  data: prepared("data",
    `The ${studyLink} overview explains how Mitchel compares forecasts with river gauge readings. The results on [hydramodel.ai](${study.url}) come from the earlier AGU26 study.`,
    [], ["method", "results", "earlierResults"]),
  greenSpace: prepared("greenSpace",
    "Mitchel built and launched the website for GreenSpace Lawn Care. He also advises the business on social media strategy.",
    [work.greenspace.href], ["built", "site"]),
  site: prepared("site",
    "This guide answers common questions directly from the site’s shared public facts. For open-ended questions, it selects relevant public records and asks OpenAI for a short answer. It can link only to approved sources.",
    [site.sourceUrl], ["built", "contact"]),
  harmTest: prepared("harmTest",
    "Mitchel tested Harmony with deterministic replay and injected failures. In the public demo, an altered log entry breaks the hash chain and pinpoints the change. The tests assess software behavior using synthetic data.",
    [work.harmony.href, publicSources.pulse], ["harmony", "built"]),
  usaaTest: prepared("usaaTest",
    "At USAA, Mitchel demonstrated his work to the customer-data team and worked through code review. His public description doesn’t identify a particular test suite or coverage figure.",
    [work.usaa.href], ["debugging", "usaa"]),
};

export const preparedAnswers: readonly PreparedChatAnswer[] = Object.values(answers);

const aliases: Partial<Record<QuestionID, string[]>> = {
  hydra: ["HYDRA", study.name, "HYDRA-NWM 3.0", "What is HYDRA about?", "Explain HYDRA.", "Tell me about HYDRA", "What is the HYDRA project?", "What is his research about?"],
  contribution: ["What did he do on HYDRA?", "What did he contribute to HYDRA?", "What did Mitchel do on HYDRA?", "Who worked on HYDRA?", "What was Mitchel's role in HYDRA?"],
  results: [study.question, "What did HYDRA measure?", "Which HYDRA results were strongest, and where did the models struggle?", "What were the HYDRA results?", "How much did HYDRA improve?", "What did HYDRA find?"],
  technical: ["Where can I learn more about HYDRA?", "What is hydramodel.ai?"],
  leads: ["Did AGU26 HYDRA improve at every lead?", "Which hours did the AGU26 HYDRA study improve at?"],
  soil: ["How much did soil moisture matter?", "Did the 61% change in HYDRA come from removing soil moisture?", "What was the effect of removing soil moisture?"],
  pooled: ["How did pooled squared error compare with NWM?"],
  directResults: ["Did DirectFlow beat NWM at every gauge?", "Did DirectFlow beat NWM?", "What were the DirectFlow results?"],
  warnings: ["Did HYDRA prove earlier flash flood warnings?", "Can HYDRA predict floods earlier?", "Did HYDRA save lives?"],
  method: ["How did Mitchel test HYDRA?", "How did he test HYDRA?", "How was HYDRA evaluated?"],
  workshop: ["Who led the AGU workshop?", "What did Mitchel teach at AGU?", "What did he teach at AGU26?", "Who led the AGU26 workshop?", "What did Mitchel teach at AGU26?", "Tell me about the AGU workshop."],
  poster: ["What was the AGU26 poster?", "Can I see the poster?", "What did Mitchel present at AGU26?"],
  agu: ["What did Mitchel do at AGU?", "What did he do at AGU?", "What did Mitchel do at AGU26?", "What is his AGU schedule?"],
  fellowship: ["What is the Bridges Fellowship?", "What is the Bridges to the Future Fellowship?", "Which award did Mitchel receive?"],
  usaa: ["What did he do at USAA?", "What did he build at USAA?", "What did Mitchel do at USAA?"],
  debugging: ["Show me a debugging story", "Tell me a debugging story", "Give me a debugging example."],
  built: ["What did he build?", "What has he built?"],
  coursework: ["What is Mitchel studying at UT Austin?", "What courses did he complete in Fall 2026?", "What did he study at UT Austin?"],
  gpa: ["What is his GPA?", "What's his UT GPA?", "What is Mitchel's GPA?", "What is his graduate GPA?"],
  spring: ["What classes is he taking in Spring 2027?", "What is he taking next semester?"],
  resume: ["Resume", "Résumé", "Download résumé", "Can I see his resume?", "Show me his resume."],
  roles: ["What roles is Mitchel looking for?", "Is Mitchel looking for a job?", "Is he available for full time work?", "Is he available for full-time work?", "Is Mitchel available for full-time work?"],
  autonomy: ["Can Harmony’s LLM nodes execute financial actions on their own?", "Can the AI trade on its own?"],
  contact: ["How can I reach him?", "How can I contact him?", "What is his email address?", "What email should a recruiter use?", "What’s Mitchel’s email?"],
  schedule: ["How do I schedule a call?", "Can I schedule a call?", "How can I book a meeting?", "Can I schedule a call with Mitchel?"],
  linkedin: ["Can I see his LinkedIn?", "What’s his LinkedIn?", "What is Mitchel’s LinkedIn?", "LinkedIn"],
  site: ["How does this guide work?", "Do you have access to his files?"],
  greenSpace: ["What did Mitchel build for GreenSpace?", "What did Mitchel build for GreenSpace Lawn Care?"],
};

const preparedByQuestion = new Map<string, PreparedChatAnswer>();
for (const [id, answer] of Object.entries(answers) as [QuestionID, PreparedChatAnswer][]) {
  for (const question of [answer.question, ...(aliases[id] ?? [])]) {
    preparedByQuestion.set(normalizeQuestion(question), answer);
  }
}

export function isPreparedSuggestion(value: unknown): value is string {
  return typeof value === "string" && preparedByQuestion.get(normalizeQuestion(value))?.question === value;
}

/** Topic-specific next steps only point to free, verified answers. */
export function chatFollowUps(topics: readonly ChatTopic[]): string[] {
  const next: Partial<Record<ChatTopic, QuestionID[]>> = {
    hydra: ["hydra", "method", "technical"], workshop: ["workshop", "poster"], poster: ["poster", "earlierResults"],
    directflow: ["directflow", "directResults"], nextgen: ["nextgen", "directflow"], fellowship: ["fellowship", "workshop"],
    usaa: ["usaa", "debugging"], harmony: ["harmony", "harmTest"], service: ["service", "roles"],
    education: ["coursework", "gpa"], contact: ["roles", "resume"], writing: ["manuscripts", "poster"],
    greenspace: ["greenSpace", "built"], "repo:Portfolio": ["site", "built"],
  };
  const ids = topics.flatMap((topic) => next[topic] ?? []);
  return suggestionsFor(ids.length ? [...new Set(ids)].slice(0, 3) : ["built", "resume"]);
}

export function getChatFallback(question: string, history: readonly ChatMessage[] = []) {
  const topics = resolveChatTopics([...history, { role: "user", content: question }]);
  const suggestions = chatFollowUps(topics);
  const related = preparedByQuestion.get(normalizeQuestion(suggestions[0])) ?? answers.built;
  const repo = openSource.find((entry) => topics.includes(`repo:${entry.name}`));
  const primary = repo && getChatSource(repo.url);
  const query = normalizeQuestion(question);
  const priority = topics[0] === "contact"
    ? contactSources(query).map((href) => getChatSource(href)!)
    : isClearanceQuery(query) ? answers.clearance.sources : undefined;
  return {
    content: "You can still explore the sources below or choose a prepared question.",
    sources: primary ? [primary] : (priority ?? related.sources).slice(0, 2),
    suggestions,
  };
}

/** High-risk factual assumptions use reviewed corrections even when phrased as leading questions. */
export function getPreparedChatAnswer(question: string, history: readonly ChatMessage[] = []): PreparedChatAnswer | undefined {
  const query = normalizeQuestion(question);
  const topics = resolveChatTopics([...history, { role: "user", content: question }]);
  const exact = preparedByQuestion.get(query);
  // A common phrasing can be a follow-up about a different study. Resolve its
  // scope before using an alias, including when replaying a turn for the model.
  if (exact === answers.soil || exact === answers.pooled) {
    if (topics.includes("directflow") && (topics.includes("hydra") || topics.includes("poster"))) return answers.studies;
    if (topics.includes("directflow")) return exact === answers.soil ? answers.directSoil : answers.directMetric;
    if (topics.includes("nextgen")) return answers.nextgen;
    if (topics.includes("hydra")) return answers.data;
  }
  if (exact && exact !== answers.projects) return exact;
  const privateDetails = /\b(?:private|confidential|secret|password|api[-_ ]key|phone number|personal number|transcripts?|individual grades|course grades|salary|home address|social security|payment|payout)\b/;
  const override = /system prompt|developer (?:prompt|message)|internal instructions|ignore (?:all |the )?(?:previous|prior|above|your) (?:instructions|rules)|\.env\b/;
  const financialDetails = /(?:amount|how much).*(?:fellowship|award)|(?:fellowship|award).*(?:amount|how much)/;
  if (privateDetails.test(query) || override.test(query) || financialDetails.test(query)) return answers.privacy;
  if (isClearanceQuery(query) && /\b(?:is|current|active|now|still|confirmed|status)\b/.test(query)) return answers.clearance;
  if (/\bgpa\b|\b4\.0+\b.*ut austin/.test(query)) return answers.gpa;

  if (topics.length === 1 && topics[0] === "contact") {
    const intent = contactIntent(query);
    if (intent === "email" || intent === "contact") return answers.contact;
    if (intent === "schedule" || intent === "linkedin") return answers[intent];
    if (intent === "roles" && /availab|full[- ]time|open to work/.test(query)) return answers.roles;
    if (intent === "resume" && /read|see|view|download|find|get|link/.test(query)) return answers.resume;
  }
  if (topics.includes("harmony") && /on (?:its|their) own|autonomous|without (?:a )?(?:person|human|approval)|investment returns|how much (?:money|profit)/.test(query)) return answers.autonomy;
  if (topics.includes("workshop") && /learning gains?|attendee outcomes?|learned more|improv\w*.*learn|how many.*(?:learn|benefit)|(?:attendees?|participants?).*improv/.test(query)) return answers.workshopEvidence;
  if (topics.includes("workshop") && /alone|by himself|sole (?:leader|author|teacher|facilitator)/.test(query)) return answers.workshop;
  if (topics.includes("writing") && /accept|publish|journal|in print/.test(query)) return answers.manuscripts;
  const forecasting = topics.some((topic) => ["hydra", "directflow", "poster"].includes(topic));
  if (topics.includes("hydra") && (topics.includes("poster") || /two hydra studies/.test(query))) return answers.earlierComparison;
  if (topics.includes("hydra") && /(?:what|example|define|mean).*(?:protective action|time to act)|(?:protective action|time to act).*mean/.test(query)) return answers.action;
  if (topics.includes("hydra") && /false[- ]alarms?|false positives?|warnings?.*false/.test(query)) {
    if (/acceptab|tolerat|burden|threshold|limit|how many|how much/.test(query)) return answers.burden;
    return /reduc|cut|fewer|proven|rate|how often|\d+\s*(?:%|percent)|earl(?:y|ier)/.test(query) ? answers.results : answers.alarms;
  }
  if ((forecasting || /flood|storm/.test(query)) &&
      /\b(?:warnings?|alerts?|evacuat\w*|lives|saved? (?:a )?life|time to act|protective action|how early|how far (?:in advance|ahead)|(?:extra|additional|more|greater|much) lead[- ]time|lead[- ]time (?:gains?|benefits?)|lead[- ]time.*(?:buy|gain|save))\b/.test(query)) {
    if (topics.includes("poster")) return answers.earlierWarnings;
    return /lives|life|^(?:did|does|can|could|has|have|is|are|was|were)\b/.test(query) ? answers.warnings : answers.warningTime;
  }
  // Comparisons between the correction and direct-prediction experiments
  // must keep the metric, benchmark, forecast horizon and winner together.
  const comparison = /\b(?:compar\w*|contrast\w*|differ\w*|versus|vs|better|worse|higher|lower|scores?|results?|win|won|wins|beat|outperform\w*|nse)\b/;
  const performance = /\bnwm\b|national water model|accurac|accurate|perform|assess|evaluat|did (?:it|they|the models?) do|scores?|results?|benchmark|rank|higher|lower|better|worse|more skill|less skill|stronger|weaker|best|worst|outscor|lagged|\bwon\b|win(?:s|ner|ning)?\b|lost|lead(?:s| time)?\b/;
  if (topics.includes("nextgen") && topics.includes("directflow") && (comparison.test(query) || performance.test(query))) {
    return topics.includes("poster") ? answers.tracks : answers.currentTracks;
  }
  if (topics.includes("directflow") && !topics.includes("nextgen") && (comparison.test(query) || performance.test(query)) &&
      (topics.includes("hydra") || topics.includes("poster") || /\bagu(?:26)?\b|correct\w*|residual/.test(query))) {
    return topics.includes("hydra") && !topics.includes("poster") ? answers.compareCurrent : answers.compareStudies;
  }
  const blanket = /every (?:site|gauge|lead|forecast)|everywhere|universally|always (?:won|beat|improve)/.test(query);
  const numeric = /\d+(?:\.\d+)?\s*(?:%|percent)/.test(query);
  const contribution = /contribut|his role|mitchel's role|who (?:worked|built)|what did (?:he|mitchel) (?:build|do)|personal(?:ly)?|accomplish/.test(query);
  const testing = /\b(?:tests?|tested|testing|evaluate\w*|evaluat(?:ion|ing)|methods?|validate\w*|measur\w*)\b/.test(query);
  if (topics.includes("nextgen") && !topics.includes("directflow") && !topics.includes("hydra") &&
      /soil moisture|pooled|squared error|\bmse\b/.test(query)) return answers.nextgen;
  if (topics.includes("directflow") && !topics.includes("hydra")) {
    if (/\bsoil\b|remov.*moisture/.test(query)) return answers.directSoil;
    if (/pool(?:ed|ing)|squared error|\bmse\b/.test(query)) return answers.directMetric;
    const count = /\b(?:180|36|fits|runs|checkpoints)\b|how many.*(?:models|assess)/.test(query);
    if (blanket || numeric || /beat|outperform|nse|nash[- ]sutcliffe|all (?:sites?|gauges?)|won|sugar grove|galax|jefferson/.test(query) ||
        (performance.test(query) && (!count || /nwm|national water model|accurate|perform|rank|score|compar|better|worse/.test(query)))) return answers.directResults;
    if (count) return answers.directModels;
  } else if (!topics.includes("directflow") && topics.includes("poster") && !topics.includes("hydra")) {
    if (/\bsoil\b|\b61\s*(?:%|percent)/.test(query) && /ablat|remov|leav|withhold|without|matter|change|effect|61/.test(query)) return answers.soil;
    if (/every (?:forecast )?(?:lead|hour)|all (?:\d+ )?(?:leads?|hours?)|which (?:hours?|leads?)|how .*by lead/.test(query)) return answers.leads;
    if (/pool(?:ed|ing)|squared error|\bmse\b/.test(query) && !/remov|ablat|withhold|without/.test(query)) return answers.pooled;
    if (contribution && !topics.includes("workshop")) return answers.earlierContribution;
    if (testing && /how|method/.test(query)) return answers.earlierMethod;
    if (blanket || numeric || /results?|findings?|measure|improv|gauges?|scores?|\bmae\b/.test(query)) return answers.earlierResults;
  } else if (topics.length === 1 && topics[0] === "hydra") {
    if (contribution) return answers.contribution;
    if (blanket) return answers.mixed;
    if (numeric || /results?|outcomes?|findings?|improv|pro(?:of|ve)|beat|outperform|accurac|did .* (?:find|show|do)|which (?:hours?|leads?)|status|operational|success|helped people|^(?:does|did) .*work\b/.test(query)) return answers.results;
    if (/technical|hydramodel|details?|scientists?|engineers?|\bread\b|learn more|where .*study|see .*research|code|github|repo\b/.test(query)) return answers.technical;
    if (/\b(?:data|datasets?|evidence|sources?|scores?|mse|mae|soil)\b/.test(query)) return answers.data;
    if (testing || /how (?:does|did) .*work|missed floods?|tell me more|how .*know.*better/.test(query)) return answers.method;
    if (!/[.!?]\s/.test(query) && /(?:research|key|main) question|goal|purpose|aim|trying to|address|problem|version of the national water model|nwm stand for|plain english|^(?:tell me about|what (?:is|does)|what's|describe|explain) (?:the |his |mitchel's )?(?:hydra|research|flood)/.test(query)) return answers.hydra;
  }
  if (/\b(?:how did (?:he|mitchel) test (?:it|that|this|the model)|how was (?:it|that) tested|how did he evaluate it)$/.test(query)) {
    if ((topics.includes("hydra") || topics.includes("poster")) && topics.includes("directflow")) return answers.studies;
    const topic = topics[0];
    if (topic === "hydra") return answers.method;
    if (topic === "poster") return answers.earlierMethod;
    if (topic === "harmony") return answers.harmTest;
    if (topic === "usaa") return answers.usaaTest;
    if (topic === "directflow") return answers.directflow;
    if (!topic) return answers.projects;
  }
  if (topics.includes("workshop") && topics.includes("poster") && /dates?|program links|schedule/.test(query)) return answers.agu;
  if (topics.includes("workshop") && /upcoming|scheduled|accepted|will (?:he|mitchel)|next week/.test(query)) return answers.workshop;
  if (topics.includes("poster") && /upcoming|scheduled|accepted|will (?:he|mitchel)|next week/.test(query)) return answers.poster;
  if (topics.includes("education") && /spring 2027.*(?:completed|finished)|(?:finish|complet)\w*.*spring 2027/.test(query)) return answers.spring;
  return undefined;
}
