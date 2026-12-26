import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";

import {
  courseEvidenceStatus, coursework, education, experience, getProjectBySlug, recognition,
  research, selectedProjects, site, story, talks, work,
} from "../src/lib/content";
import { facts } from "../src/lib/facts";
import { forecast, forecastResult, gauges, methods } from "../src/lib/forecast";
import { rootMetadata } from "../src/lib/seo";

test("the earlier AGU26 evidence preserves every published gauge and lead", () => {
  // Digest of columns site, method, numeric lead_hours and numeric mae in source order.
  // https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/4a6dc975d1f4b1f908e484aa4813d75a461dc7ce/results/scores_by_lead.csv
  const rows = gauges.flatMap((site) =>
    (["NWM", ...methods] as const).flatMap((method) =>
      forecast[site][method].map((mae, index) => [site, method, index + 1, mae]),
    ),
  );
  assert.equal(rows.length, 216);
  assert.equal(createHash("sha256").update(JSON.stringify(rows)).digest("hex"),
    "d710513af30858814e7c02a211178c2ec3956c0ab42f5f55bc398488a4afa65d");
});

test("archived AGU26 results preserve the gauge-specific 18-hour comparison", () => {
  const { jefferson, galax, sugarGrove } = facts.hydra.mae18;
  for (const [gauge, range] of [["Jefferson", jefferson], ["Galax", galax]] as const) {
    const changes = methods.map((method) => forecastResult(gauge, method, 18).skill);
    assert.equal(range, `${Math.round(Math.min(...changes))}–${Math.round(Math.max(...changes))}%`);
  }
  const sugar = methods.map((method) => forecastResult("Sugar Grove", method, 18));
  assert.equal(sugar.filter(({ skill }) => skill > 0 && skill < 1).length, 2);
  assert.equal(Math.round(forecastResult("Sugar Grove", "Transformer", 18).skill), -15);
  const priorStudy = research.evaluation.join(" ");
  assert.match(priorStudy, /18 hours.*mean absolute error/i);
  assert.ok(priorStudy.includes(jefferson) && priorStudy.includes(galax) && priorStudy.includes(sugarGrove));
  assert.match(research.directFlow.limits, /1–18.*1–16/);
  assert.notEqual(research.directFlow.href, research.nextGenSoftware.href);
});

test("the current study asks about time to act and false alarms without claiming earlier warnings", () => {
  const current = getProjectBySlug("hydra-temporal")!;
  assert.equal(current.title, "HYDRA–NWM v3.0");
  assert.equal(research.title, current.title);
  assert.equal(work.hydra.studyName, current.title);
  assert.equal(work.hydra.title, "HYDRA");
  assert.equal(current.problem, facts.study.question);
  assert.match(current.problem, /most hazardous floods.*protective action.*false-alarm burden/);
  assert.match(research.scopeNote, /ongoing.*warnings.*yet to be demonstrated/i);
  assert.ok(current.links?.some(link => link.href === "https://www.hydramodel.ai/"));
  assert.doesNotMatch(JSON.stringify([current, work.hydra, experience[0], site]), /38.1%|30–38%|22–29%|18 hours|DirectFlow|three gauges/);
});

test("AGU26 records distinguish the two completed activities, award and manuscripts", () => {
  for (const [id, record] of [["agu26-poster", facts.poster], ["agu26-workshop", facts.workshop]] as const) {
    const talk = talks.find((item) => item.id === id);
    assert.ok(talk);
    assert.equal(talk.title, record.title);
    assert.equal(talk.whenLabel, record.date);
    assert.equal(talk.status, "completed");
    assert.equal(talk.past, true);
    assert.ok(talk.venue.includes(record.code));
    assert.ok(talk.links?.some((link) => link.href === record.url));
  }
  const poster = talks.find((item) => item.kind === "Poster")!;
  assert.ok(poster.links?.some((link) => link.href === facts.poster.pdf));
  for (const coauthor of facts.poster.authors.slice(1)) assert.ok(poster.description.includes(coauthor));
  const workshop = talks.find((item) => item.kind === "Workshop")!;
  assert.ok(workshop.description.includes(facts.workshop.coLead));
  assert.ok(workshop.description.includes(`${facts.workshop.hours}-hour`));
  assert.ok(recognition.some((award) => award.title === facts.fellowship.name && award.year === facts.fellowship.year));
  assert.deepEqual(talks.filter((item) => item.kind === "Manuscript").map((item) => item.status).sort(),
    ["in-progress", "planned"]);
});

test("graduate coursework separates completed and future terms across the web résumé and course list", () => {
  const { ut } = facts;
  assert.deepEqual(coursework.completed.map((course) => course.title), [...ut.prior, ...ut.fall]);
  assert.deepEqual(coursework.completed.filter((course) => course.term === "Fall 2026").map((course) => course.title), ut.fall);
  assert.deepEqual(coursework.planned.map((course) => course.title), ut.spring);
  for (const item of coursework.completed) assert.equal(courseEvidenceStatus(item.status), "completed");
  for (const item of coursework.planned) {
    assert.equal(courseEvidenceStatus(item.status), "planned");
    assert.equal(item.term, "Spring 2027");
  }
  const graduate = education.find((record) => record.org === coursework.institution)!;
  assert.ok(graduate.period.includes(ut.graduation));
  assert.ok(graduate.details.some((line) => line.includes(ut.gpa) && line.includes(ut.gpaStatus)));
  assert.ok(education.some((record) => record.org === "Appalachian State University" && record.details.join(" ").includes(facts.appStateGpa)));
  assert.ok(story.some((record) => record.role.includes(ut.gpa)));
});

test("the public profile includes the current engineering roles without disclosing a private phone number", () => {
  for (const label of ["USAA", "Ari Integrated Holdings", "United States Air Force", "Appalachian State University"]) {
    assert.ok(experience.some((item) => item.org.includes(label)), label);
  }
  assert.ok(selectedProjects.some((project) => project.title.includes("Y86-64")));
  assert.ok(selectedProjects.some((project) => project.description.includes("Chronos-2")));
  assert.equal(site.clearance, facts.clearance);
  assert.equal(site.resumePdfUpdated, facts.updated);
  assert.equal(rootMetadata.description, site.metaDescription);
  const publicText = JSON.stringify([site, rootMetadata, story, experience, education, research, talks, recognition]);
  assert.doesNotMatch(publicText, /tel:|\(\d{3}\)\s?\d{3}-\d{4}|active TS\/SCI|4\.0 GPA|4\.0\/4\.0|\/Users\//i);
});
