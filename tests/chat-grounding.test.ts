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

test("a free-form reply cannot reverse the DirectFlow result in an unrelated answer", () => {
  const context = retrieveChatContext([{ role: "user", content: "What inputs did DirectFlow use?" }]);
  for (const claim of [
    "DirectFlow’s saved models had higher mean NSE than NWM at Jefferson and Galax.",
    "NWM did worse than DirectFlow at Galax.",
    "NWM lost to DirectFlow at Jefferson and Galax.",
    "NWM lagged DirectFlow at Galax.",
    "DirectFlow outscored NWM at Jefferson.",
    "DirectFlow was best at Galax.",
    "The models showed stronger performance than NWM at both sites.",
    "DirectFlow was more accurate than NWM at Jefferson and Galax.",
    "DirectFlow scored above NWM at Jefferson and Galax.",
    "The saved networks beat the national forecast in Jefferson.",
  ]) {
    const validated = answerValidator(context);
    const displayed: string[] = [];
    assert.throws(() => {
      for (const char of claim) displayed.push(...validated.add(char));
      displayed.push(validated.finish());
    }, UnverifiedAnswer);
    assert.deepEqual(displayed, []);
  }
});

test("a mention of DirectFlow carries forward for pronouns without blocking the word window", () => {
  const stream = answerValidator(retrieveChatContext([{ role: "user", content: "Tell me about the HYDRA projects." }]));
  const data = "DirectFlow used streamflow and weather data. ";
  assert.deepEqual(stream.add(data), [data]);
  assert.throws(() => stream.add("It beat NWM at both sites. "), UnverifiedAnswer);
  const inputs = answerValidator(retrieveChatContext([{ role: "user", content: "Describe the DirectFlow inputs." }]));
  const safe = "The model uses a 168-hour window of past flow.";
  assert.equal(inputs.add(safe).join("") + inputs.finish(), safe);
});
