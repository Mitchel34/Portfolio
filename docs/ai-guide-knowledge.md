# Ask about Mitchel

The guide uses the public records in [facts.ts](../src/lib/facts.ts) and [content.ts](../src/lib/content.ts). Its public snapshot uses `facts.revision` and `facts.study.reviewedAt`. Changes take effect on deployment. Conversations cannot update the record.

## Answer paths

**Prepared questions** run in the browser. The same answers are available through `POST /api/chat` without invoking OpenAI or the paid-request limiter. The [answer registry](../src/lib/chat.ts) contains the suggested questions, exact aliases, follow-up options and corrections for recurring misconceptions. The browser retains the conversation in memory until the visitor clears it or reloads the page.

**Custom questions** use the [topic selector](../src/lib/chat-topics.ts). It resolves named projects before general terms, carries a subject into short follow-ups and changes scope when the visitor names another subject. [Retrieval](../src/lib/chat-knowledge.ts) selects up to four public records. An overview uses summaries. The full profile is available for tests and editorial audits only.

The browser sends recent completed turns to the site, replacing prepared prompts with their canonical questions and omitting private-record refusals. It drops whole pairs to respect the byte limit. The server sends the latest question and relevant records to the provider. For a short follow-up after a prepared answer, the server can reconstruct the previous exchange from the public registry. Other client-supplied assistant messages never enter the provider prompt. There is no private workspace, file, email or web lookup, and the guide cannot book a call or take actions. Requests use `store: false` and no automatic retries. Provider retention policies still apply.

**Unavailable answers** leave prepared questions and relevant sources available. Interrupted and stopped answers are excluded from subsequent history. Retry is an explicit visitor action.

## Evidence and interpretation

“What is HYDRA?” introduces **HYDRA–NWM v3.0**. The [study overview](https://mitchelcarson.com/projects/hydra-temporal) asks one question.

> Can HYDRA improve predictions of the most hazardous floods early enough to support meaningful protective action, without creating an unacceptable false-alarm burden?

General questions about HYDRA, methods, evidence and warning time use the ongoing study. Mitchel compares National Water Model forecasts with river observations and examines the time available to act, missed floods and false alarms. Earlier public warnings and fewer false alarms remain unproven. The [technical site](https://www.hydramodel.ai/) currently describes the earlier AGU26 experiment. Its gauge scores belong to that experiment alone.

The guide keeps the earlier poster and its measurements in a separate record. A visitor can ask about the AGU26 study, a specific historical comparison, DirectFlow or NextGen. Follow-ups retain that context until the visitor switches subjects. Only user questions can choose the subject.

| Topic | Public record | Scope |
| --- | --- | --- |
| HYDRA–NWM v3.0 | [What HYDRA is testing](https://mitchelcarson.com/projects/hydra-temporal#results) | Ongoing flood prediction research. No measured warning-time gain or false-alarm reduction is established. |
| AGU26 HYDRA | [Poster PDF](https://mitchelcarson.com/hydra-agu26.pdf), [study code](https://github.com/Mitchel34/agu-hydra-streamflow-correction), [methods](https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/main/METHODS.md) | Retrospective local correction of National Water Model forecasts at three gauges. The study compared forecasts with observations. It did not measure earlier warnings or lives saved. |
| AGU26 forecast error | [Scores by gauge and forecast hour](https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/main/results/scores_by_lead.csv) | The table compares mean absolute error at individual leads. The pooled squared-error comparison spans hours 1–18. Results vary by gauge, model and lead. |
| AGU26 input removal | [Matched retraining results](https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/main/results/input_removals.csv) | Each comparison uses the same model with all inputs as its baseline. Removing initial soil moisture raised pooled mean squared error by about 61% for the Galax Transformer. |
| DirectFlow | [Development review](https://github.com/Mitchel34/hydra-directflow/blob/main/docs/primary-development-review.md), [saved-model assessment](https://github.com/Mitchel34/hydra-directflow/blob/main/reports/assessment-firstpass-v1/README.md), [peak diagnostics](https://github.com/Mitchel34/hydra-directflow/blob/main/reports/assessment-event-diagnostics-v1/README.md) | The models forecast flow directly at hours 1–18. Matches with the national forecast cover hours 1–16. The later assessment and peak diagnostics supersede earlier descriptions of work still pending. |
| NextGen | [Reforecast software](https://github.com/Mitchel34/nextgen-reforecast-software) | Engineering tests cover planning, data provenance and a limited diagnostic run. Forecast skill and campaign speedup remain separate questions. |
| AGU26 workshop | [Session record](https://studio.m-anage.com/agu/agu26/meetingapp.cgi/Session/280856), [notebooks](https://github.com/Mitchel34/agu26-colab) | Credit both facilitators. The exercise illustrates checking the origin and availability of data before accepting an AI edit. No measured learning gain is claimed. |
| Harmony | [Public engineering demo](https://github.com/Mitchel34/coinbase-pulse-trader-showcase) | Synthetic inputs demonstrate approval controls, deterministic replay and log integrity. The demo supplies no financial performance or live-execution evidence. |
| Education | [Résumé](https://mitchelcarson.com/resume), [coursework](https://mitchelcarson.com/coursework) | Distinguish the calculated UT GPA, completed courses, planned courses and expected graduation. Exclude individual grades and personal records. |

## Reading an answer

The glass dialog keeps the input and close controls in place. The [response view](../src/components/GuideResponse.tsx) paces words from both prepared answers and verified chunks using the same frame clock. Bold text and links are parsed first, so the animation never types out Markdown or a partial URL. Each visible word fades into focus. The cadence accelerates for longer replies.

“Show now” displays the available text immediately and continues to show new chunks without animation. Reduced motion uses the same immediate path. Stop cancels an in-flight request. Clear discards the conversation. Closing and reopening the guide preserves the local conversation without replaying completed turns.

## Stream and privacy contract

The endpoint accepts alternating user and assistant messages beginning and ending with a user question. It limits conversations to 12 messages and 16 KiB, questions to 600 characters and answer text to 1,800 characters. The upstream request has a 25-second deadline and a 420-token output limit.

Responses use server-sent events. The first event supplies related destinations and curated follow-up questions. Text events contain validated segments. A completed answer ends with a single `done` event, including token counts if reported. The response headers identify the answer path and knowledge revision. Errors, premature EOF and invalid frames leave the answer incomplete.

The provider may refer to a selected source by number. The server supplies the exact URL and label from the registry. The browser checks the destination again and removes duplicate links. A published domain alone cannot authorize a new path. The validator checks complete sentences for malformed references, unsupported percentages and specific known misstatements before release. These checks cannot establish the truth of every generated sentence. Human review of live samples still matters.

The production API emits `portfolio.chat` records containing only the outcome, elapsed milliseconds, count of rejected citations and knowledge revision. Compute API fallback rate by dividing fallback outcomes by completed or failed requests, excluding cancellations. Track latency by outcome and sum rejected citations. Browser-only prepared answers do not create server telemetry. No message text or visitor identifier is sent to the application logger. The short-lived rate limiter uses an in-memory visitor key.

## Review and verification

When a public fact changes, update the owning record and date, confirm its exact evidence link, and revise the associated prepared answer and fixture. Run `npm test`, `npm run lint`, `npx tsc --noEmit` and `npm run build`. The [evaluation suite](../tests/chat-evaluation.test.ts) exercises the browser and API contracts offline, including false premises, attribution, contextual tests, untrusted links and private requests. Verify actual browser behavior separately.

The optional live harness defaults to offline checks. `npm run test:live-chat -- --case compare` checks the direction, metric and horizon of the prepared AGU26 versus DirectFlow answer without a provider. DirectFlow performance rankings and Nash–Sutcliffe comparisons use reviewed answers. Free-form answers that attempt these rankings are withheld. The `followup` and `engineering` cases report input allowances and output limits. The default target is localhost port 3005. Set `CHAT_TEST_URL=https://mitchelcarson.com` to target production.

Only an explicitly authorized verification should add `--send`. Supply `--input-rate` and `--output-rate` in USD per million tokens for the verified deployment model, plus `--max-usd` for one request. The estimate assumes the target runs the same code revision. The harness sends one POST, never follows redirects and never retries. Track aggregate spend across runs separately. If usage is unavailable, retain the full reservation before considering any further test. Read the printed public sample for attribution, factual scope, natural phrasing and useful links.
