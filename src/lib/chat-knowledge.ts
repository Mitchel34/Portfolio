import {
  about, coursework, education, experience, focusAreas, harmonyBoundaryNote,
  openSource, projects, recognition, research, sectionCopy, selectedProjects, service, site, talks, toolkit, work,
} from "./content";
import { chatFollowUps, chatSources, getChatSource, studyAnswers, type ChatMessage, type ChatSource } from "./chat";
import { contactSources, isClearanceQuery, normalizeQuestion, resolveChatTopics, type ChatTopic } from "./chat-topics";
import { facts } from "./facts";

/** Audit view of the versioned public snapshot. Only selected records go to the model. */
export function buildChatProfile() {
  return {
    revision: facts.revision,
    reviewedAt: facts.study.reviewedAt,
    name: site.name,
    title: site.title,
    location: site.location,
    siteContentUpdated: site.updated,
    researchReviewedAt: research.reviewedAt,
    biography: about.summary,
    workingStyle: about.values,
    service,
    focusAreas,
    toolkit,
    education,
    coursework,
    experience,
    opportunities: sectionCopy.contact.lede,
    contact: {
      email: site.email,
      href: "/contact",
      resume: site.resumeUrl,
      github: site.github,
      linkedin: site.linkedin,
      scheduling: site.calendlyUrl,
      timezone: site.timezone,
    },
    projects: projects.map((project) => ({ ...project, href: `/projects/${project.slug}` })),
    clientWork: [work.greenspace],
    openSource,
    research,
    harmonyBoundaryNote,
    talks,
    recognition,
    selectedProjects,
    sources: chatSources,
  };
}

type TopicRecord = { evidence: unknown; hrefs: string[] };
const direct = research.directFlow;
const { study, hydra, poster, workshop } = facts;

function caseStudy(href: string) {
  return projects.find((project) => `/projects/${project.slug}` === href);
}

function topicRecord(topic: ChatTopic, query: string): TopicRecord {
  const code = /\b(?:code|github|repo|repository|implementation|source|demo)\b/.test(query);
  switch (topic) {
    case "hydra":
      return {
        evidence: {
          study: study.name,
          question: study.question,
          contribution: study.contribution,
          evaluation: research.floodQuestions,
          limits: study.limits,
          technicalSite: "The technical site documents the earlier AGU26 work. Its results cannot be attributed to the current study.",
        },
        hrefs: code || /technical|details?|scientist|engineer|hydramodel/.test(query)
          ? [study.url, study.overview]
          : [study.overview, study.url, "/research"],
      };
    case "directflow":
      return {
        evidence: { ...direct, measured: studyAnswers.directResults, stages: studyAnswers.directModels, jointInputs: studyAnswers.directSoil, status: "Saved checkpoints evaluated. Scientific review continues." },
        hrefs: code ? [direct.href, direct.assessmentHref]
          : /soil|ablat|development|fits|180/.test(query) ? [facts.directFlow.development, direct.assessmentHref]
          : [direct.assessmentHref, direct.peaksHref, facts.directFlow.development, "/research"],
      };
    case "nextgen":
      return { evidence: research.nextGenSoftware, hrefs: [research.nextGenSoftware.href] };
    case "poster": {
      const soil = /soil|ablat|input remov|61%/.test(query);
      const aggregate = /pooled|squared error|\bmse\b/.test(query);
      const results = /scores?|measure|error|perform|results?|improv|\bmae\b|gauge|benchmark|skill|lead|18[ -]?h/.test(query);
      return {
        evidence: {
          ...poster,
          study: "Earlier AGU26 forecast correction study. Its results do not establish warning benefits or performance for NWM v3.0.",
          presentation: talks.find((talk) => talk.kind === "Poster"),
          method: research.architecture,
          results: research.evaluation,
          byLead: studyAnswers.leads,
          ...(soil && { soilRemoval: studyAnswers.soil }),
          ...(aggregate && { pooledComparison: studyAnswers.pooled }),
          limits: research.constraints,
        },
        hrefs: soil ? [hydra.inputRemovals, hydra.methods]
          : aggregate ? [hydra.code, hydra.study]
          : code ? [hydra.code, hydra.methods]
          : results ? [hydra.scores, hydra.study, poster.pdf]
          : /program|conference|dates?/.test(query) ? [poster.url, poster.pdf]
          : [poster.pdf, poster.url, "/research#agu26-poster"],
      };
    }
    case "workshop": {
      const session = talks.find((talk) => talk.kind === "Workshop");
      return {
        evidence: { ...workshop, session, impact: "No measured learning gains are documented." },
        hrefs: /program|conference|dates?/.test(query)
          ? [workshop.url, "/research#agu26-workshop"] : ["/research#agu26-workshop", ...(session?.links ?? []).map((link) => link.href)],
      };
    }
    case "fellowship":
      return { evidence: recognition, hrefs: ["/research#recognition", recognition[0].href] };
    case "writing":
      return { evidence: talks.filter((talk) => talk.kind === "Manuscript" || talk.kind === "Thesis"), hrefs: ["/research"] };
    case "usaa":
      return { evidence: { project: caseStudy(work.usaa.href), role: experience.find((item) => item.org.includes("USAA")) }, hrefs: [work.usaa.href] };
    case "harmony": {
      const project = caseStudy(work.harmony.href);
      const demos = project?.links?.map((link) => link.href) ?? [];
      return {
        evidence: { project, role: experience.find((item) => item.org.includes("Ari Integrated")), limits: harmonyBoundaryNote },
        hrefs: code ? [...demos, work.harmony.href] : [work.harmony.href],
      };
    }
    case "greenspace":
      return { evidence: work.greenspace, hrefs: [work.greenspace.href] };
    case "chronos":
    case "y86": {
      const project = selectedProjects.find((entry) => (entry.title + entry.description).toLowerCase().includes(topic));
      return { evidence: project, hrefs: project?.href ? [project.href, "/resume"] : ["/resume"] };
    }
    case "service":
      return {
        evidence: { record: service.record, duties: service.duties, stats: service.stats, lessons: service.lessons },
        hrefs: isClearanceQuery(query) ? ["/resume", "/#service"] : ["/#service", "/about"],
      };
    case "education":
      return { evidence: { education, coursework }, hrefs: ["/coursework", "/resume"] };
    case "contact":
      return {
        evidence: { opportunities: sectionCopy.contact.lede, location: site.location, publicEmail: site.email, timezone: site.timezone, skills: focusAreas },
        hrefs: contactSources(query),
      };
    case "background":
      return { evidence: { biography: about.summary, workingStyle: about.values }, hrefs: ["/about", "/resume"] };
    case "skills":
      return { evidence: { toolkit, focusAreas }, hrefs: ["/resume", "/projects"] };
    case "overview":
    case "repositories":
      return {
        evidence: {
          ...(topic === "overview" && {
            projects: projects.map(({ title, summary }) => ({ title, summary })),
            client: work.greenspace,
            selectedProjects,
          }),
          repositories: openSource.map(({ name, what }) => ({ name, what })),
        },
        hrefs: topic === "overview" ? ["/projects", "/projects#open-source"] : ["/projects#open-source", site.github],
      };
    default: {
      const repo = openSource.find((entry) => `repo:${entry.name}` === topic);
      return { evidence: repo, hrefs: repo ? [repo.url, ...(repo.evidence ?? []).map((link) => link.href)] : [] };
    }
  }
}

/** One primary destination per subject before any secondary links. */
function collectSources(records: TopicRecord[]): ChatSource[] {
  const rounds = Math.max(...records.map((record) => record.hrefs.length));
  const hrefs = Array.from({ length: rounds }, (_, index) => records.map((record) => record.hrefs[index])).flat();
  return [...new Set(hrefs)].flatMap((href) => {
    const source = href && getChatSource(href);
    return source ? [source] : [];
  }).slice(0, 4);
}

export function retrieveChatContext(messages: readonly ChatMessage[]) {
  const query = normalizeQuestion(messages.at(-1)?.content ?? "");
  const topics = resolveChatTopics(messages).slice(0, 4);
  const records = topics.map((topic) => topicRecord(topic, query));
  if (!records.length) {
    records.push({ evidence: { introduction: site.summary, focusAreas }, hrefs: ["/projects", "/about"] });
  }
  return {
    revision: facts.revision,
    reviewedAt: facts.study.reviewedAt,
    topics,
    records: records.map(({ evidence }) => evidence),
    sources: collectSources(records),
    suggestions: chatFollowUps(topics),
  };
}
