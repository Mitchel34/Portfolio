"use client";

import { ArrowRight, ArrowUp, Braces, BriefcaseBusiness, Bug, GraduationCap, RotateCcw, Square, Waves } from "lucide-react";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import {
  CHAT_MAX_BODY_BYTES,
  CHAT_MAX_MESSAGE_LENGTH,
  getChatSource,
  getChatFallback,
  getPreparedChatAnswer,
  getUnlinkedChatSources,
  parseChatAnswer,
  suggestions,
  type ChatMessage,
  type ChatSource,
} from "@/lib/chat";
import { readChatStream } from "@/lib/chat-stream";
import { guide } from "@/lib/content";
import { cn } from "@/lib/utils";

type Message = ChatMessage & {
  id: number;
  status: "complete" | "streaming" | "error" | "stopped";
  sources?: ChatSource[];
  suggestions?: string[];
  answerType?: "prepared" | "openai";
  preparedQuestion?: string;
  /** Why the answer failed, shown with a retry beside the answer it belongs to. */
  error?: string;
};

type Exchange = { question: Message; answer: Message };

const privateQuestion = getPreparedChatAnswer("Can I see private records?")?.question;
const COUNTER_THRESHOLD = CHAT_MAX_MESSAGE_LENGTH - 100;

const inlineLinkClass = "link-text text-primary decoration-primary/50 hover:decoration-primary";

/** Only send completed question/answer pairs back to the provider. */
function historyFor(messages: Message[]): ChatMessage[] {
  const history: ChatMessage[] = [];
  for (let index = 0; index < messages.length - 1; index += 2) {
    const user = messages[index];
    const assistant = messages[index + 1];
    if (user.role === "user" && assistant.role === "assistant" && assistant.status === "complete" && assistant.content) {
      if (assistant.preparedQuestion && assistant.preparedQuestion === privateQuestion) continue;
      history.push({ role: "user", content: assistant.preparedQuestion ?? user.content },
        { role: "assistant", content: assistant.content.slice(0, 1800) });
    }
  }
  return history.slice(-8);
}

/** Remove whole pairs so multibyte input can never leave an orphaned reply. */
function requestBody(history: ChatMessage[], question: string) {
  const encoder = new TextEncoder();
  const messages = [...history, { role: "user", content: question }];
  let body = JSON.stringify({ messages });
  while (messages.length > 1 && encoder.encode(body).byteLength > CHAT_MAX_BODY_BYTES) {
    messages.splice(0, 2);
    body = JSON.stringify({ messages });
  }
  return body;
}

function toExchanges(messages: Message[]): Exchange[] {
  const exchanges: Exchange[] = [];
  for (let index = 0; index < messages.length - 1; index += 2) {
    exchanges.push({ question: messages[index], answer: messages[index + 1] });
  }
  return exchanges;
}

function AnswerText({ text, streaming, stopped }: { text: string; streaming: boolean; stopped: boolean }) {
  const paragraphs = parseChatAnswer(text, { streaming: streaming || stopped });
  return paragraphs.map((segments, index) => (
    <p
      key={index}
      className={cn("whitespace-pre-wrap break-words", streaming && index === paragraphs.length - 1 && "guide-caret")}
    >
      {segments.map((segment, position) => {
        if (segment.type === "link") {
          return (
            <a key={position} href={segment.href} className={inlineLinkClass}>
              {segment.text}
            </a>
          );
        }
        if (segment.type === "strong") {
          return (
            <strong key={position} className="font-semibold">
              {segment.text}
            </strong>
          );
        }
        return segment.text;
      })}
    </p>
  ));
}

export function PortfolioChat({ active = true }: { active?: boolean } = {}) {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(0);
  const transcript = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const latest = useRef<HTMLLIElement>(null);
  /** Set when a question came from a button that is about to leave the page. */
  const focusAnswer = useRef(false);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (!active) {
      request.current?.abort();
      return;
    }
    if (!window.matchMedia("(pointer: coarse)").matches) input.current?.focus({ preventScroll: true });
  }, [active]);

  const latestQuestionId = messages.at(-2)?.id;
  useEffect(() => {
    if (latestQuestionId === undefined) return;
    if (transcript.current) transcript.current.scrollTop = 0;
    if (focusAnswer.current) {
      latest.current?.focus({ preventScroll: true });
      focusAnswer.current = false;
    }
  }, [latestQuestionId]);

  async function ask(value: string, options: { retry?: boolean; fromButton?: boolean } = {}) {
    const text = value.trim();
    if (!text || text.length > CHAT_MAX_MESSAGE_LENGTH || request.current) return;
    const base = options.retry ? messages.slice(0, -2) : messages;
    const userId = nextId.current++;
    const answerId = nextId.current++;
    focusAnswer.current = Boolean(options.fromButton);
    setQuestion("");

    const prepared = getPreparedChatAnswer(text, historyFor(base));
    if (prepared) {
      setMessages([
        ...base,
        { id: userId, role: "user", content: text, status: "complete" },
        { id: answerId, role: "assistant", content: prepared.content, preparedQuestion: prepared.question, sources: prepared.sources, suggestions: prepared.suggestions, status: "complete", answerType: "prepared" },
      ]);
      setAnnouncement("Prepared answer ready.");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    // A cleared conversation abandons its request; nothing from it may land afterwards.
    const current = () => request.current === controller;
    setMessages([
      ...base,
      { id: userId, role: "user", content: text, status: "complete" },
      { id: answerId, role: "assistant", content: "", status: "streaming", answerType: "openai" },
    ]);
    setBusy(true);
    setAnnouncement("Working on an answer.");

    function update(patch: Partial<Message> | ((message: Message) => Partial<Message>)) {
      if (!current()) return;
      setMessages((existing) =>
        existing.map((message) =>
          message.id === answerId ? { ...message, ...(typeof patch === "function" ? patch(message) : patch) } : message,
        ),
      );
    }

    let failure = "Live answers are temporarily unavailable.";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: requestBody(historyFor(base), text),
        signal: controller.signal,
      });
      if (!response.ok) {
        if (response.status === 429) failure = "The guide has reached its limit. Please wait a minute before trying again.";
        if (response.status === 413) failure = "This conversation is too long. Clear it and ask a shorter question.";
        throw new Error("No answer");
      } else {
        failure = "The guide couldn’t finish a verified answer.";
      }
      if (!response.body) throw new Error("The answer could not be streamed. Please try again.");
      if (response.headers.get("x-chat-answer-type") === "prepared") update({ answerType: "prepared" });
      await readChatStream(response.body, (event) => {
        if (event.type === "delta") update((message) => ({ content: message.content + event.text }));
        if (event.type === "sources") {
          const sources = event.sources.flatMap((source) => {
            const trusted = getChatSource(source.href);
            return trusted ? [trusted] : [];
          });
          update({ sources, suggestions: event.suggestions });
        }
      });
      update({ status: "complete" });
      if (current()) setAnnouncement("Answer ready.");
    } catch {
      if (!current()) return;
      if (controller.signal.aborted) {
        update({ status: "stopped" });
        setAnnouncement("Answer stopped.");
      } else {
        // The alert beside the answer announces itself; the status line stays quiet.
        update({ ...getChatFallback(text, historyFor(base)), status: "error", error: failure });
        setAnnouncement("");
      }
    } finally {
      if (current()) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void ask(question);
  }

  function stop() {
    request.current?.abort();
  }

  function reset() {
    const active = request.current;
    request.current = null;
    active?.abort();
    setBusy(false);
    setMessages([]);
    setQuestion("");
    setAnnouncement("Conversation cleared.");
    input.current?.focus();
  }

  function retry() {
    void ask(messages.at(-2)?.content ?? "", { retry: true, fromButton: true });
  }

  const exchanges = toExchanges(messages).reverse();
  const asked = new Set(exchanges.map(e => e.question.content));
  const latestAnswer = exchanges[0]?.answer;
  const followUps = (latestAnswer?.suggestions ?? []).filter(q => !asked.has(q)).slice(0, 2);
  const next = followUps.length ? followUps : suggestions.map(s => s.question).filter(q => !asked.has(q)).slice(0, 2);
  const nearLimit = question.length >= COUNTER_THRESHOLD;

  return (
    <>
      <div className="guide-reading" ref={transcript}>
        {exchanges.length ? (
          <ol aria-label="Answers, newest first" aria-busy={busy}>
            {exchanges.map(({ question: asking, answer }, index) => {
              const isLatest = index === 0;
              const streaming = answer.status === "streaming";
              const related = streaming ? [] : getUnlinkedChatSources(answer.content, answer.sources);
              return (
                <li key={asking.id} tabIndex={isLatest ? -1 : undefined} ref={isLatest ? latest : undefined} className="guide-turn">
                  <p className="guide-question"><span className="sr-only">You asked </span>{asking.content}</p>
                  <div className="guide-answer">
                    <p className="guide-byline">{answer.status === "error" ? "Offline guide" :
                      answer.answerType === "prepared" ? "Prepared answer" : streaming ? "Asking OpenAI" :
                      answer.status === "stopped" ? "Interrupted answer" : answer.content ? "Generated by OpenAI" : "AI guide"}</p>
                    {answer.error && <p role="alert">{answer.error}</p>}
                    {answer.content ? <AnswerText text={answer.content} streaming={streaming} stopped={answer.status === "stopped"} /> : streaming &&
                      <p className="guide-wait">Checking the portfolio<span aria-hidden="true">…</span></p>}
                    {related.length > 0 && (
                      <div className="guide-evidence" aria-label="Related links" role="group">
                        {related.slice(0, 2).map(source => (
                          <a key={source.href} href={source.href}>{source.title}<ArrowRight size={15} aria-hidden="true" /></a>
                        ))}
                      </div>
                    )}
                    {answer.status === "stopped" && <p className="text-muted-foreground">Answer stopped.</p>}
                    {isLatest && (answer.error || answer.status === "stopped") &&
                      <button type="button" className="guide-retry" onClick={retry}>Try again <RotateCcw size={14} aria-hidden="true" /></button>}
                  </div>
                  {isLatest && !busy && next.length > 0 && (
                    <div className="guide-next">
                      <p className="guide-byline">Explore more</p>
                      {next.map(q => <button key={q} type="button" onClick={() => void ask(q, { fromButton: true })}>
                        {q}<ArrowRight size={16} aria-hidden="true" />
                      </button>)}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="guide-start">
            <p className="guide-byline">Suggested questions</p>
            {suggestions.map(({ topic, question: text }) => {
              const Icon = { Research: Waves, Engineering: Braces, Experience: Bug, Teaching: GraduationCap, Hiring: BriefcaseBusiness }[topic];
              return <button type="button" key={text} onClick={() => void ask(text, { fromButton: true })}>
                <Icon size={18} aria-hidden="true" />{text}<ArrowRight size={16} aria-hidden="true" />
              </button>;
            })}
          </div>
        )}
      </div>
      <form onSubmit={submit} className="guide-composer">
        <div className="composer-input">
          <label htmlFor={id + "-input"} className="sr-only">Question for the AI guide</label>
          <textarea id={id + "-input"} ref={input} value={question} onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void ask(question);
              }
            }}
            maxLength={CHAT_MAX_MESSAGE_LENGTH} rows={1} enterKeyHint="send"
            placeholder={guide.placeholder} aria-describedby={nearLimit ? id + "-count" : undefined}
          />
          {busy ? <button type="button" aria-label="Stop answer" onClick={stop}><Square size={15} fill="currentColor" /></button>
            : <button type="submit" disabled={!question.trim()} aria-label="Send question"><ArrowUp size={20} /></button>}
        </div>
        <div className="composer-note">
          {nearLimit ? <span id={id + "-count"}>{question.length}/{CHAT_MAX_MESSAGE_LENGTH} characters</span> :
            <span>Custom questions use OpenAI. Omit private details.</span>}
          {exchanges.length > 0 && <button type="button" aria-label="Clear conversation" onClick={reset}>
            <RotateCcw size={13} aria-hidden="true" />Clear</button>}
        </div>
      </form>
      <p className="sr-only" role="status">{announcement}</p>
    </>
  );
}
