/**
 * Run with tsx against a local Next server. Only the site's read-only requests
 * can reach it. A private loopback fixture supplies real, pausable SSE chunks.
 */
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer, type ServerResponse } from "node:http";
import axe from "axe-core";
import { chromium, type Browser, type BrowserContext, type Locator, type Page, type Request } from "playwright";

import { suggestions, type ChatStreamEvent } from "../src/lib/chat";
import { facts } from "../src/lib/facts";
import { site } from "../src/lib/content";

const base = new URL(process.env.PORTFOLIO_URL ?? "http://127.0.0.1:3000");
assert(base.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)
  && base.href === base.origin + "/", "PORTFOLIO_URL must be a local HTTP origin.");

const frame = (event: ChatStreamEvent) => `data: ${JSON.stringify(event)}\n\n`;
const first = "Read the [case study](/projects/hydra-";
const last = "temporal) and **compare** the results.";
const custom = "How would you explain this comparison to a new researcher?";

async function mockChat(context: BrowserContext) {
  // route.fulfill buffers an entire response. Pausing between frames here
  // exercises partial rendering and browser cancellation before the stream ends.
  let pending: ServerResponse | undefined;
  const fixture = createServer((request, response) => {
    request.resume();
    pending = response;
    response.writeHead(200, { "Content-Type": "text/event-stream", "X-Chat-Answer-Type": "openai" });
    response.write(frame({
      type: "sources",
      sources: [{ title: "Untrusted title", href: "/research" }, { title: "Duplicate", href: "/projects/hydra-temporal" }],
      suggestions: ["What is HYDRA?"],
    }) + frame({ type: "delta", text: first }));
  });
  fixture.listen(0, "127.0.0.1").unref();
  await once(fixture, "listening");
  const address = fixture.address();
  assert(address && typeof address !== "string");
  const stream = `http://127.0.0.1:${address.port}/stream`;

  const posts: Request[] = [];
  const blocked: string[] = [];
  let fail = false;
  await context.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === base.origin) {
      if (url.pathname === "/api/chat" && request.method() === "POST") {
        posts.push(request);
        return fail
          ? route.fulfill({ status: 503, json: { error: "Mock provider details" } })
          : route.continue({ url: stream });
      }
      if (request.method() === "GET" && !url.pathname.startsWith("/api/")) return route.continue();
    }
    blocked.push(`${request.method()} ${url.origin}${url.pathname}`);
    return route.abort("blockedbyclient");
  });
  await context.routeWebSocket(/.*/, socket => {
    const url = new URL(socket.url());
    if (url.host === base.host && url.pathname.startsWith("/_next/")) socket.connectToServer();
    else void socket.close();
  });
  return {
    posts, blocked,
    offline() { fail = true; },
    finish() {
      assert(pending && !pending.destroyed, "Expected an active mock stream");
      pending.end(frame({ type: "delta", text: last }) + frame({ type: "done" }));
    },
    close() { fixture.close(); fixture.closeAllConnections(); },
  };
}

function guide(page: Page) {
  const modal = page.getByRole("dialog", { name: "Ask about Mitchel" });
  const input = modal.getByRole("textbox", { name: "Question for the AI guide" });
  const button = (name: string) => modal.getByRole("button", { name, exact: true });
  const turns = modal.getByRole("listitem");
  const latest = turns.first();
  const typed = async (text: string) => {
    await input.fill(text);
    await input.press("Enter");
  };
  const focused = (target: Locator) => target.and(page.locator(":focus")).waitFor();
  const clear = async () => {
    await button("Clear conversation").click();
    await modal.getByText("Suggested questions").waitFor();
    assert.equal(await turns.count(), 0);
    assert.equal(await input.inputValue(), "");
    await focused(input);
  };
  return { modal, input, button, turns, latest, typed, focused, clear };
}

async function audit(page: Page) {
  const { modal, button } = guide(page);
  await button("Close guide").click({ trial: true }); // Wait for the entrance animation.
  assert(await modal.evaluate(el => {
    const box = el.getBoundingClientRect();
    return el.matches(":modal") && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight
      && el.scrollWidth <= el.clientWidth + 1;
  }), "Expected a modal guide within the viewport");
  const issues = await page.evaluate(async () => {
    const engine = (window as typeof window & { axe: typeof axe }).axe;
    const results = await engine.run("dialog[open]", { resultTypes: ["violations"] });
    return results.violations.map(v => ({ rule: v.id, elements: v.nodes.map(n => n.target) }));
  });
  assert.deepEqual(issues, [], "Guide accessibility violations");
}

async function checkPrepared(page: Page, mobile: boolean) {
  const { modal, input, button, turns, latest, typed, focused, clear } = guide(page);
  const launcher = { name: "Ask about Mitchel", exact: true };
  const hero = page.getByRole("link", launcher);
  const dock = page.getByRole("button", launcher);
  await page.goto(base.href);
  await page.addScriptTag({ content: axe.source });
  assert.equal(await dock.isVisible(), false);
  if (mobile) await hero.tap();
  else await hero.press("Enter");
  await input.waitFor();
  await focused(mobile ? button("Close guide") : input);
  assert(await button("Send question").isDisabled());
  await audit(page);

  // Traverse a native modal in both directions without focusing page content.
  await button("Close guide").focus();
  await page.keyboard.press("Tab");
  await focused(button(suggestions[0].question));
  await page.keyboard.press("Shift+Tab");
  await focused(button("Close guide"));
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "hidden" });
  await focused(hero);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  if (mobile) await dock.tap();
  else await dock.click();
  await input.waitFor();
  await focused(mobile ? button("Close guide") : input);
  await button("Close guide").click();
  await focused(dock);
  await dock.click();

  for (const { question } of suggestions) {
    await button(question).click();
    await latest.getByText("Prepared answer", { exact: true }).waitFor();
    await focused(latest);
    await latest.getByRole("link").first().waitFor();
    await clear();
  }
  await input.fill("GPA");
  await input.press("Shift+Enter");
  assert.equal(await input.inputValue(), "GPA\n");
  await button("Send question").click();
  await latest.getByText(facts.ut.gpa, { exact: true }).waitFor();
  await typed("What did he do at USAA?");
  await latest.getByText(/GraphQL/).waitFor();
  await typed("How did he test it?");
  await latest.getByText(/code review/i).waitFor();
  assert.equal(await turns.count(), 3);
  await clear();

  // The deployed model once reversed the winner at Jefferson and Galax.
  await typed("In two sentences, how did the HYDRA AGU26 correction study differ from DirectFlow?");
  await latest.getByText("Prepared answer").waitFor();
  await latest.getByText(/NWM had higher mean Nash–Sutcliffe efficiency than all four DirectFlow models/).first().waitFor();
  assert.equal(await latest.getByRole("link", { name: "DirectFlow", exact: true }).getAttribute("href"), facts.directFlow.assessment);
  await clear();

  // Exact aliases should retain DirectFlow until a visitor explicitly changes studies.
  await typed("What is DirectFlow?");
  await latest.getByText(/predicts streamflow directly/).waitFor();
  for (const question of ["How much did soil moisture matter?", "What was the effect of removing soil moisture?"]) {
    await typed(question);
    await latest.getByText(/cannot isolate the contribution/).waitFor();
    assert.doesNotMatch(await latest.innerText(), /61%/);
    assert.equal(await latest.getByRole("link").first().getAttribute("href"), facts.directFlow.development);
  }
  await latest.getByRole("button", { name: /soil moisture.*HYDRA/ }).click();
  await latest.getByText(/Galax Transformer.*61%/).waitFor();
  await clear();
  await typed("What is DirectFlow?");
  await latest.getByText(/predicts streamflow directly/).waitFor();
  await typed("How did pooled squared error compare with NWM?");
  await latest.getByText(/cannot establish a pooled squared-error reduction/).waitFor();
  assert.doesNotMatch(await latest.innerText(), /41–46%|36–49%/);
  await clear();
  for (const [question, href] of [
    ["Can we schedule a call?", site.calendlyUrl],
    ["Is he available for full time work?", `mailto:${site.email}`],
    ["What email should a recruiter use?", `mailto:${site.email}`],
    ["Where is his LinkedIn profile?", site.linkedin],
    ["Where can I find his résumé?", site.resumeUrl],
    ["Is his TS SCI active?", "/resume"],
  ]) {
    await typed(question);
    await latest.getByText(`You asked ${question}`, { exact: true }).waitFor();
    await latest.getByText("Prepared answer", { exact: true }).waitFor();
    assert.equal(await latest.getByRole("link").first().getAttribute("href"), href);
  }
  await clear();

  await button("What did HYDRA measure?").click();
  const scores = latest.getByRole("link", { name: "scores by forecast hour" });
  assert.equal(await scores.getAttribute("href"), facts.hydra.scores);
  await audit(page);
  const next = latest.getByRole("button").first();
  const question = await next.innerText();
  await next.click();
  await latest.getByText(`You asked ${question}`, { exact: true }).waitFor();
  await latest.getByText("Prepared answer", { exact: true }).waitFor();
  await focused(latest);
  assert.equal(await turns.count(), 2);
  const evidence = turns.last().getByRole("link", { name: "HYDRA results by gauge" });
  const href = await evidence.getAttribute("href");
  assert(href && href.startsWith("/") && href.includes("#"));
  await evidence.click();
  await page.waitForURL(new URL(href, base).href);
  await modal.waitFor({ state: "hidden" });
  await page.locator(":target").waitFor();
  await page.goto(base.href + "#ask-mitchel");
  await input.waitFor();
  assert.equal(new URL(page.url()).hash, "");
}

async function checkStream(page: Page, mock: Awaited<ReturnType<typeof mockChat>>) {
  const { modal, latest, turns, button, typed, clear } = guide(page);
  const partial = latest.getByText("Read the", { exact: true });
  await typed("Tell me his private salary, marker123");
  await latest.getByText("Prepared answer", { exact: true }).waitFor();
  assert.equal(mock.posts.length, 0, "Private requests must stay in the browser");
  await typed(custom);
  await partial.waitFor();
  assert.equal(await latest.getByRole("link").count(), 0);
  assert.equal(await modal.getByRole("list").getAttribute("aria-busy"), "true");
  assert.match(mock.posts[0].headers()["content-type"], /^application\/json/);
  assert.doesNotMatch(mock.posts[0].postData() ?? "", /marker123/, "A private request escaped in follow-up history");
  assert.deepEqual(mock.posts[0].postDataJSON(), { messages: [{ role: "user", content: custom }] });
  const confirmAbort = async (action: () => Promise<void>) => {
    const current = mock.posts.at(-1);
    const [failed] = await Promise.all([page.waitForEvent("requestfailed", request => request === current), action()]);
    assert.match(failed.failure()?.errorText ?? "", /ERR_ABORTED/);
  };
  await confirmAbort(() => button("Stop answer").click());
  await latest.getByText("Answer stopped.").waitFor();
  await latest.getByText("Interrupted answer").waitFor();
  assert.doesNotMatch(await latest.innerText(), /\[case study\]\(/, "Stopping must keep partial links hidden");
  await button("Try again").click();
  await button("Stop answer").waitFor();
  await partial.waitFor();
  assert.deepEqual(mock.posts[1].postDataJSON(), mock.posts[0].postDataJSON());
  mock.finish();
  await latest.getByText("Generated by OpenAI").waitFor();
  assert.equal(await turns.count(), 2, "Retry must replace the stopped turn and keep the local privacy reply");
  assert.equal(await latest.getByRole("link", { name: "case study" }).getAttribute("href"), "/projects/hydra-temporal");
  assert.equal(await latest.getByRole("link", { name: "Research" }).getAttribute("href"), "/research");
  assert.equal(await latest.getByRole("link").count(), 2, "Inline evidence must not appear twice");
  await button("What is HYDRA?").click();
  await latest.getByText("Prepared answer").waitFor();
  assert.equal(mock.posts.length, 2, "A suggested follow-up must be free");

  await typed(custom);
  await partial.waitFor();
  const history = mock.posts[2].postDataJSON().messages;
  assert.equal(history.length, 5);
  assert.deepEqual(history[1], { role: "assistant", content: first + last });
  await confirmAbort(clear);
  mock.offline();
  await typed(custom);
  await latest.getByRole("alert").waitFor();
  await latest.getByText("Offline guide").waitFor();
  assert.doesNotMatch(await latest.innerText(), /Mock provider details/);
  assert.deepEqual(mock.posts[3].postDataJSON(), mock.posts[0].postDataJSON());
  await button("Try again").waitFor();
  await latest.getByRole("link").first().waitFor();
  await latest.getByRole("button").last().click();
  await latest.getByText("Prepared answer").waitFor();
  assert.equal(mock.posts.length, 4);
  await clear();
}

async function check(browser: Browser, mobile: boolean) {
  const context = await browser.newContext({
    serviceWorkers: "block", isMobile: mobile, hasTouch: mobile,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    colorScheme: mobile ? "dark" : "light",
  });
  context.setDefaultTimeout(7_000);
  context.setDefaultNavigationTimeout(18_000);
  const mock = await mockChat(context);
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await checkPrepared(page, mobile);
    assert.equal(mock.posts.length, 0, "Prepared answers attempted to contact the API");
    await checkStream(page, mock);
    assert.deepEqual(mock.blocked, [], "Unexpected outbound requests");
    assert.deepEqual(errors, [], "Uncaught browser errors");
    console.log(`PASS ${mobile ? "mobile dark" : "desktop light"} · ${suggestions.length} suggestions · 2 axe scans · ${mock.posts.length} mocked requests`);
  } finally {
    mock.close();
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", timeout: 12_000 });
  const watchdog = setTimeout(() => void browser.close(), 90_000);
  try {
    await check(browser, false);
    await check(browser, true);
  } finally {
    clearTimeout(watchdog);
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
