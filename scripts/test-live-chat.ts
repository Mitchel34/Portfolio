/**
 * Default to a local, offline estimate. An explicit --send verifies ONE generated answer.
 * Credentials stay on the chosen server. There is no provider key lookup in this script.
 */
import assert from "node:assert/strict";
import { parseArgs } from "node:util";
import {
  getInlineChatHrefs, getPreparedChatAnswer, isTrustedChatHref,
  type ChatMessage, type ChatSource, type ChatUsage,
} from "../src/lib/chat";
import { retrieveChatContext } from "../src/lib/chat-knowledge";
import { containsResearchRanking } from "../src/lib/chat-answer";
import { buildChatInstructions, MAX_CHAT_OUTPUT_TOKENS, providerMessages } from "../src/lib/chat-server";
import { readChatStream } from "../src/lib/chat-stream";
import { facts } from "../src/lib/facts";

const { values } = parseArgs({
  options: {
    case: { type: "string", default: "compare" },
    send: { type: "boolean", default: false },
    "input-rate": { type: "string" },
    "output-rate": { type: "string" },
    "max-usd": { type: "string" },
  },
});

const base = new URL(process.env.CHAT_TEST_URL ?? "http://127.0.0.1:3005");
const production = base.href === "https://mitchelcarson.com/";
const local = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)
  && ["http:", "https:"].includes(base.protocol)
  && !base.username && !base.password && base.pathname === "/" && !base.search && !base.hash;
if (!local && !production) throw new Error("Use localhost or exactly https://mitchelcarson.com.");

const question = (content: string): ChatMessage => ({ role: "user", content });
const previous = getPreparedChatAnswer("What did the AGU26 HYDRA study measure?")!;
const cases: Record<string, { messages: ChatMessage[]; checks: RegExp[] }> = {
  compare: {
    messages: [question("In two sentences, how did the HYDRA AGU26 correction study differ from DirectFlow?")],
    checks: [/correction|corrected|corrects|residual|error|adjust/i, /directflow/i, /directly|independent|direct (?:streamflow|forecast|prediction|discharge)/i],
  },
  followup: {
    messages: [
      question(previous.question),
      { role: "assistant", content: previous.content },
      question("Why should a reviewer be cautious about generalizing that work to other basins?"),
    ],
    checks: [/gauge|site|basin/i, /storm|region|period|year|three|reused|shared/i],
  },
  engineering: {
    messages: [question("In two sentences, compare one engineering decision at USAA with one in Harmony. How does each help a person review a decision?")],
    checks: [/USAA/i, /Harmony/i, /approv|veto|chained|tamper|audit|trace|replay|log\b/i, /compar|mismatch|side.by.side|sync|records/i],
  },
};

function positive(value: string | undefined, label: string) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) throw new Error(`Supply a positive ${label} before sending a paid request.`);
  return parsed;
}

async function main() {
  if (!Object.hasOwn(cases, values.case)) throw new Error("Choose --case compare, followup or engineering.");
  const { messages, checks } = cases[values.case];
  const prepared = getPreparedChatAnswer(messages.at(-1)!.content, messages.slice(0, -1));
  if (values.case === "compare") {
    assert(prepared, "The research comparison must use the reviewed answer.");
    assert.match(prepared.content, /correc[\s\S]*18 hours[\s\S]*mean absolute error/i);
    assert.match(prepared.content, /matched hours 1–16.*NWM had higher mean Nash–Sutcliffe efficiency than all four DirectFlow models at Jefferson and Galax/);
    assert(prepared.sources.some(s => s.href === facts.directFlow.assessment));
    console.log(JSON.stringify({ case: values.case, mode: "prepared", sentRequests: 0, revision: facts.revision, text: prepared.content }));
    return;
  }
  assert.equal(prepared, undefined, "Choose a generated question.");
  const context = retrieveChatContext(messages);
  const input = providerMessages(messages, context);
  // Reserve one token per UTF-8 byte plus a conservative message-envelope allowance.
  // The estimate assumes this code revision and the caller's verified deployment model.
  const inputBudget = Buffer.byteLength(JSON.stringify({ input, instructions: buildChatInstructions(context) })) + 1_024;
  const summary = {
    target: base.origin, case: values.case, revision: facts.revision,
    inputTokenAllowance: inputBudget, outputTokenLimit: MAX_CHAT_OUTPUT_TOKENS,
  };
  if (!values.send) {
    console.log(JSON.stringify({ ...summary, sentRequests: 0, mode: "offline" }));
    return;
  }
  const inputRate = positive(values["input-rate"], "--input-rate in USD per million tokens");
  const outputRate = positive(values["output-rate"], "--output-rate in USD per million tokens");
  const budget = positive(values["max-usd"], "--max-usd for this single request");
  const cost = (i: number, o: number) => (i * inputRate + o * outputRate) / 1_000_000;
  const reserve = cost(inputBudget, MAX_CHAT_OUTPUT_TOKENS);
  if (reserve > budget) throw new Error(`Reserve of $${reserve} exceeds this request’s budget. No request sent.`);
  console.log(JSON.stringify({ ...summary, reservedUSD: reserve }));
  const start = performance.now();
  const response = await fetch(new URL("/api/chat", base), {
    method: "POST",
    headers: { Origin: base.origin, "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    redirect: "error",
    signal: AbortSignal.timeout(35_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}. No retry. Keep the reservation until usage is verified.`);
  assert.equal(response.headers.get("x-chat-answer-type"), "openai");
  assert.equal(response.headers.get("x-chat-revision"), facts.revision);
  assert.match(response.headers.get("content-type") ?? "", /text\/event-stream/i);
  assert.ok(response.body);
  let text = "";
  let deltas = 0;
  let firstTextMs = 0;
  let sources: ChatSource[] = [];
  let usage: ChatUsage | undefined;
  await readChatStream(response.body, (event) => {
    if (event.type === "delta") {
      if (!deltas) firstTextMs = Math.round(performance.now() - start);
      deltas++;
      text += event.text;
    }
    if (event.type === "sources") sources = event.sources;
    if (event.type === "done") usage = event.usage;
  });
  console.log(JSON.stringify({
    ...summary, sentRequests: 1, text, sources, deltas, firstTextMs,
    totalMs: Math.round(performance.now() - start), usage,
    costUSDAtSuppliedRates: usage ? cost(usage.inputTokens, usage.outputTokens) : undefined,
  }));
  assert.ok(text.trim() && deltas > 0);
  assert(!containsResearchRanking(text), "Model rankings require reviewed evidence.");
  assert.ok(sources.length && sources.every((source) => isTrustedChatHref(source.href)));
  assert.ok(getInlineChatHrefs(text).every((href) => sources.some((source) => source.href === href)));
  for (const check of checks) assert.match(text, check);
  assert.ok(usage, "No usage report. Retain the reservation.");
  assert.ok(usage.inputTokens <= inputBudget && usage.outputTokens <= MAX_CHAT_OUTPUT_TOKENS, "Investigate observed usage before any further requests.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Live verification failed.");
  process.exitCode = 1;
});
