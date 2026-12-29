import { progress } from "../lib/game";

const $ = <T extends HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector);
const $$ = <T extends HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

// Storage can be blocked or hold anything, and the page has to work regardless.
function load(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem("finds") ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

// ---- Progress ----
const all = $$("[data-loot]").map((el) => el.dataset.loot!);
const finds = load();
const hud = $("#hud-progress")!;
const toast = $("#toast")!;
let toastTimer = 0;

function showProgress() {
  const { percent } = progress(finds, all);
  hud.setAttribute("aria-valuenow", String(percent));
  hud.style.setProperty("--progress", `${percent}%`);
  $("[data-percent]", hud)!.textContent = `${percent}%`;
  $$("[data-loot]").forEach((el) => el.toggleAttribute("data-found", finds.includes(el.dataset.loot!)));
  return percent;
}

function say(text: string, done = false) {
  clearTimeout(toastTimer);
  toast.classList.toggle("toast-done", done);
  $("p", toast)!.textContent = text;
  toast.dataset.show = "";
  toastTimer = window.setTimeout(() => delete toast.dataset.show, done ? 12000 : 2200);
}

/** Marks elements as found. The first one is what the visitor picked, so it gets a message. */
function find(picked: HTMLElement | null, ...others: HTMLElement[]) {
  const isNew = (el: HTMLElement | null) => !!el && !finds.includes(el.dataset.loot!);
  const fresh = [picked, ...others].filter(isNew) as HTMLElement[];
  if (!fresh.length) return;
  const label = isNew(picked) && picked!.dataset.label;
  finds.push(...fresh.map((el) => el.dataset.loot!));
  save("finds", JSON.stringify(finds));
  if (showProgress() === 100) say("200 OK. You explored the whole kingdom!", true);
  else if (label) say(`Found: ${label}`);
}

showProgress();

// ---- Places: found once they are well on screen, along with what is already open in them ----
const sections = $$("section[data-loot]");
const arriving = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) find(null, target as HTMLElement, ...$$("details[open], [data-stop][data-active]", target));
    }
  },
  { rootMargin: "0px 0px -25% 0px" },
);
// The place crossing the middle of the screen is the current one in the navigation.
const places = $$<HTMLAnchorElement>(".place");
const current = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      for (const a of places) {
        if (a.hash === `#${target.id}`) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      }
    }
  },
  { rootMargin: "-50% 0px -50% 0px" },
);
sections.forEach((section) => {
  arriving.observe(section);
  current.observe(section);
});

// ---- Skills: inspect sheet ----
const sheet = $<HTMLDialogElement>("#inspect")!;
$$("[data-inspect]").forEach((slot) =>
  slot.addEventListener("click", () => {
    const used: string[] = JSON.parse(slot.dataset.used!);
    $("#inspect-category")!.textContent = slot.dataset.category!;
    $(".inspect-item", sheet)!.replaceChildren(...slot.cloneNode(true).childNodes);
    $(".inspect-used", sheet)!.replaceChildren(
      ...(used.length ? used : ["Not named in a project or job here yet."]).map((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        return item;
      }),
    );
    sheet.showModal();
    find(slot);
  }),
);
// A click on the dialog itself, not its content, is a click on the backdrop.
sheet.addEventListener("click", (e) => {
  const box = sheet.getBoundingClientRect();
  const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
  if (e.target === sheet && !inside) sheet.close();
});

// ---- Quests ----
$$("details[data-loot]").forEach((quest) => $("summary", quest)!.addEventListener("click", () => find(quest)));

// ---- World map ----
const map = $(".map");
const stops = $$<HTMLButtonElement>("[data-stop]");
const panels = $$("[data-panel]");
const steps = $$<HTMLButtonElement>("[data-walk]");
let here = stops.length - 1;

function walkTo(index: number, focus = false) {
  if (!map || !stops[index]) return;
  map.dataset.facing = index < here ? "left" : "right";
  const left = stops[here];
  here = index;
  stops.forEach((stop, i) => {
    stop.toggleAttribute("data-active", i === index);
    stop.setAttribute("aria-selected", String(i === index));
    stop.tabIndex = i === index ? 0 : -1;
    panels[i].toggleAttribute("data-active", i === index);
  });
  for (const axis of ["--x", "--y"]) map.style.setProperty(axis, stops[index].style.getPropertyValue(axis));
  steps.forEach((step) => (step.disabled = !stops[index + Number(step.dataset.walk)]));
  if (focus) stops[index].focus({ preventScroll: true });
  stops[index].scrollIntoView({ block: "nearest", inline: "center" });
  find(stops[index], left); // the starting stop counts too, once you walk away from it
}

stops.forEach((stop, i) => {
  stop.addEventListener("click", () => walkTo(i));
  stop.addEventListener("keydown", (e) => {
    const target = { ArrowLeft: here - 1, ArrowRight: here + 1, Home: 0, End: stops.length - 1 }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    walkTo(target, true);
  });
});
// A long road scrolls sideways, and it starts at the newest stop.
$(".map-scroll")?.scrollTo({ left: map!.scrollWidth });
steps.forEach((step) => {
  step.disabled = !stops[here + Number(step.dataset.walk)];
  step.addEventListener("click", () => walkTo(here + Number(step.dataset.walk)));
});

// ---- Day and night ----
const theme = $("#theme-toggle")!;
const root = document.documentElement;
theme.setAttribute("aria-pressed", String(root.classList.contains("day")));
theme.addEventListener("click", () => {
  const day = root.classList.toggle("day");
  theme.setAttribute("aria-pressed", String(day));
  save("world", day ? "day" : "night");
});

// ---- Letter ----
const form = $<HTMLFormElement>("#contact-form")!;
const status = $("#form-status")!;
form.addEventListener("submit", async (e) => {
  const action = form.getAttribute("action");
  if (!action || action === "#") return;
  e.preventDefault();
  const button = $<HTMLButtonElement>("button", form)!;
  button.disabled = true;
  let ok = false;
  try {
    ok = (await fetch(action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })).ok;
  } catch {}
  button.disabled = false;
  status.dataset.ok = String(ok);
  status.textContent = ok
    ? "Letter delivered! I'll get back to you soon."
    : "The letter didn't go through. Please try again or email me directly.";
  if (ok) form.reset();
});
