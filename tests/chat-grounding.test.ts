import assert from "node:assert/strict";
import test from "node:test";
import { answerValidator, UnverifiedAnswer } from "../src/lib/chat-answer";
import { retrieveChatContext } from "../src/lib/chat-knowledge";

function check(text: string) {
  const context = retrieveChatContext([{ role: "user", content: "Explain HYDRA, soil moisture and pooled MSE." }]);
  const validated = answerValidator(context);
  return [...validated.add(text), validated.finish()].join("");
}

test("a negative clause cannot conceal a false positive claim", () => {
  for (const text of [
    "He has an active TS/SCI clearance, but no current deployment record.",
    "There is no mention of time, but Mitchel has an active security clearance.",
    "HYDRA gave 18 hours of flood warning, though no service was deployed.",
  ]) assert.throws(() => check(text), UnverifiedAnswer);
  const limited = "HYDRA has not demonstrated earlier flash-flood warnings.";
  assert.equal(check(limited), limited);
});

test("HYDRA percentages stay scoped to the gauge, metric and intervention", () => {
  for (const text of [
    "Galax saw a 61% improvement in MAE compared with the National Water Model at 18 hours.",
    "Jefferson had a 22–29% reduction in MAE at 18 hours.",
    "Galax posted 22–61% lower MSE than NWM.",
    "Without soil moisture MAE at Jefferson rose 16–30%.",
  ]) assert.throws(() => check(text), UnverifiedAnswer);
  const claim = "Removing soil moisture raised pooled MSE by 22–61% at Galax.";
  assert.equal(check(claim), claim);
  const correct = "At 18 hours MAE was 30–38% lower at Jefferson and 22–29% lower at Galax.";
  assert.equal(check(correct), correct);
});
