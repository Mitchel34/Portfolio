"use client";

import { ArrowRight, ChevronsRight, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getUnlinkedChatSources, type ChatMessage, type ChatSource } from "@/lib/chat";
import { revealPlan, wordInterval, type RevealPart } from "@/lib/guide-reveal";

export type GuideMessage = ChatMessage & {
  id: number;
  status: "complete" | "streaming" | "error" | "stopped";
  sources?: ChatSource[];
  suggestions?: string[];
  answerType?: "prepared" | "openai";
  preparedQuestion?: string;
  error?: string;
};

const instant = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden;

/**
 * Keep playback local to one answer. A burst or a complete prepared answer
 * uses the same clock. The clock rests while waiting for more validated text.
 */
function useReveal(words: string[], active: boolean, status: GuideMessage["status"]) {
  const [limit, setLimit] = useState(() => instant() ? Infinity : 1);
  const shown = useRef(limit);
  const due = useRef(0);
  const skip = () => {
    shown.current = Infinity;
    setLimit(Infinity);
  };
  const stopped = status === "stopped";
  const animate = active && !stopped && status !== "error" && limit !== Infinity;

  // Retire word wrappers after their fade. Closed or older answers never replay.
  useEffect(() => {
    if (limit === Infinity || status !== "complete") return;
    if (active && limit < words.length) return;
    const retire = window.setTimeout(skip, active ? 230 : 0);
    return () => window.clearTimeout(retire);
  }, [limit, status, words.length, active]);

  useEffect(() => {
    if (!animate) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function applyPreference() {
      if (instant()) skip();
    }
    preference.addEventListener("change", applyPreference);
    document.addEventListener("visibilitychange", applyPreference);
    return () => {
      preference.removeEventListener("change", applyPreference);
      document.removeEventListener("visibilitychange", applyPreference);
    };
  }, [animate]);

  useEffect(() => {
    if (!animate || shown.current >= words.length) return;
    // Incoming chunks may be faster than the frame rate. Retain the existing
    // deadline across appends, otherwise frequent chunks starve the clock.
    due.current ||= performance.now() + wordInterval(words[shown.current - 1], words.length - shown.current);
    let frame: number;
    const tick = (now: number) => {
      // Do not dump a queued paragraph into one frame after a long main-thread task.
      let count = shown.current;
      while (count < words.length && count - shown.current < 4 && now >= due.current) {
        due.current += wordInterval(words[count], words.length - count);
        count++;
      }
      if (count - shown.current === 4 && due.current <= now) {
        due.current = now + wordInterval(words[count - 1], words.length - count);
      }
      if (count !== shown.current) {
        shown.current = count;
        setLimit(count);
      }
      if (count < words.length) frame = requestAnimationFrame(tick);
      else due.current = 0;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, words]);

  const visible = animate || stopped ? limit : Infinity;
  return { visible, pending: animate && visible < words.length, skip };
}

function Part({ part, visible, fading }: { part: RevealPart; visible: number; fading: boolean }) {
  const length = Math.min(part.words.length, visible - part.start);
  if (length <= 0) return null;
  const text = fading
    ? part.words.slice(0, length).map((word, index) => <span key={index} className="guide-word">{word}</span>)
    : part.words.slice(0, length).join("");
  if (part.type === "link") {
    return <a href={part.href} aria-label={part.text} className="link-text text-primary">{text}</a>;
  }
  return part.type === "strong" ? <strong className="font-semibold">{text}</strong> : <>{text}</>;
}

type Props = {
  answer: GuideMessage;
  current: boolean;
  active: boolean;
  next: string[];
  onAsk: (question: string) => void;
  onRetry: () => void;
  announce: (status: string) => void;
};

export function GuideResponse({ answer, current, active, next, onAsk, onRetry, announce }: Props) {
  const streaming = answer.status === "streaming";
  const stopped = answer.status === "stopped";
  const { paragraphs, words } = useMemo(() =>
    revealPlan(answer.content, streaming || stopped), [answer.content, streaming, stopped]);
  const { visible, pending, skip } = useReveal(words, current && active, answer.status);
  const ready = !streaming && !pending;
  const related = ready && !stopped ? getUnlinkedChatSources(answer.content, answer.sources) : [];
  const label = answer.error ? "Offline guide" : stopped ? "Interrupted answer" :
    answer.answerType === "prepared" ? "Prepared answer" : streaming ? "Answering with OpenAI" : "Generated by OpenAI";
  const body = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLButtonElement | null>(null);
  const announced = useRef(false);
  const keepFocus = useCallback((button: HTMLButtonElement | null) => {
    if (!button && control.current === document.activeElement && body.current?.closest("dialog[open]")) {
      body.current.focus({ preventScroll: true });
    }
    control.current = button;
  }, []);

  // Only announce the complete turn via the persistent status outside the list.
  useEffect(() => {
    if (!active || !current || !ready || answer.status !== "complete" || announced.current) return;
    const frame = requestAnimationFrame(() => {
      announce("Answer ready.");
      announced.current = true;
    });
    return () => cancelAnimationFrame(frame);
  }, [active, current, answer.status, ready, announce]);

  return (
    <>
      <div className="guide-answer" aria-busy={!ready}>
        <div className="guide-answer-head">
          <p className="guide-byline">{label}</p>
          {pending && <button type="button" className="guide-skip" ref={keepFocus} onClick={skip}>Show now <ChevronsRight size={16} aria-hidden="true" /></button>}
        </div>
        {answer.error && <p role="alert">{answer.error}</p>}
        <div className="guide-answer-body" tabIndex={-1} ref={body}>
          {paragraphs.map((paragraph, index) => paragraph[0]?.start < visible && (
            <p key={index}>
              {paragraph.map((part, pos) => (
                <Part key={pos} part={part} visible={visible} fading={Number.isFinite(visible) && !stopped} />
              ))}
            </p>
          ))}
          {streaming && words.length === 0 && (
            <div className="guide-wait" aria-label="Waiting for a response" role="status">
              <i /><i /><i />
            </div>
          )}
        </div>
        {related.length > 0 && (
          <div className="guide-evidence" aria-label="Related links" role="group">
            {related.slice(0, 2).map(source => (
              <a key={source.href} href={source.href}>{source.title}<ArrowRight size={15} aria-hidden="true" /></a>
            ))}
          </div>
        )}
        {stopped && <p className="text-muted-foreground">Answer stopped.</p>}
        {current && (answer.error || stopped) &&
          <button type="button" className="guide-retry" onClick={onRetry}>Try again <RotateCcw size={14} aria-hidden="true" /></button>}
      </div>
      {current && ready && next.length > 0 && (
        <div className="guide-next">
          <p className="guide-byline">Explore more</p>
          {next.map(q => <button key={q} type="button" onClick={() => onAsk(q)}>
            {q}<ArrowRight size={16} aria-hidden="true" />
          </button>)}
        </div>
      )}
    </>
  );
}
