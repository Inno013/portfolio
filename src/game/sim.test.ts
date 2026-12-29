import assert from "node:assert/strict";
import { test } from "node:test";
import { bugX, doneSteps, type GameEvent, nearStop, restore, start, step, travel } from "./sim.ts";
import { buildWorld, type Content } from "./world.ts";

const content: Content = {
  groups: [
    { name: "Backend", skills: ["Go", "Java", "Python"] },
    { name: "Database", skills: ["PostgreSQL"] },
  ],
  projects: [{ id: "p1", label: "SIMARA" }, { id: "p2", label: "POS" }],
  milestones: [
    { id: "m1", label: "2021", kind: "study" },
    { id: "m2", label: "2025", kind: "work" },
  ],
};
const idle = { left: false, right: false, jump: false };
const right = { ...idle, right: true };

/** Plays with one held input until `until` says stop, at 60 steps a second. */
function play(world: ReturnType<typeof buildWorld>, state: ReturnType<typeof start>, input: typeof idle, until: (events: GameEvent[]) => boolean, limit = 60 * 120) {
  const log: GameEvent[] = [];
  for (let i = 0; i < limit; i++) {
    const events = step(world, state, input, 1 / 60);
    log.push(...events);
    if (until(events)) return log;
  }
  throw new Error(`never happened, stuck at x=${Math.round(state.x)} of ${world.width}`);
}
const types = (log: GameEvent[]) => log.map((e) => e.type);

test("the world has five steps in order and everything stands on the road", () => {
  const world = buildWorld(content);
  assert.equal(world.steps.length, 5);
  assert.deepEqual([...world.steps].sort((a, b) => a - b), world.steps);
  assert.deepEqual(world.stops.map((s) => s.id), ["home", "p1", "p2", "m1", "m2", "post"]);
  assert.deepEqual(world.tokens.map((t) => t.skill), ["Go", "Java", "Python", "PostgreSQL"]);
  for (const thing of [...world.stops, ...world.tokens, ...world.gates, ...world.bugs]) {
    assert.ok(thing.x > 0 && thing.x < world.width);
  }
});

test("holding right alone finishes the whole trip and collects every skill", () => {
  const world = buildWorld(content);
  const state = start(world);
  const log = play(world, state, right, (events) => events.some((e) => e.type === "stop" && e.id === "post"));
  assert.deepEqual(log.filter((e) => e.type === "stop").map((e) => e.id), ["home", "p1", "p2", "m1", "m2", "post"]);
  assert.equal(types(log).filter((t) => t === "gate").length, 2);
  assert.ok(state.tokens.every(Boolean));
});

test("empty lists still make a road that can be finished", () => {
  const world = buildWorld({ groups: [], projects: [], milestones: [] });
  const log = play(world, start(world), right, (events) => events.some((e) => e.type === "stop" && e.id === "post"));
  assert.deepEqual(log.filter((e) => e.type === "stop").map((e) => e.id), ["home", "post"]);
});

test("a closed gate holds the scooter, then lifts by itself", () => {
  const world = buildWorld(content);
  const state = start(world);
  const gate = world.gates[0];
  play(world, state, right, (events) => events.some((e) => e.type === "gate"));
  assert.ok(state.x < gate.x);
  for (let i = 0; i < 20; i++) step(world, state, right, 1 / 60);
  assert.ok(state.x < gate.x, "still held while the arm moves");
  play(world, state, right, () => state.x > gate.x + 20, 300);
});

test("collecting a whole category before its gate is perfect, missing one is not", () => {
  const world = buildWorld(content);
  const missed = play(world, start(world), right, (events) => events.some((e) => e.type === "gate"));
  assert.equal(missed.find((e) => e.type === "gate")!.perfect, false);

  const state = start(world);
  state.tokens = state.tokens.map(() => true);
  const all = play(world, state, right, (events) => events.some((e) => e.type === "gate"));
  assert.equal(all.find((e) => e.type === "gate")!.perfect, true);
});

test("a stop opens by itself once, and again only on request", () => {
  const world = buildWorld(content);
  const state = start(world);
  play(world, state, right, (events) => events.some((e) => e.type === "stop"));
  assert.equal(state.vx, 0);
  assert.equal(nearStop(world, state)?.id, "home");
  const left = { ...idle, left: true };
  for (let i = 0; i < 40; i++) assert.ok(!types(step(world, state, left, 1 / 60)).includes("stop"));
});

test("a jump reaches the high tokens and comes back down to the road", () => {
  const world = buildWorld(content);
  const state = start(world);
  let top = 0;
  step(world, state, { ...idle, jump: true }, 1 / 60);
  for (let i = 0; i < 120; i++) {
    step(world, state, idle, 1 / 60);
    top = Math.max(top, state.y);
  }
  assert.ok(top > Math.max(...world.tokens.map((t) => t.y)) - 24);
  assert.equal(state.y, 0);
});

test("landing on a bug squashes it, driving into one bounces back", () => {
  const world = buildWorld(content);
  const bug = world.bugs[0];
  const above = Object.assign(start(world), { x: bugX(bug, 0), y: 30, vy: -60 });
  assert.ok(types(play(world, above, idle, (e) => e.length > 0, 120)).includes("squash"));
  assert.equal(above.bugs[0], false);

  const beside = Object.assign(start(world), { x: bug.x - 60 });
  const log = play(world, beside, right, (e) => e.some((x) => x.type === "bump"), 300);
  assert.ok(types(log).includes("bump"));
  assert.ok(beside.vx < 0);
});

test("the scooter never leaves the road at either end", () => {
  const world = buildWorld(content);
  const state = start(world);
  for (let i = 0; i < 600; i++) step(world, state, { ...idle, left: true }, 1 / 60);
  assert.ok(state.x >= 0);
  state.x = world.width - 5;
  for (let i = 0; i < 600; i++) step(world, state, right, 1 / 60);
  assert.ok(state.x <= world.width);
});

test("fast travel lands on the ground at that step and the road stays passable both ways", () => {
  const world = buildWorld(content);
  const state = Object.assign(start(world), { y: 20, vy: 50 });
  travel(world, state, 4);
  assert.deepEqual([state.x, state.y, state.vx, state.vy], [world.steps[4], 0, 0, 0]);
  play(world, state, { ...idle, left: true }, () => state.x < world.steps[1], 60 * 90);
  play(world, state, right, (events) => events.some((e) => e.type === "stop" && e.id === "post"));
});

test("a saved trip continues, and one that no longer fits the content starts over", () => {
  const world = buildWorld(content);
  const state = start(world);
  play(world, state, right, (events) => events.some((e) => e.type === "gate"));
  const copy = restore(world, JSON.stringify(state));
  assert.deepEqual(copy, state);

  const changed = buildWorld({ ...content, groups: [] });
  assert.deepEqual(restore(changed, JSON.stringify(state)), null);
  for (const bad of [null, "", "{broken", "[]", '{"x":"far"}']) assert.equal(restore(world, bad), null);
});

test("a step counts as done when it was driven, not when it was skipped", () => {
  const world = buildWorld(content);
  const isPost = (events: GameEvent[]) => events.some((e) => e.type === "stop" && e.id === "post");
  const skipped = start(world);
  travel(world, skipped, 4);
  play(world, skipped, right, isPost);
  assert.deepEqual(doneSteps(world, skipped), [false, false, false, false, true]);

  // Going back for the rest, the post office opens again at the end.
  travel(world, skipped, 0);
  play(world, skipped, right, isPost);
  assert.deepEqual(doneSteps(world, skipped), [true, true, true, true, true]);
});
