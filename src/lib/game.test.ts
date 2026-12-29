import assert from "node:assert/strict";
import { test } from "node:test";
import type { Education, Experience, Skill } from "../types/index.ts";
import { categoryStats, journey, progress } from "./game.ts";
import { mentions } from "./skillIcons.ts";

const skill = (name: string, category: string, level: number): Skill => ({
  id: name, name, category, level, icon: "", order: 1,
});
const job = (id: string, startDate: string, isCurrent = false): Experience => ({
  id, company: `${id} Co`, role: "Developer", startDate, endDate: "Present", description: "", isCurrent, type: "Work",
});
const school: Education = {
  id: "uni", institution: "Uni", degree: "Bachelor", field: "Informatics", startDate: "2021", endDate: "2025", description: "", gpa: "3.75",
};

test("category stats average the levels per category, alphabetically", () => {
  const stats = categoryStats([skill("Vue", "Frontend", 80), skill("Go", "Backend", 85), skill("Java", "Backend", 80)]);
  assert.deepEqual(stats.map((s) => [s.category, s.level, s.skills.length]), [["Backend", 83, 2], ["Frontend", 80, 1]]);
});

test("category stats keep levels inside 0-100", () => {
  assert.equal(categoryStats([skill("Go", "Backend", 150)])[0].level, 100);
});

test("journey runs from the oldest stop to the newest, mixing work and study", () => {
  const stops = journey([job("new", "Nov 2025", true), job("old", "Aug 2022")], [school]);
  assert.deepEqual(stops.map((s) => s.id), ["uni", "old", "new"]);
  assert.deepEqual(stops.map((s) => s.kind), ["study", "work", "work"]);
});

test("a stop without a start date is kept, first on the path", () => {
  assert.deepEqual(journey([job("dated", "Aug 2022"), job("undated", "")], []).map((s) => s.id), ["undated", "dated"]);
});

test("a study stop carries degree, field and GPA", () => {
  const [stop] = journey([], [school]);
  assert.equal(stop.title, "Bachelor, Informatics");
  assert.equal(stop.place, "Uni");
  assert.equal(stop.tag, "GPA 3.75");
});

test("progress ignores finds that no longer exist and repeats", () => {
  assert.deepEqual(progress(["a", "a", "gone"], ["a", "b"]), { found: 1, total: 2, percent: 50 });
});

test("progress on an empty page is 0%, not NaN", () => {
  assert.equal(progress([], []).percent, 0);
});

test("a skill is recognised by its other names", () => {
  assert.ok(mentions("Built the Golang (Gin) backend", "Go"));
  assert.ok(mentions("with Node.js, Express, and Sequelize", "Node.Js"));
  assert.ok(mentions("a Laravel admin", "PHP (Laravel)"));
  assert.ok(mentions("queues on RabbitMQ.", "RabbitMQ"));
});

test("a skill is not confused with look-alikes", () => {
  assert.equal(mentions("Written in JavaScript", "Java"), false);
  assert.equal(mentions("ready to go live next week", "Go"), false);
  assert.equal(mentions("precise maths with decimal.js", "Node.Js"), false);
});
