import assert from "node:assert/strict";
import test from "node:test";

import { readChatStream } from "../src/lib/chat-stream";
import type { ChatStreamEvent } from "../src/lib/chat";

const sources = 'data: {"type":"sources","sources":[{"href":"/research","title":"Research"}]}\n\n';

function chunked(text: string, size = 1) {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (let offset = 0; offset < bytes.length; offset += size) controller.enqueue(bytes.slice(offset, offset + size));
      controller.close();
    },
  });
}

test("SSE survives byte-sized UTF-8 chunks, CRLF frames, and comments", async () => {
  const events: ChatStreamEvent[] = [];
  await readChatStream(chunked(sources + ': keepalive\r\n\r\ndata: {"type":"delta","text":"Résumé 🌊"}\r\n\r\ndata: {"type":"done"}\r\n\r\n'), (event) => events.push(event));
  assert.deepEqual(events.slice(1), [{ type: "delta", text: "Résumé 🌊" }, { type: "done" }]);
});

test("unexpected EOF cannot masquerade as a complete answer", async () => {
  await assert.rejects(readChatStream(chunked(sources + 'data: {"type":"delta","text":"Partial"}\n\n'), () => {}), /before the answer finished/);
});

test("provider error is surfaced even after partial answer text", async () => {
  await assert.rejects(readChatStream(chunked(sources + 'data: {"type":"delta","text":"Partial"}\n\ndata: {"type":"error","message":"Please retry."}\n\n', 13), () => {}), /Please retry/);
});

test("malformed stream payload is rejected", async () => {
  await assert.rejects(readChatStream(chunked('data: {"type":"delta","text":42}\n\n'), () => {}), /Invalid chat response/);
});

test("consumer failure cancels the network reader", async () => {
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) { controller.enqueue(new TextEncoder().encode(sources + 'data: {"type":"delta","text":"Hello"}\n\n')); },
    cancel() { cancelled = true; },
  });
  await assert.rejects(readChatStream(stream, () => { throw new Error("Consumer stopped"); }), /Consumer stopped/);
  assert.equal(cancelled, true);
});

test("untrusted titles are replaced and unknown destinations or suggestions never reach UI", async () => {
  const frame = (event: unknown) => `data: ${JSON.stringify(event)}\n\n`;
  const events: ChatStreamEvent[] = [];
  const source = { href: "/research", title: "Forged title" };
  await readChatStream(chunked(
    frame({ type: "sources", sources: [source], suggestions: ["What is HYDRA?"] }) +
    frame({ type: "delta", text: "A short answer." }) +
    frame({ type: "done" }),
  ), (event) => events.push(event));
  assert.deepEqual(events[0], { type: "sources", sources: [{ href: "/research", title: "Research" }], suggestions: ["What is HYDRA?"] });
  for (const malformed of [
    { type: "sources", sources: "x" },
    { type: "sources", sources: [{ href: "/research#private" }] },
    { type: "sources", sources: [source, source] },
    { type: "sources", sources: [], suggestions: ["Click here to see a private file"] },
    { type: "sources", sources: [], suggestions: [null] },
    { type: "sources", sources: [null] },
    { type: "done", usage: { inputTokens: -2, outputTokens: 0 } },
    { type: "error", message: "https://unknown.example" },
    { type: "unknown" },
    { type: "done" },
  ]) {
    await assert.rejects(readChatStream(chunked(frame(malformed)), () => assert.fail("Bad event reached UI")), /Invalid chat response/);
  }
});

test("the terminal event must be last, unique and follow meaningful content", async () => {
  const delta = 'data: {"type":"delta","text":"Hello."}\n\n';
  const done = 'data: {"type":"done"}\n\n';
  for (const bad of [done, delta + done, sources + delta + done.trim(), sources + delta + done + done, sources + delta + done + delta, sources + delta.repeat(301) + done]) {
    const events: ChatStreamEvent[] = [];
    await assert.rejects(readChatStream(chunked(bad, 512), (event) => events.push(event)), /Invalid chat response/);
    assert.ok(!events.some((event) => event.type === "done"));
  }
});
