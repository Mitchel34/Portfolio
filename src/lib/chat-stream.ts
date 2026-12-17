import {
  CHAT_MAX_ANSWER_LENGTH,
  getChatSource,
  isPreparedSuggestion,
  type ChatSource,
  type ChatStreamEvent,
} from "./chat";

const INVALID = "Invalid chat response. Please try again.";

function parseSource(value: unknown): ChatSource {
  if (!value || typeof value !== "object" || !("href" in value) || typeof value.href !== "string") {
    throw new Error(INVALID);
  }
  const source = getChatSource(value.href);
  if (!source) throw new Error(INVALID);
  // Use the allowlisted title as well as the href. Never render provider-supplied labels.
  return source;
}

function parseEvent(data: string): ChatStreamEvent {
  let value: unknown;
  try { value = JSON.parse(data); } catch { throw new Error(INVALID); }
  if (!value || typeof value !== "object" || !("type" in value)) throw new Error(INVALID);
  const event = value as Record<string, unknown>;
  switch (event.type) {
    case "delta":
      if (typeof event.text !== "string" || !event.text || event.text.includes("\0")) throw new Error(INVALID);
      return { type: "delta", text: event.text };
    case "sources": {
      if (!Array.isArray(event.sources) || !event.sources.length || event.sources.length > 4) throw new Error(INVALID);
      const sources = event.sources.map(parseSource);
      if (new Set(sources.map((source) => source.href)).size !== sources.length) throw new Error(INVALID);
      if (event.suggestions === undefined) return { type: "sources", sources };
      if (!Array.isArray(event.suggestions) || event.suggestions.length > 3 ||
          !event.suggestions.every(isPreparedSuggestion) || new Set(event.suggestions).size !== event.suggestions.length) {
        throw new Error(INVALID);
      }
      return { type: "sources", sources, suggestions: event.suggestions };
    }
    case "error":
      if (typeof event.message !== "string" || !event.message.trim() || event.message.length > 240 ||
          /https?:|<|\n|\[/.test(event.message)) throw new Error(INVALID);
      throw new Error(event.message);
    case "done": {
      if (event.usage === undefined) return { type: "done" };
      const usage = event.usage as Record<string, unknown> | null;
      if (!usage || typeof usage.inputTokens !== "number" || typeof usage.outputTokens !== "number" ||
          !Number.isSafeInteger(usage.inputTokens) || !Number.isSafeInteger(usage.outputTokens) ||
          usage.inputTokens < 0 || usage.outputTokens < 0) throw new Error(INVALID);
      return { type: "done", usage: { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens } };
    }
    default:
      throw new Error(INVALID);
  }
}

/** Parse SSE across network and UTF-8 boundaries. Only validated events reach UI state. */
export async function readChatStream(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: ChatStreamEvent) => void,
) {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buffer = "";
  let received = 0;
  let answer = "";
  let sourcesSeen = false;
  let terminal: ChatStreamEvent | undefined;

  function consume(frame: string) {
    const data = frame.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n");
    if (!data) return;
    if (terminal) throw new Error(INVALID);
    const event = parseEvent(data);
    if (event.type === "sources") {
      if (sourcesSeen || answer) throw new Error(INVALID);
      sourcesSeen = true;
    }
    if (event.type === "delta") {
      if (!sourcesSeen) throw new Error(INVALID);
      answer += event.text;
      if (answer.length > CHAT_MAX_ANSWER_LENGTH) throw new Error(INVALID);
    }
    if (event.type === "done") {
      if (!answer.trim()) throw new Error(INVALID);
      terminal = event;
    } else onEvent(event);
  }

  try {
    while (true) {
      const chunk = await reader.read();
      received += chunk.value?.byteLength ?? 0;
      if (received > 64_000) throw new Error("The chat response was too large.");
      buffer += decoder.decode(chunk.value, { stream: !chunk.done });
      let boundary: RegExpExecArray | null;
      while ((boundary = /\r?\n\r?\n/.exec(buffer))) {
        consume(buffer.slice(0, boundary.index));
        buffer = buffer.slice(boundary.index + boundary[0].length);
      }
      if (chunk.done) break;
    }
    if (buffer.trim()) throw new Error(INVALID);
    if (!terminal) throw new Error("The connection ended before the answer finished. Please try again.");
    onEvent(terminal);
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
