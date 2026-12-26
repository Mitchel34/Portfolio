import { parseChatAnswer, type ChatAnswerSegment } from "./chat";

export type RevealPart = ChatAnswerSegment & { start: number; words: string[] };

/**
 * Count readable words, never markup, URLs or code units. Parse only the
 * approved segments already received from the local guide or verified stream.
 */
export function revealPlan(content: string, unfinished: boolean) {
  const words: string[] = [];
  const paragraphs = parseChatAnswer(content, { streaming: unfinished }).map(paragraph =>
    paragraph.map((part): RevealPart => {
      const tokens = part.text.match(/\s*\S+\s*/gu) ?? [part.text];
      const start = words.length;
      words.push(...tokens);
      return { ...part, start, words: tokens };
    }),
  );
  return { paragraphs, words };
}

/** A short pause at punctuation, with quicker playback as a queue grows. */
export function wordInterval(word: string, remaining: number) {
  const clean = word.trimEnd();
  const cadence = /[.!?]$/.test(clean) ? 92 : /[,;:]$/.test(clean) ? 61 : 37;
  return Math.min(cadence, 3300 / Math.max(1, remaining));
}
