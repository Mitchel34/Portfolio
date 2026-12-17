/** Run with tsx against a local production build. Never submit forms or follow external links. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium, type Browser, type BrowserContext, type Locator, type Page } from "playwright";

import { research, sectionCopy, site, work } from "../src/lib/content";
import { facts } from "../src/lib/facts";
import { forecast, gauges, methods } from "../src/lib/forecast";
import { resume as publicResume } from "./resume-data";

const base = new URL(process.env.PORTFOLIO_URL ?? "http://localhost:3000");
assert(base.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)
  && base.href === base.origin + "/", "PORTFOLIO_URL must be a local HTTP origin.");

const resume = "/mitchelcarson_resume.pdf";
const poster = "/hydra-agu26.pdf";
const study = "/projects/hydra-temporal";
const localUrl = (path: string) => new URL(path, base).href;

async function localOnly(context: BrowserContext) {
  const errors: string[] = [];
  const pdfs = new Map<string, Buffer>();
  for (const path of [resume, poster]) {
    const contents = await readFile(new URL("../public" + path, import.meta.url));
    assert(contents.subarray(0, 5).equals(Buffer.from("%PDF-")) && !contents.includes("tel:"), path);
    pdfs.set(path, contents);
  }
  const legacy = await context.request.get("/resume.pdf", { maxRedirects: 0 });
  assert.equal(legacy.status(), 308);
  assert.equal(legacy.headers().location, resume);

  const embedded = new Set<string>();
  await context.routeWebSocket(/.*/, socket => socket.close());
  await context.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    // Chrome serves the built-in PDF reader from its own internal resources.
    if (url.protocol === "chrome-extension:" || url.protocol === "chrome:") return route.continue();
    if (request.method() !== "GET" || url.origin !== base.origin || /^\/api(\/|$)/.test(url.pathname)) {
      errors.push("Blocked a non-local, API or non-GET request");
      return route.abort("blockedbyclient");
    }
    // Check bytes before Chrome replaces PDF responses with viewer HTML.
    const response = await route.fetch({ maxRedirects: 0 });
    if (!response.ok()) {
      errors.push(`${response.status()} on ${url.pathname}`);
      return route.abort("failed");
    }
    const expected = pdfs.get(url.pathname);
    if (expected) {
      if (response.headers()["content-type"] !== "application/pdf" || !expected.equals(await response.body())) {
        errors.push("Incorrect type or bytes for " + url.pathname);
      }
      if (url.pathname === resume && !response.headers()["content-disposition"]?.startsWith("inline")) {
        errors.push("Résumé is missing inline PDF disposition");
      }
      if (request.isNavigationRequest() && (url.pathname === poster || request.frame().parentFrame())) {
        embedded.add(url.pathname);
      }
    }
    await route.fulfill({ response });
  });
  return { errors, embedded, pdfs };
}

async function downloadResume(page: Page, name: string, expected: Buffer) {
  const link = page.getByRole("main").getByRole("link", { name, exact: true });
  assert.equal(await link.getAttribute("href"), resume);
  const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
  assert.equal(download.suggestedFilename(), resume.slice(1));
  assert(expected.equals(await readFile(await download.path())), "Unexpected résumé download");
}

async function checkChart(page: Page, compact = false) {
  const chart = page.getByRole("figure", { name: "HYDRA streamflow forecast error" });
  const river = chart.getByRole("combobox", { name: "River gauge" });
  const model = chart.getByRole("combobox", { name: "Correction model" });
  const lead = chart.getByRole("slider", { name: "Forecast lead in hours" });
  assert.equal(await lead.inputValue(), "18");
  for (const gauge of gauges) {
    await river.selectOption(gauge);
    for (const method of compact ? ["LSTM"] as const : methods) {
      if (!compact) await model.selectOption(method);
      for (const [key, hour] of [["Home", 1], ["ArrowRight", 2], ["End", 18]] as const) {
        await lead.press(key);
        const baseline = forecast[gauge].NWM[hour - 1];
        const corrected = forecast[gauge][method][hour - 1];
        const change = (Math.abs(corrected - baseline) / baseline * 100).toFixed(1) + "%";
        const direction = corrected < baseline ? "lower" : "higher";
        const time = hour === 1 ? "1 hour" : hour + " hours";
        const values = `National Water Model ${baseline.toFixed(3)}, ${method} ${corrected.toFixed(3)}`;
        assert.equal(await lead.getAttribute("aria-valuetext"),
          `${time}, ${values} cubic meters per second, ${change} ${direction} error`, `${gauge} ${method} ${time}`);
        const summary = (await chart.innerText()).replace(/\s+/g, " ");
        assert(summary.includes(`${change} ${direction} error at ${time}`), `${gauge} ${method} ${time}`);
      }
    }
  }
  if (!compact) {
    // Pin the counterexample independently of dropdown order.
    await river.selectOption("Sugar Grove");
    await model.selectOption("Transformer");
    await chart.locator("summary").click();
    const rows = chart.getByRole("table").locator("tbody tr");
    assert.equal(await rows.count(), 18);
    assert.deepEqual(await rows.last().getByRole("cell").allInnerTexts(), ["1.461", "1.679", "14.9% higher"]);
    await chart.locator("summary").click();
  }
}

async function checkCourses(page: Page) {
  const { prior, fall, spring } = facts.ut;
  const cards = page.getByRole("main").getByRole("listitem");
  assert.equal(await cards.count(), 10);
  for (const [courses, status] of [[prior, "Completed"], [fall, "Completed · Fall 2026"],
    [spring, "Planned · Spring 2027"]] as const) {
    for (const name of courses) {
      const card = cards.filter({ has: page.getByRole("heading", { name, exact: true }) });
      await card.getByText(status, { exact: true }).waitFor();
    }
  }
}

async function check(browser: Browser, mobile: boolean) {
  const context = await browser.newContext({
    baseURL: base.href, serviceWorkers: "block", isMobile: mobile, hasTouch: mobile,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    colorScheme: mobile ? "dark" : "light", reducedMotion: mobile ? "reduce" : "no-preference",
  });
  context.setDefaultTimeout(7_000);
  context.setDefaultNavigationTimeout(15_000);
  try {
    const { errors, embedded, pdfs } = await localOnly(context);
    const page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message));
    const banner = page.getByRole("banner");
    const menu = page.getByRole("dialog", { name: "Menu" });
    const main = page.getByRole("main");
    const links = new Set<string>();
    const targets = new Set(pdfs.keys());
    const activate = (el: Locator) => mobile ? el.tap() : el.click();

    async function landed(path: string, title: string) {
      await page.waitForURL(localUrl(path));
      await menu.waitFor({ state: "hidden" });
      await main.getByRole("heading", { level: 1, name: title, exact: true }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      // Never scroll the destination ourselves. An existing element may still be behind the fixed bar.
      await page.waitForFunction(async () => {
        const bar = document.querySelector("body > header")!.getBoundingClientRect();
        // Router history updates can set the fragment without matching CSS :target.
        const target = location.hash ? document.getElementById(location.hash.slice(1)) : document.querySelector("main h1");
        if (!target) return false;
        const heading = target.querySelector("h2, h3") ?? target;
        const top = target.getBoundingClientRect().top;
        if (top < bar.bottom - 1 || heading.getBoundingClientRect().bottom > innerHeight) return false;
        // A smooth scroll can briefly pass through the correct position.
        await new Promise(requestAnimationFrame);
        return top === target.getBoundingClientRect().top;
      });
      const state = await page.evaluate(() => ({
        path: location.pathname,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ids: [...document.querySelectorAll("[id]")].map(el => el.id),
        hrefs: [...document.links].map(a => a.href),
        text: [document.body.innerText, ...Array.from(document.querySelectorAll('script[type="application/ld+json"]'),
          el => el.textContent)].join("\n"),
      }));
      assert(state.overflow <= 1, "Page overflows horizontally at " + path);
      // Never print a suspect string in the logs.
      const privateCopy = /\/Users\/|file:\/|tel:|active TS\/SCI|\b\d{3}[-. )]{0,2}\d{3}[-. ]?\d{4}\b/i;
      assert(!privateCopy.test(state.text), "Review public copy at " + path);
      targets.add(state.path);
      for (const id of state.ids) targets.add(state.path + "#" + id);
      for (const href of state.hrefs) {
        const url = new URL(href);
        if (url.origin === base.origin) links.add(url.pathname + url.hash);
        else assert(url.protocol === "https:" || href === "mailto:" + site.email, "Unexpected link at " + path);
      }
    }

    async function navigate(label: string, path: string, title: string) {
      // Reproduce a visitor navigating from well below the fold.
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
      if (mobile) await banner.getByRole("button", { name: "Open menu" }).tap();
      const name = mobile && label === "Work" ? "Projects" : label;
      await activate((mobile ? menu : banner).getByRole("link", { name, exact: true }));
      await landed(path, title);
    }

    await page.goto("/");
    await landed("/", site.name);
    await checkChart(page, true);
    await downloadResume(page, "Résumé", pdfs.get(resume)!);
    assert.equal(await main.getByRole("link", { name: "Open the HYDRA poster PDF" }).getAttribute("href"), poster);
    await navigate("Work", "/projects", "Selected work");
    await activate(main.getByRole("link", { name: "Browse public repositories" }));
    await landed("/projects#open-source", "Selected work");
    await navigate("Research", "/research", research.title);
    await checkChart(page);
    await activate(main.getByRole("link", { name: "Case study" }));
    await landed(study, "HYDRA");
    await activate(main.getByRole("link", { name: "Explore results" }));
    await landed(study + "#results", "HYDRA");
    await checkChart(page);
    for (const project of [work.usaa, work.harmony]) {
      await activate(main.getByRole("link", { name: "Next study · " + project.title }));
      await landed(project.href, project.title);
    }
    await page.goto(study + "#results");
    await landed(study + "#results", "HYDRA");
    await navigate("About", "/about", site.tagline);
    await navigate("Résumé", "/resume", site.name);
    for (const { title, subtitle, dates } of publicResume.experience) {
      const entry = main.locator("#experience article").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
      const copy = await entry.innerText();
      assert(copy.includes(subtitle) && copy.includes(dates), "Review role or dates for " + title);
    }
    const resumeText = await main.innerText();
    for (const text of [facts.clearance, facts.ut.gpa, facts.ut.gpaStatus, facts.ut.graduation, facts.appStateGpa]) {
      assert(resumeText.includes(text), "Missing résumé fact " + text);
    }
    await downloadResume(page, "Download résumé", pdfs.get(resume)!);
    assert.equal(await main.getByRole("link", { name: "Open PDF" }).getAttribute("href"), resume);
    const frame = main.locator("iframe");
    assert.equal(await frame.getAttribute("src"), resume + "#view=FitH");
    await main.locator("summary").click();
    await frame.waitFor();
    const previewFrame = await (await frame.elementHandle()).contentFrame();
    assert(previewFrame);
    await previewFrame.waitForURL(localUrl(resume) + "#view=FitH");
    assert(embedded.has(resume), "Résumé preview did not load the public PDF");
    if (mobile) await navigate("Coursework", "/coursework", "Graduate coursework");
    else {
      await main.getByRole("link", { name: "Graduate coursework" }).click();
      await landed("/coursework", "Graduate coursework");
    }
    await checkCourses(page);
    await navigate("Contact", "/contact", sectionCopy.contact.title);
    await activate(banner.getByRole("link", { name: site.name + " home" }));
    await landed("/", site.name);
    await activate(main.getByRole("link", { name: facts.poster.title }));
    await landed("/research#agu26-poster", research.title);
    const preview = main.getByRole("link", { name: "Open the full-resolution HYDRA poster" });
    assert.equal(await preview.getAttribute("href"), poster);
    await preview.locator("img").evaluate((img: HTMLImageElement) => img.decode());
    await activate(preview);
    await page.waitForURL(localUrl(poster));
    assert(embedded.has(poster), "Poster did not open the public PDF");

    assert.deepEqual([...links].filter(link => !targets.has(link)), [], "Broken internal links");
    assert.deepEqual(errors, [], "Unexpected requests or browser errors");
    console.log(`PASS ${mobile ? "mobile dark" : "desktop light"} · ${links.size} internal targets · chart controls · résumé & poster · coursework`);
  } finally {
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", timeout: 12_000 });
  try {
    await check(browser, false);
    await check(browser, true);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
