import { createView } from "./draw";
import { type GameEvent, type Input, LIFT, nearStop, restore, start, stepAt, step, travel } from "./sim";
import { buildWorld, type Content } from "./world";

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const $$ = <T extends HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const root = document.documentElement;

// ---- The road is built from the read view, so both always tell the same story ----
const panels = $$("[data-panel]");
const labelled = (kinds: string[]) =>
  panels
    .filter((p) => kinds.includes(p.dataset.kind ?? ""))
    .map((p) => ({ id: p.dataset.panel!, label: p.dataset.label!, kind: p.dataset.kind as "study" | "work" }));
const content: Content = {
  groups: $$("[data-group]").map((g) => ({
    name: g.dataset.group!,
    skills: [...g.querySelectorAll<HTMLElement>("[data-skill]")].map((s) => s.dataset.skill!),
  })),
  projects: labelled(["project"]),
  milestones: labelled(["study", "work"]),
};
const world = buildWorld(content);

const STEPS = [
  { name: "Home", goal: "Drive right to meet the courier" },
  { name: "Skill Road", goal: "Collect the skills, pass every gate" },
  { name: "Project City", goal: "Deliver a parcel to every building" },
  { name: "Career Pass", goal: "Follow the milestones to today" },
  { name: "Post Office", goal: "Hand in the letter" },
];

// ---- Saving, for this visit only ----
function load() {
  try {
    return restore(world, sessionStorage.getItem("trip"));
  } catch {
    return null;
  }
}
function save() {
  try {
    sessionStorage.setItem("trip", JSON.stringify(state));
  } catch {}
}
let state = load() ?? start(world);
const view = createView($<HTMLCanvasElement>("#view"), world, content);

// ---- Input: keys and fingers both end up in `held` ----
type Key = "left" | "right" | "jump" | "act";
const KEYS: Record<string, Key> = {
  ArrowLeft: "left", KeyA: "left",
  ArrowRight: "right", KeyD: "right",
  ArrowUp: "jump", KeyW: "jump", Space: "jump",
  Enter: "act", KeyE: "act",
};
const held = new Map<string | number, Key>(); // key code or pointer id
let jumpPressed = -1;
const JUMP_GRACE = 130; // ms a jump pressed just before landing still counts

const playing = () => root.dataset.mode === "play" && !talk.open && !document.hidden;
function press(source: string | number, key: Key) {
  if (held.get(source) === key) return;
  held.set(source, key);
  if (key === "jump") jumpPressed = performance.now();
  if (key === "act") {
    const stop = nearStop(world, state);
    if (stop) openTalk(stop.id);
  }
}
const letGo = () => held.clear();

addEventListener("keydown", (e) => {
  const key = KEYS[e.code];
  if (!key || !playing() || e.ctrlKey || e.metaKey || e.altKey) return;
  // Enter and Space keep working on a focused link or button.
  if ((e.code === "Enter" || e.code === "Space") && (e.target as Element).closest("a, button")) return;
  e.preventDefault();
  if (!e.repeat) press(e.code, key);
});
addEventListener("keyup", (e) => held.delete(e.code));
addEventListener("blur", letGo);

// A finger belongs to the button under it, so it can slide from left to right.
const pad = $(".pad");
const keyUnder = (e: PointerEvent) =>
  document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-key]")?.dataset.key as Key | undefined;
function touch(e: PointerEvent) {
  const key = keyUnder(e);
  if (key) press(e.pointerId, key);
  else held.delete(e.pointerId);
  showPad();
}
pad.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  (e.target as Element).releasePointerCapture?.(e.pointerId);
  if (playing()) touch(e);
});
addEventListener("pointermove", (e) => held.has(e.pointerId) && touch(e));
for (const type of ["pointerup", "pointercancel"] as const) {
  addEventListener(type, (e) => {
    held.delete(e.pointerId);
    showPad();
  });
}
const showPad = () => {
  const down = new Set(held.values());
  pad.querySelectorAll<HTMLElement>("[data-key]").forEach((b) => b.toggleAttribute("data-down", down.has(b.dataset.key as Key)));
};

// ---- Text windows: the real panel moves in, and back to its place afterwards ----
const talk = $<HTMLDialogElement>("#talk");
const talkBody = $("#talk-body");
const talkClose = $("#talk-close");
const home = document.createComment("panel");
let armed = false; // a key that was held for driving must not close the window

function openTalk(id: string) {
  const panel = panels.find((p) => p.dataset.panel === id);
  if (!panel || talk.open) return;
  letGo();
  showPad();
  putBack();
  panel.replaceWith(home);
  talkBody.replaceChildren(panel);
  const stop = world.stops.find((s) => s.id === id)!;
  const parcels = world.stops.filter((s) => s.kind === "project");
  const place = {
    home: "Home",
    project: `Parcel ${parcels.indexOf(stop) + 1} of ${parcels.length}`,
    study: "Milestone: study",
    work: "Milestone: work",
    post: "Post Office",
  }[stop.kind];
  $("#talk-place").textContent = place;
  const note = $("#talk-note");
  note.hidden = stop.kind !== "post";
  note.textContent = `200 OK. Trip delivered in ${clock(state.time)}. Now it's your turn to send a letter.`;
  talkClose.textContent = stop.kind === "post" ? "Close" : "Drive on";
  armed = false;
  talk.showModal();
  talkBody.scrollTop = 0;
  talkClose.focus({ preventScroll: true });
}
function putBack() {
  if (home.isConnected) home.replaceWith(...talkBody.childNodes);
}
// The close event comes a little later, when the next window may already be open.
talk.addEventListener("close", () => talk.open || putBack());
talk.addEventListener("keydown", (e) => {
  if (!e.repeat) armed = true;
  else if (!armed) e.preventDefault();
});
talk.addEventListener("keyup", (e) => {
  if (!armed) e.preventDefault();
});
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

// ---- Messages ----
const cheer = $("#cheer");
let cheerTimer = 0;
function say(text: string, seconds = 1.8) {
  cheer.textContent = text;
  cheer.dataset.show = "";
  clearTimeout(cheerTimer);
  cheerTimer = window.setTimeout(() => delete cheer.dataset.show, seconds * 1000);
}
const usedIn = new Map(
  $$("[data-skill]").map((s) => [s.dataset.skill!, s.querySelector(".slot-used")?.textContent ?? ""]),
);

function showStep() {
  const now = stepAt(world, state.x);
  $("#goal").textContent = `Step ${now + 1} of ${STEPS.length}: ${STEPS[now].goal}`;
  $("#bag").textContent = `Skills ${state.tokens.filter(Boolean).length}/${state.tokens.length}`;
  $$(".place").forEach((a, i) => {
    if (i === now) a.setAttribute("aria-current", "step");
    else a.removeAttribute("aria-current");
  });
}

function handle(event: GameEvent) {
  view.react(event, state);
  if (event.type === "token" && !event.atGate) {
    const { skill } = world.tokens[event.index];
    say([skill, usedIn.get(skill)].filter(Boolean).join(". "));
  } else if (event.type === "gate") {
    const { name, skills } = content.groups[event.index];
    say(`${event.perfect ? "Perfect gate! " : ""}${name}: ${skills.join(", ")}`, LIFT + 2.4);
  } else if (event.type === "coffee") say("Coffee! Full speed.");
  else if (event.type === "bump") say("A bug! Jump on it to fix it.");
  else if (event.type === "squash") say("Bug fixed.");
  else if (event.type === "step") say(`Step ${event.index + 1}: ${STEPS[event.index].name}`, 2.4);
  else if (event.type === "stop") openTalk(event.id);
  if (event.type !== "jump" && event.type !== "land") {
    showStep();
    save();
  }
}

// ---- Fast travel: the step links move the courier instead of the page ----
$$<HTMLAnchorElement>(".place").forEach((link, i) =>
  link.addEventListener("click", (e) => {
    if (root.dataset.mode !== "play") return;
    e.preventDefault();
    link.blur();
    travel(world, state, i);
    view.cut();
    say(`Step ${i + 1}: ${STEPS[i].name}`, 2.4);
    showStep();
    save();
  }),
);

// ---- Loop: the simulation runs in equal steps, however fast the screen is ----
const DT = 1 / 120;
let last = 0;
let rest = 0;
let running = false;
const act = pad.querySelector<HTMLElement>('[data-key="act"]')!;

function frame(now: number) {
  if (root.dataset.mode !== "play") {
    running = false;
    letGo();
    save();
    return;
  }
  requestAnimationFrame(frame);
  // After a pause or a slow frame the trip continues where it was, it doesn't catch up.
  const passed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (playing()) {
    rest += passed;
    while (rest >= DT && playing()) {
      rest -= DT;
      const down = new Set(held.values());
      const jump = state.y === 0 && now - jumpPressed < JUMP_GRACE;
      if (jump) jumpPressed = -Infinity;
      const input: Input = { left: down.has("left"), right: down.has("right"), jump };
      step(world, state, input, DT).forEach(handle);
    }
    act.hidden = !nearStop(world, state);
  }
  view.draw(state, playing() ? passed : 0);
}

document.addEventListener("visibilitychange", () => {
  letGo();
  save();
});

/** Called every time the game comes on screen. */
export function enter() {
  if (running) return;
  running = true;
  if (state.visited.includes("post")) state = start(world); // finished before: a new trip
  jumpPressed = -Infinity;
  last = performance.now();
  view.cut();
  showStep();
  say(state.time ? "Welcome back. Your trip continues here." : "Arrow keys or the buttons drive. Up jumps.", 3.5);
  requestAnimationFrame(frame);
}
