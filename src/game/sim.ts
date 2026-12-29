import type { Stop, World } from "./world";

export interface Input {
  left: boolean;
  right: boolean;
  /** True only in the step in which the jump was pressed. */
  jump: boolean;
}

/** Plain data, so a trip can be saved as JSON. */
export interface State {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  time: number;
  boost: number; // seconds of coffee left
  dazed: number; // seconds until a bug can bump again
  tokens: boolean[];
  gates: number[]; // -1 closed, then seconds since it began to lift
  bugs: boolean[]; // still crawling
  coffees: boolean[]; // still there
  visited: string[];
}

export type GameEvent =
  | { type: "jump" | "land" | "squash" | "bump" | "coffee" }
  | { type: "token"; index: number; atGate: boolean }
  | { type: "gate"; index: number; perfect: boolean }
  | { type: "stop"; id: string }
  | { type: "step"; index: number };

const SPEED = 132;
const BOOST = 1.45;
const PUSH = 340;
const BRAKE = 460;
const JUMP = 215;
const GRAVITY = 620;
/** Seconds a gate needs to lift. The scooter waits, which leaves time to read the sign. */
export const LIFT = 1.1;
const GATE_REACH = 34;
const GATE_WALL = 17;
const BODY = 11; // height of the scooter's middle above the road

export function start(world: World): State {
  return {
    x: world.steps[0],
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    time: 0,
    boost: 0,
    dazed: 0,
    tokens: world.tokens.map(() => false),
    gates: world.gates.map(() => -1),
    bugs: world.bugs.map(() => true),
    coffees: world.coffees.map(() => true),
    visited: [],
  };
}

export const bugX = (bug: World["bugs"][number], time: number) => bug.x + Math.sin(time * 0.9 + bug.x) * bug.range;
export const stepAt = (world: World, x: number) => Math.max(0, world.steps.findLastIndex((s) => s <= x));
export const nearStop = (world: World, state: State): Stop | undefined =>
  world.stops.find((stop) => Math.abs(stop.x - state.x) < 30);

/** Which of the five steps were really driven. Fast travel skips a step, it doesn't finish it. */
export function doneSteps(world: World, state: State): boolean[] {
  const visited = (...kinds: Stop["kind"][]) =>
    world.stops.every((s) => !kinds.includes(s.kind) || state.visited.includes(s.id));
  return [visited("home"), state.gates.every((g) => g >= 0), visited("project"), visited("study", "work"), visited("post")];
}

/** Moves the trip on by dt seconds, changing `state`, and tells what happened. */
export function step(world: World, state: State, input: Input, dt: number): GameEvent[] {
  const events: GameEvent[] = [];
  const from = state.x;
  const stepBefore = stepAt(world, from);
  state.time += dt;
  state.boost = Math.max(0, state.boost - dt);
  state.dazed = Math.max(0, state.dazed - dt);

  // Driving
  const direction = Number(input.right) - Number(input.left);
  const top = SPEED * (state.boost ? BOOST : 1);
  if (direction) {
    state.vx += direction * (direction * state.vx < 0 ? BRAKE : PUSH) * dt;
    state.facing = direction as 1 | -1;
  } else {
    state.vx -= Math.sign(state.vx) * Math.min(Math.abs(state.vx), BRAKE * dt);
  }
  state.vx = Math.max(-top, Math.min(top, state.vx));

  // Jumping
  if (input.jump && state.y === 0) {
    state.vy = JUMP;
    events.push({ type: "jump" });
  }
  if (state.vy || state.y) {
    state.vy -= GRAVITY * dt;
    state.y += state.vy * dt;
    if (state.y <= 0) {
      state.y = state.vy = 0;
      events.push({ type: "land" });
    }
  }

  state.x = Math.max(0, Math.min(world.width, state.x + state.vx * dt));

  // Gates hold the scooter until the arm is up, from whichever side it comes.
  world.gates.forEach((gate, g) => {
    if (state.gates[g] >= 0) state.gates[g] += dt;
    else if (Math.abs(gate.x - state.x) < GATE_REACH) {
      state.gates[g] = 0;
      const missed = world.tokens.flatMap((t, i) => (t.group === g && !state.tokens[i] ? [i] : []));
      missed.forEach((index) => {
        state.tokens[index] = true;
        events.push({ type: "token", index, atGate: true });
      });
      events.push({ type: "gate", index: g, perfect: missed.length === 0 });
    }
    if (state.gates[g] < LIFT && Math.abs(gate.x - state.x) < GATE_WALL) {
      state.x = gate.x + (from < gate.x ? -GATE_WALL : GATE_WALL);
      state.vx = 0;
    }
  });

  // Things to pick up
  const touches = (x: number, y: number, reach: number) =>
    Math.abs(x - state.x) < reach && Math.abs(y - (state.y + BODY)) < reach;
  world.tokens.forEach((token, index) => {
    if (state.tokens[index] || !touches(token.x, token.y, 17)) return;
    state.tokens[index] = true;
    events.push({ type: "token", index, atGate: false });
  });
  world.coffees.forEach((cup, i) => {
    if (!state.coffees[i] || !touches(cup.x, cup.y, 15)) return;
    state.coffees[i] = false;
    state.boost = 3;
    events.push({ type: "coffee" });
  });

  // Bugs
  world.bugs.forEach((bug, i) => {
    const gap = bugX(bug, state.time) - state.x;
    if (!state.bugs[i] || state.dazed || Math.abs(gap) > 15 || state.y > 10) return;
    if (state.vy < 0 && state.y > 0) {
      state.bugs[i] = false;
      state.vy = JUMP * 0.7;
      events.push({ type: "squash" });
    } else {
      state.vx = gap > 0 ? -90 : 90;
      state.vy = 80;
      state.dazed = 1;
      events.push({ type: "bump" });
    }
  });

  // The scooter stops by itself the first time it passes a place.
  const place = world.stops.find(
    ({ id, x }) => !state.visited.includes(id) && (from - x) * (state.x - x) <= 0 && from !== state.x,
  );
  if (place) {
    Object.assign(state, { x: place.x, y: 0, vx: 0, vy: 0 });
    state.visited.push(place.id);
    events.push({ type: "stop", id: place.id });
  }

  const stepNow = stepAt(world, state.x);
  if (stepNow !== stepBefore) events.push({ type: "step", index: stepNow });
  return events;
}

/** Fast travel to the start of a step. */
export function travel(world: World, state: State, index: number) {
  Object.assign(state, { x: world.steps[index], y: 0, vx: 0, vy: 0, facing: 1, boost: 0 });
  // The post office ends the trip, so it opens again on every arrival.
  state.visited = state.visited.filter((id) => id !== "post");
}

/** Reads a saved trip. Null if there is none, or if the content has changed since. */
export function restore(world: World, saved: string | null): State | null {
  try {
    const state = JSON.parse(saved ?? "") as State;
    const fits = (["tokens", "gates", "bugs", "coffees"] as const).every((k) => state[k].length === world[k].length);
    const numbers = [state.x, state.y, state.vx, state.vy, state.time].every(Number.isFinite);
    return fits && numbers && state.x <= world.width && Array.isArray(state.visited) ? state : null;
  } catch {
    return null;
  }
}
