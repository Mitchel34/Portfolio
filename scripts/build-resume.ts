/**
 * npm run resume                  Rebuild the phone-free public PDF.
 * npm run resume -- --check       Reproduce and compare with the same Chrome version.
 * npm run resume -- --output /private/Resume.pdf --phone-file /private/phone.txt
 * The optional phone file contains one US number. It and its output stay outside Git.
 */
import { readFile, realpath, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { basename, dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { facts } from "../src/lib/facts";
import { resume, type Entry, type Line } from "./resume-data";

const root = fileURLToPath(new URL("../", import.meta.url));

function escape(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function link(href: string, label = href.replace(/^https:\/\/(www\.)?/, "")) {
  if (!/^(https:\/\/|mailto:|tel:)/.test(href)) throw new Error("Unexpected résumé URL scheme");
  return `<a href="${escape(href)}">${escape(label)}</a>`;
}

function line(parts: Line) {
  return parts.map((part) => typeof part === "string" ? escape(part)
    : part.href ? link(part.href, part.text) : `<strong>${escape(part.text)}</strong>`).join("");
}

function list(lines: readonly Line[]) {
  return `<ul>${lines.map((item) => `<li>${line(item)}</li>`).join("")}</ul>`;
}

function entries(items: readonly Entry[], bullets = true) {
  return items.map(({ title, href, subtitle, dates, lines }) => `
    <article>
      <div class="entry">
        <h3>${href ? link(href, title) : escape(title)}${subtitle ? `<span class="subtitle"> · ${escape(subtitle)}</span>` : ""}</h3>
        <span class="date">&nbsp;${escape(dates)}</span>
      </div>
      ${bullets ? list(lines) : lines.map((item) => `<p>${line(item)}</p>`).join("")}
    </article>`).join("");
}

async function documentHtml(phone: string) {
  const face = async (family: string, weight: number, path: string) => {
    const font = (await readFile(join(root, path))).toString("base64");
    return `@font-face { font-family: ${family}; font-weight: ${weight}; src: url(data:font/woff2;base64,${font}); }`;
  };
  const faces = await Promise.all([
    ...[400, 600, 700].map((weight) =>
      face("Plex", weight, `scripts/resume-fonts/ibm-plex-sans-latin-${weight}-normal.woff2`),
    ),
    face("PlexMono", 500, "src/app/fonts/ibm-plex-mono-latin-500.woff2"),
  ]);
  const css = await readFile(join(root, "scripts/resume.css"), "utf8");
  const phoneLink = phone ? link(`tel:+1${phone}`, `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6)}`) : "";
  return `<!doctype html>
  <html lang="en"><head><meta charset="utf-8">
    <title>${escape(resume.name)} - Software Engineering and Applied AI</title>
    <style>
      ${faces.join("\n")}
      ${css}
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>${escape(resume.name)}</h1>
        <p class="role">${escape(resume.role)}</p>
        <p class="clearance">${escape(facts.clearance)}</p>
      </div>
      <address>
        <p>${escape(resume.location)}${phoneLink && " · " + phoneLink}</p>
        <p>${link("mailto:" + resume.email, resume.email)} · ${link(resume.web)}</p>
        <p>${resume.social.map((href) => link(href)).join(" · ")}</p>
      </address>
    </header>
    <section><h2>Experience</h2>${entries(resume.experience)}</section>
    <section><h2>AGU26 presentations &amp; recognition · San Francisco · December 2026</h2>${list(resume.conference)}</section>
    <section><h2>Education</h2>${entries(resume.education, false)}</section>
    <section><h2>Selected projects</h2>${entries(resume.projects)}</section>
    <section>
      <h2>Technical skills</h2>
      <dl>${resume.skills.map(([name, tools]) => `<div><dt>${escape(name)}</dt><dd>&nbsp;${escape(tools)}</dd></div>`).join("")}</dl>
    </section>
  </body></html>`;
}

async function privatePath(path: string) {
  const resolved = await realpath(path);
  const repo = await realpath(root);
  if (resolved === repo || resolved.startsWith(repo + sep)) {
    throw new Error("Keep the phone input and application copy outside the repository.");
  }
  return resolved;
}

async function build() {
  const { values } = parseArgs({
    options: { output: { type: "string" }, "phone-file": { type: "string" }, check: { type: "boolean" } },
  });
  const output = resolve(values.output ?? join(root, "public", resume.filename));
  if (!output.toLowerCase().endsWith(".pdf")) throw new Error("Please choose a PDF destination.");
  let phone = "";
  if (values["phone-file"] !== undefined) {
    await privatePath(dirname(output));
    const input = await privatePath(values["phone-file"]);
    phone = (await readFile(input, "utf8")).trim().replace(/[(). +\-]/g, "").replace(/^1(?=\d{10}$)/, "");
    if (!/^\d{10}$/.test(phone)) throw new Error("Expected one US phone number.");
  }

  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: 816, height: 1056 }, offline: true });
    await page.emulateMedia({ media: "print" });
    await page.setContent(await documentHtml(phone));
    const layout = await page.evaluate(async () => {
      await document.fonts.ready;
      if ([...document.fonts].some((font) => font.status !== "loaded")) throw new Error("Check bundled font files.");
      return {
        height: document.body.getBoundingClientRect().height * 72 / 96,
        width: document.body.scrollWidth,
        links: [...document.links].map((a) => a.href),
        text: document.body.innerText,
      };
    });
    if (layout.height > 792 || layout.width > 816) {
      throw new Error(`Content exceeds Letter. Measured ${layout.height.toFixed(1)}pt high × ${layout.width * .75}pt wide.`);
    }
    if (!phone && (/\b\d{3}\D{0,3}\d{3}\D?\d{4}\b/.test(layout.text) || layout.links.some((url) => url.startsWith("tel:")))) {
      throw new Error("A phone number would appear in the public copy.");
    }
    const pdf = await page.pdf({ format: "Letter", printBackground: true, tagged: true });
    const binary = pdf.toString("latin1");
    if (binary.match(/\/Type\s*\/Page\b/g)?.length !== 1 || layout.links.some((url) => !binary.includes(url))) {
      throw new Error("Expected one PDF page with all links preserved.");
    }

    // A reproducible build uses the content revision date. Fixed-width edits preserve PDF offsets.
    const stamp = facts.reviewedAt.replaceAll("-", "") + "120000";
    if (!/^\d{14}$/.test(stamp)) throw new Error("Use YYYY-MM-DD for the review date.");
    for (const match of binary.matchAll(/\/(?:CreationDate|ModDate) \(D:\d{14}/g)) {
      pdf.write(stamp, match.index + match[0].length - stamp.length, "ascii");
    }
    if (values.check) {
      if (!pdf.equals(await readFile(output))) {
        throw new Error("Different PDF. Check source changes, bundled fonts and the Chrome version.");
      }
      console.log(`Reproduced ${basename(output)} exactly (${browser.version()}).`);
      return;
    }

    const temp = output + "." + randomUUID();
    try {
      await writeFile(temp, pdf, { flag: "wx", mode: phone ? 0o600 : 0o644 });
      await rename(temp, output);
    } finally {
      await rm(temp, { force: true });
    }
    console.log(`${basename(output)} • ${phone ? "application" : "public"} • 1 page • ${layout.links.length} links • ${layout.height.toFixed(1)}pt used`);
  } finally {
    await browser.close();
  }
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
