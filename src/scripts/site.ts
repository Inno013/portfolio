// Everything outside the game: day and night, the current section, the contact form, and loading the game on demand.
export {};

const root = document.documentElement;

// ---- Game: loaded when someone starts it ----
async function route() {
  if (root.dataset.mode !== "play") return;
  try {
    (await import("../game/main")).enter();
  } catch (err) {
    console.error("[game] could not start:", err);
    location.hash = "#skill"; // the read view has the same content
  }
}
addEventListener("hashchange", route);
route();

// ---- Title: an unfinished trip goes on. The game forgets a trip once it is finished. ----
function offerTrip() {
  let going = false;
  try {
    going = JSON.parse(sessionStorage.getItem("trip") ?? "null")?.visited.length > 0;
  } catch {}
  document.getElementById("play")!.textContent = going ? "Continue the trip" : "Start the trip";
}
addEventListener("hashchange", offerTrip);
offerTrip();

// ---- Day and night ----
const theme = document.getElementById("theme-toggle")!;
theme.setAttribute("aria-pressed", String(root.classList.contains("day")));
theme.addEventListener("click", () => {
  const day = root.classList.toggle("day");
  theme.setAttribute("aria-pressed", String(day));
  try {
    localStorage.setItem("world", day ? "day" : "night");
  } catch {}
});

// ---- Read view: the section crossing the middle of the screen is the current one ----
const current = new IntersectionObserver(
  (entries) => {
    const section = entries.find((e) => e.isIntersecting)?.target;
    if (!section || root.dataset.mode !== "read") return;
    document.querySelectorAll<HTMLAnchorElement>(".place").forEach((a) => {
      if (a.hash === `#${section.id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  },
  { rootMargin: "-50% 0px -50% 0px" },
);
document.querySelectorAll("main > section").forEach((section) => current.observe(section));

// ---- Letter ----
const form = document.querySelector<HTMLFormElement>("#contact-form")!;
const status = document.getElementById("form-status")!;
form.addEventListener("submit", async (e) => {
  const action = form.getAttribute("action");
  if (!action || action === "#") return;
  e.preventDefault();
  const button = form.querySelector("button")!;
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
