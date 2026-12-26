import type { ChatMessage } from "./chat";
import { openSource, site } from "./content";

/** The browser and server use the same topics for follow-ups. A topic is never a URL. */
export type ChatTopic =
  | "hydra" | "directflow" | "nextgen" | "poster" | "workshop" | "fellowship" | "writing"
  | "usaa" | "harmony" | "greenspace" | "chronos" | "y86"
  | "service" | "education" | "contact" | "background" | "skills" | "overview" | "repositories"
  | `repo:${string}`;

export function normalizeQuestion(value: string): string {
  return value.normalize("NFKC").toLowerCase()
    .replace(/[’‘]/g, "'").replace(/[‐‑‒–—]/g, "-")
    .replace(/\s+/g, " ").trim().replace(/[?!.,;:]+$/, "").trim();
}

function compact(value: string) {
  return value.replace(/[^a-z0-9]/g, "");
}

const labNames: Record<string, RegExp> = {
  "quantized-linear-inference-lab": /quantiz|\bint8\b|integer inference/,
  "batch-inference-contract-guard": /batch inference|contract guard|score vector|prediction id/,
  "agent-replay-bench": /agent replay|replay bench/,
};

export const isClearanceQuery = (query: string) => /\b(?:clearance|ts[\s/-]+sci)\b/.test(query);

/** Prefer the exact public destination the visitor asked for. */
export function contactIntent(query: string) {
  if (/\blinked[ -]?in\b/.test(query)) return "linkedin";
  if (/\bcalendly\b|\b(?:schedul\w*|book|set up|arrange|available for|grab)\b.*\b(?:call|coffee|chat|meeting|time slot|conversation)\b/.test(query)) return "schedule";
  if (/\be-?mail\b|\b(?:reach|get in touch|connect with)\b/.test(query)) return "email";
  // The last é is a Unicode letter, but JavaScript's ASCII word boundary misses it.
  if (/(?:^|[^\p{L}])(?:r[eé]sum[eé]|cv)(?!\p{L})/u.test(query)) return "resume";
  if (/\b(?:hiring|hire|hired|recruiter|jobs?|full[ -]?time)\b|roles? (?:is he|does he|is mitchel)|open to (?:work|roles)|(?:is he|is mitchel|his) availab/.test(query)) return "roles";
  if (/\bcontact\b/.test(query)) return "contact";
}

export function contactSources(query: string): string[] {
  const mail = `mailto:${site.email}`;
  switch (contactIntent(query)) {
    case "schedule": return [site.calendlyUrl, mail, "/contact"];
    case "linkedin": return [site.linkedin, "/contact"];
    case "email": return [mail, "/contact", site.calendlyUrl];
    case "resume": return [site.resumeUrl, "/resume", "/contact"];
    case "roles": return [mail, site.resumeUrl, "/contact"];
    default: return ["/contact", mail, site.calendlyUrl, site.linkedin];
  }
}

// A benchmark, input or gauge can occur in more than one study. The version
// and conference names are stronger evidence than those shared terms.
const currentStudy = /\bv(?:ersion *)?3(?:\.0)?\b|\b(?:nwm|hydra|national water model)[ -]3\.0\b|\b(?:current|ongoing|new|latest) (?:hydra|study|research)\b/;
const earlierMetric = /sugar grove|\bgalax\b|\bjefferson\b|soil moisture|remov\w*.*soil|squared error|absolute error|\b(?:mse|mae)\b|61\s*(?:%|percent)/;
const floodStudy = /streamflow|forecast|hydrolog|helene|watershed|research|gauge|lead[- ]time|flood|false[- ]alarms?|protective action|time to act|technical study|\bwater\b/;

// Keep explicit entities ahead of broad terms like "model", "study", and "research".
function namedTopics(query: string): ChatTopic[] {
  const topics = new Set<ChatTopic>();
  if (/overview.*project|all (?:of )?(?:his |the |mitchel's )?(?:public )?projects|all his project groups/.test(query)) {
    topics.add("overview");
  }
  const name = compact(query);
  const labs = /(?:machine learning|ml)(?: systems?)? (?:labs?|demos?|benchmarks?)/.test(query);
  for (const entry of openSource) {
    const matches = entry.name === "Portfolio"
      ? /\bthis (?:site|website|portfolio)|\bportfolio (?:site|website|stack|repo|source|code)|\b(?:built|build|building|implementation of) (?:the |his )?portfolio\b|\b(?:ai guide|this chat|chatbot)\b/.test(query)
      : name.includes(compact(entry.name.toLowerCase()));
    const lab = labNames[entry.name];
    if (matches || (lab && (labs || lab.test(query)))) topics.add(`repo:${entry.name}`);
  }
  if (/green\s*space|lawn care/.test(query)) topics.add("greenspace");
  if (/\busaa\b|\bdebugging story\b/.test(query)) topics.add("usaa");
  if (/\bharmony\b|\bari\b|coinbase pulse/.test(query)) topics.add("harmony");
  if (/\bchronos\b|time.series foundation|\bbacktest\b/.test(query)) topics.add("chronos");
  if (/\by86\b|pipeline simulator/.test(query)) topics.add("y86");
  if (/direct[ -]?flow/.test(query)) topics.add("directflow");
  if (/next[ -]?gen|reforecast software/.test(query)) topics.add("nextgen");
  if (/workshop|arroyo hondo|co[- ]?facilitat|\bsciws10\b|\b(?:teach|taught)\b.*\bagu/.test(query)) topics.add("workshop");
  const conference = /\bagu(?:26| 2026)?\b/.test(query);
  const poster = /poster|h51p|(?:previous|earlier|original|historical) hydra|hydra correction study/.test(query) ||
    (conference && /present|hydra|nwm|forecast|correction|study|project|results?|soil|direct[ -]?flow/.test(query) && !topics.has("workshop"));
  if (poster) topics.add("poster");
  if (/fellowship|bridges|recognition|award/.test(query)) topics.add("fellowship");
  if (/manuscript|publications?|paper|thesis|journal/.test(query)) topics.add("writing");
  if (/\bhydra\b|hydramodel\.ai|\bresidual|\bnwm\b|national water model/.test(query) || currentStudy.test(query)) {
    const related = topics.has("directflow") || topics.has("nextgen");
    const both = /\bhydra\b/.test(query) && /versus|\bvs\b|differ|compar\w*|hydra (?:and|or) |(?:and|or) hydra\b/.test(query);
    if (currentStudy.test(query) || (!poster && (!related || both))) topics.add("hydra");
  }
  if (conference && ![...topics].some((topic) => ["poster", "workshop", "hydra", "fellowship"].includes(topic))) {
    topics.add("poster").add("workshop");
  }
  if (/air force|aviat|military|veteran|airlift/.test(query) || isClearanceQuery(query)) topics.add("service");
  if (/course|education|degree|ut austin|university|school|\bstudent\b|\bgpa\b|gradua|fall 2026|spring 2027|agentic software engineering|optimization/.test(query)) topics.add("education");
  if (contactIntent(query)) topics.add("contact");
  if (/career|background|who is mitchel|tell me about (?:him|mitchel)\b/.test(query)) topics.add("background");
  if (!topics.size) {
    if (/client|small.business|website work|websites? for|web design/.test(query)) topics.add("greenspace");
    if (/graphql|spring boot|java\b|production api|enterprise|troubleshoot/.test(query)) topics.add("usaa");
    if (/extreme (?:event|peak)|peak diagnostics/.test(query)) topics.add("directflow");
    if (floodStudy.test(query) || earlierMetric.test(query)) topics.add("hydra");
    if (/\b(?:decision|autonomy|trading|finance|approval)\b/.test(query)) topics.add("harmony");
    if (/github|repos|open.source|maze|bayesian/.test(query)) topics.add("repositories");
    if (/skills?|toolkit|tech stack|languages|frameworks|programming|what does he use/.test(query)) topics.add("skills");
    if (/projects?|engineering (?:samples?|example)|what (?:has|did) (?:mitchel|he) (?:build|make|ship)/.test(query)) topics.add("overview");
    if (!topics.size && /\bstud(?:y|ies|ied|ying)\b/.test(query.replace(/\b(?:case[ -]+|the |this |that |his )stud(?:y|ies)\b/g, ""))) topics.add("education");
  }
  return [...topics];
}

/** Only earlier questions can inform scope. A client-provided answer cannot select a record. */
export function resolveChatTopics(messages: readonly ChatMessage[]): ChatTopic[] {
  let scope: ChatTopic[] = [];
  for (const message of messages) {
    if (message.role !== "user") continue;
    const query = normalizeQuestion(message.content);
    const topics = namedTopics(query);
    if (!topics.length) continue;
    if (scope.length && topics.length === 1) {
      const pronoun = /\b(?:it|that|those|this|its|they|there|them|their|both|other)\b/.test(query);
      if (pronoun && ["skills", "repositories", "overview"].includes(topics[0]) && !/all .*projects/.test(query)) continue;
      if (topics[0] === "hydra" && scope.some(topic => ["directflow", "nextgen", "poster"].includes(topic)) &&
          !currentStudy.test(query) && !/\bhydra\b|hydramodel\.ai|\bagu|correction|residual/.test(query) &&
          (earlierMetric.test(query) || /soil|nwm|national water model|forecast|gauge|streamflow|lead[- ]time/.test(query))) {
        continue;
      }
      if (pronoun && /\b(?:compare|contrast|versus|vs|different|differ|relate|similar|than)\b/.test(query)) {
        scope = [...new Set([...topics, ...scope])];
        continue;
      }
    }
    // A named historical measurement can stand on its own, but cannot turn
    // a question about the current study into a claim about the conference.
    if (topics.length === 1 && topics[0] === "hydra" && earlierMetric.test(query) &&
        !currentStudy.test(query) && !scope.includes("hydra")) {
      scope = ["poster"];
    } else {
      scope = topics;
    }
  }
  return scope;
}
