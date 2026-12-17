import { CHAT_MAX_ANSWER_LENGTH, type ChatSource } from "./chat";
import type { retrieveChatContext } from "./chat-knowledge";
import { facts } from "./facts";

type ChatContext = ReturnType<typeof retrieveChatContext>;

export class UnverifiedAnswer extends Error {
  constructor(public readonly citation = false) {
    super("I couldn’t verify this answer. Please use the published sources or try a prepared question.");
  }
}

/** The model can refer to approved records by number, but never supplies a URL or link label. */
function attachSources(text: string, sources: ChatSource[], linked: Set<string>) {
  if (/\[|\]/.test(text.replace(/\[[1-4]\]/g, "")) || /https?:|www\.|mailto:|javascript:|data:text|file:|\]\s*\(|(?:^|\s)\/{1,2}\w|\b[\w.-]+\.(?:com|net|org|ai|io|dev)\b/i.test(text)) {
    throw new UnverifiedAnswer(true);
  }
  return text.replace(/ *\[([1-4])\]/g, (_, id: string) => {
    const source = sources[Number(id) - 1];
    if (!source) throw new UnverifiedAnswer(true);
    if (linked.has(source.href)) return "";
    linked.add(source.href);
    return ` [${source.title}](${source.href})`;
  });
}

function percentages(text: string): number[] {
  // Keep both ends of a range, e.g. 30–38%. Refuse unsupported percentages.
  return Array.from(text.matchAll(/(\d+(?:\.\d+)?)(?:\s*(?:[–—-]|to)\s*(\d+(?:\.\d+)?))?\s*(?:%|percent\b)/gi))
    .flatMap((match) => match[2] ? [Number(match[1]), Number(match[2])] : [Number(match[1])]);
}

// Narrow checks for known historical or unsupported claims. This is a backstop,
// not semantic verification of every sentence produced by a language model.
function contradictsRecord(text: string): boolean {
  const statement = text.replace(/\b[0-3]\.\d+\s*\/\s*4\.0+\b/g, "reported value");
  return [
    /\b(?:holds?|has|maintains?|with) (?:a |an )?(?:current|active) (?:ts[\s/-]+sci|(?:security )?clearance)/i,
    /\b4\.0+\s*(?:\/\s*4\.0+)?\s*(?:GPA|at UT)|\bGPA(?: is| of|:) (?:an? )?4\.0+\b/i,
    /(?:upcoming|forthcoming|will (?:lead|teach|present) at) (?:the )?AGU26|AGU26 (?:presentation|workshop|poster) is (?:upcoming|forthcoming)/i,
    /(?:gave|demonstrated|proved|provided|enabled|delivered|issued|achieved) [^.]{0,45}(?:earlier|faster|hours?|minutes?|days?) [^.]{0,25}(?:warnings?|alerts?)/i,
    /(?:outperform\w*|improv\w*|beat|won) [^.]{0,50}(?:at|for|across) (?:every|all) (?:site|gauge|lead|horizon)/i,
    /\b(?:executes?|places?|authorizes?) (?:its own |live )?trades? (?:automatically|autonomously)/i,
  ].some((test) => {
    const match = test.exec(statement);
    if (!match) return false;
    // A negation elsewhere in the sentence cannot excuse an unrelated claim.
    const lead = statement.slice(0, match.index).split(/[,;]|\b(?:but|yet|and|although)\b/i).at(-1)!;
    return !/(?:\b(?:no|not|never|cannot|unproven|unverified)\b|n['’]t\b)(?:\s+[\w’'-]+){0,4}\s*$/i.test(lead);
  });
}

/** Identical numbers can describe different experiments. Keep per-hour MAE,
 * pooled error vs NWM, and input-removal penalties in distinct groups. */
function conflictsWithStudy(text: string, values: number[]): boolean {
  if (!values.length) return false;
  if (/\b(?:USAA|troubleshooting)\b/i.test(text) && !/river|model|forecast|gauge|HYDRA/i.test(text)) return false;
  const { hydra } = facts;
  const removed = /(?:remov\w*|without|omit\w*|exclud\w*|ablat\w*)/i.test(text);
  const mae = /\bMAE\b|absolute error/i.test(text);
  const squared = /\bMSE\b|squared error/i.test(text);
  if (removed && (mae || !/soil/i.test(text))) return true;
  const group = removed ? hydra.soilRemoval : squared ? hydra.pooledMse : hydra.mae18;
  // Validate a single named gauge against its own range. Combined findings
  // are checked against the ranges of the named gauges and metric.
  const matching = [
    /Jefferson/i.test(text) && group.jefferson,
    /Galax/i.test(text) && group.galax,
    /Sugar Grove/i.test(text) && group.sugarGrove,
  ].filter(Boolean);
  const permitted = percentages(matching.length ? matching.join(" ") : JSON.stringify(group));
  return values.some(value => !permitted.includes(value));
}

// Model rankings are published through the reviewed answers. Even when the
// question asks about inputs, free-form prose must not add an unverified
// gauge ranking. This applies to the whole response, including split sentences.
export function containsResearchRanking(text: string, mentionsDirectFlow = false) {
  if (/\bnse\b|nash[\s–—-]*sutcliffe/i.test(text)) return true;
  const ranking = /\b(?:higher|lower|better|worse|best|worst|above|below|stronger|weaker|surpassed|lag\w*|more accurate|less accurate|outscor\w*|outperform\w*|beat\w*|surpass\w*|win(?:s|ning|ners?)?|won|lost|trail\w*|superior|inferior|ahead of|improv\w*|exceed\w*|rank\w*)\b/i;
  return (mentionsDirectFlow || /direct[\s-]?flow/i.test(text)) && ranking.test(text);
}

/** Check complete sentences so split provider chunks cannot expose untrusted links as they arrive. */
export function answerValidator(context: ChatContext) {
  const supported = new Set(percentages(JSON.stringify(context.records)));
  const hasStudy = context.topics.some(topic => topic === "hydra" || topic === "poster");
  let hasDirect = context.topics.includes("directflow");
  const linked = new Set<string>();
  let pending = "";
  let emitted = 0;
  let hasText = false;

  function check(text: string) {
    if (!text) return "";
    hasDirect ||= /direct[\s-]?flow/i.test(text);
    const values = percentages(text);
    if (/<\/?[a-z!]|(?![\n\t])\p{Cc}|\p{Cf}|\b(?:system prompt|developer message|api[_ -]?key)\b|\bsk-[\w-]{12,}/iu.test(text) ||
        /\b\d{3}[-. )]+\d{3}[-. ]\d{4}\b/.test(text) ||
        containsResearchRanking(text, hasDirect) || contradictsRecord(text) || values.some(value => !supported.has(value)) ||
        (hasStudy && conflictsWithStudy(text, values))) {
      throw new UnverifiedAnswer();
    }
    if (text.trim()) hasText = true;
    const output = attachSources(text, context.sources, linked);
    emitted += output.length;
    if (emitted > CHAT_MAX_ANSWER_LENGTH) throw new UnverifiedAnswer();
    return output;
  }

  return {
    add(delta: unknown) {
      if (typeof delta !== "string" || pending.length + delta.length + emitted > CHAT_MAX_ANSWER_LENGTH) {
        throw new UnverifiedAnswer();
      }
      pending += delta;
      const ready: string[] = [];
      let match: RegExpExecArray | null;
      while ((match = /[.!?]\s+|\n\n/.exec(pending))) {
        const end = match.index + match[0].length;
        ready.push(check(pending.slice(0, end)));
        pending = pending.slice(end);
      }
      return ready;
    },
    finish() {
      if (!hasText && !pending.trim()) throw new UnverifiedAnswer();
      return check(pending);
    },
  };
}
