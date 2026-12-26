import assert from "node:assert/strict";
import test from "node:test";
import { getPreparedChatAnswer } from "../src/lib/chat";
import { facts } from "../src/lib/facts";
import { revealPlan, wordInterval } from "../src/lib/guide-reveal";

test("the guide reveals readable words and never types out link syntax", () => {
  const text = "River forecasts and **time to act**. [Technical study](" + facts.study.url + ") 🌊";
  const plan = revealPlan(text, false);
  assert.equal(plan.words.join(""), "River forecasts and time to act. Technical study 🌊");
  const link = plan.paragraphs[0].find(s => s.type === "link");
  assert.equal(link?.href, facts.study.url);
  assert.deepEqual(link?.words, ["Technical ", "study"]);
  assert.equal(plan.words[link!.start], "Technical ");
  assert(!plan.words.join("").includes("https://"));
});

test("partial server markup cannot leak a link destination or erase previous text", () => {
  const text = "A **safe answer** with the [study overview](/projects/hydra-temporal) for context.";
  let previous = "";
  for (let i = 0; i <= text.length; i++) {
    const next = revealPlan(text.slice(0,i), true).words.join("");
    assert(next.startsWith(previous));
    assert.doesNotMatch(next, /\/projects\/|\[|\]\(|\*/);
    previous = next;
  }
  assert.equal(previous, "A safe answer with the study overview for context.");
});

test("new HYDRA copy is paced by word count and punctuation, including batch delivery", () => {
  const answer = getPreparedChatAnswer("What is HYDRA?")!;
  const { words } = revealPlan(answer.content, false);
  assert(words.join("").includes(facts.study.question));
  const duration = words.reduce((total, word, i) => total + wordInterval(word, words.length - i), 0);
  assert(duration > 700 && duration < 3500);
  assert(wordInterval("word. ", 8) > wordInterval("word ", 8));
  assert(wordInterval("word", 250) < wordInterval("word", 10));
});
