import { createView } from "./draw";
import { doneSteps, type GameEvent, type Input, LIFT, nearStop, restore, start, stepAt, step, travel } from "./sim";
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
  { name: "Home", goal: "Drive right to say hello" },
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
const finished = () => doneSteps(world, state).every(Boolean);
function save() {
  try {
    if (finished()) sessionStorage.removeItem("trip");
    else sessionStorage.setItem("trip", JSON.stringify(state));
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
const held = new Map<string | number, Key | undefined>(); // by key code or pointer id, undefined while a finger is between buttons
let jumpPressed = -1;
const JUMP_GRACE = 130; // ms a jump pressed just before landing still counts

const playing = () => root.dataset.mode === "play" && !talk.open && !document.hidden;
function press(source: string | number, key?: Key) {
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
const game = $("#game");
game.toggleAttribute("data-touch", matchMedia("(hover: none) and (pointer: coarse)").matches);
game.addEventListener("pointerdown", (e) => e.pointerType === "touch" && game.setAttribute("data-touch", ""));
const keyUnder = (e: PointerEvent) =>
  document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-key]")?.dataset.key as Key | undefined;
function touch(e: PointerEvent) {
  press(e.pointerId, keyUnder(e));
  showPad();
}
pad.addEventListener("pointerdown", (e) => {
  e.preventDefault();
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
  const stop = world.stops.find((s) => s.id === id); // none for the bag of skills
  if (stop && !state.visited.includes(id)) state.visited.push(id);
  save();
  const parcels = world.stops.filter((s) => s.kind === "project");
  const place = {
    home: "Home",
    project: `Parcel ${parcels.indexOf(stop!) + 1} of ${parcels.length}`,
    study: "Milestone: study",
    work: "Milestone: work",
    post: "Post Office",
    bag: "Your bag of skills",
  }[stop?.kind ?? "bag"];
  $("#talk-place").textContent = place;
  const note = $("#talk-note");
  const atPost = stop?.kind === "post";
  note.hidden = !atPost;
  note.textContent = finished()
    ? `200 OK. Trip delivered in ${clock(state.time)}. Now it's your turn to send a letter.`
    : "You took the express road. Send a letter, or close this and pick a step to see what you missed.";
  talkClose.textContent = atPost ? "Close" : "Drive on";
  talkClose.classList.toggle("btn-primary", !atPost); // there, sending the letter is the main thing
  armed = false;
  talk.showModal();
  talkBody.scrollTop = 0;
  showMore();
  talkClose.focus({ preventScroll: true });
}
function putBack() {
  if (home.isConnected) home.replaceWith(...talkBody.childNodes);
}
const showMore = () =>
  talk.toggleAttribute("data-more", talkBody.scrollHeight - talkBody.scrollTop - talkBody.clientHeight > 12);
talkBody.addEventListener("scroll", showMore);
addEventListener("resize", showMore);
// Leaving with the Back button while a window is open. This runs before the page scrolls to the section.
addEventListener("popstate", () => {
  if (location.hash === "#play") return;
  talk.close();
  putBack();
});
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
let mustRead = 0; // until then, small news waits
/** Small news, which gives way to messages worth reading. */
function mention(text: string) {
  if (performance.now() > mustRead) say(text, 1.8, false);
}
function say(text: string, seconds: number, important = true) {
  mustRead = important ? performance.now() + seconds * 1000 : 0;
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
  const done = doneSteps(world, state);
  $$(".place").forEach((a, i) => {
    a.toggleAttribute("data-done", done[i]);
    if (i === now) a.setAttribute("aria-current", "step");
    else a.removeAttribute("aria-current");
  });
}

function handle(event: GameEvent) {
  view.react(event, state);
  if (event.type === "token" && !event.atGate) {
    const { skill } = world.tokens[event.index];
    mention([skill, usedIn.get(skill)].filter(Boolean).join(". "));
  } else if (event.type === "gate") {
    const { name, skills } = content.groups[event.index];
    say(`${event.perfect ? "Perfect gate! " : ""}${name}: ${skills.join(", ")}`, LIFT + 2.4);
  } else if (event.type === "coffee") mention("Coffee! Full speed.");
  else if (event.type === "bump") mention("A bug! Jump on it to fix it.");
  else if (event.type === "squash") mention("Bug fixed.");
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

$("#bag").addEventListener("click", (e) => {
  (e.currentTarget as HTMLElement).blur(); // or the next jump with Space presses it again
  if (playing()) openTalk("bag");
});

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
  if (finished()) state = start(world);
  jumpPressed = -Infinity;
  last = performance.now();
  view.cut();
  showStep();
  const keys = game.hasAttribute("data-touch")
    ? "Hold ▶ to drive. Tap Jump to reach what's in the air."
    : "Arrow keys drive, Space jumps, E opens a place again.";
  say(state.visited.length ? "Welcome back. Your trip continues here." : keys, 3.5);
  requestAnimationFrame(frame);
}
