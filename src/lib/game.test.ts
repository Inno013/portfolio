import assert from "node:assert/strict";
import { test } from "node:test";
import type { Education, Experience, Skill } from "../types/index.ts";
import { byCategory, journey } from "./game.ts";
import { mentions } from "./skillIcons.ts";

const skill = (name: string, category: string): Skill => ({ id: name, name, category, icon: "", order: 1 });
const job = (id: string, startDate: string, isCurrent = false): Experience => ({
  id, company: `${id} Co`, role: "Developer", startDate, endDate: "Present", description: "", isCurrent, type: "Work",
});
const school: Education = {
  id: "uni", institution: "Uni", degree: "Bachelor", field: "Informatics", startDate: "2021", endDate: "2025", description: "", gpa: "3.75",
};

test("skills are grouped by category, categories in alphabetical order, skills in given order", () => {
  const groups = byCategory([skill("Vue", "Frontend"), skill("Java", "Backend"), skill("Go", "Backend")]);
  assert.deepEqual(groups.map((g) => [g.category, ...g.skills.map((s) => s.name)]), [["Backend", "Java", "Go"], ["Frontend", "Vue"]]);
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
