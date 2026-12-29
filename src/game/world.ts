/** The road, laid out from the content. Distances are in game pixels, x to the right, y up from the road. */
export interface Content {
  groups: { name: string; skills: string[] }[];
  projects: { id: string; label: string }[];
  milestones: { id: string; label: string; kind: "study" | "work" }[];
}

export interface Stop {
  id: string;
  x: number;
  label: string;
  kind: "home" | "project" | "study" | "work" | "post";
}

export interface World {
  width: number;
  /** Where each of the five steps begins. */
  steps: number[];
  stops: Stop[];
  tokens: { x: number; y: number; skill: string; group: number }[];
  gates: { x: number; label: string }[];
  bugs: { x: number; range: number }[];
  coffees: { x: number; y: number }[];
}

export const LOW = 12;
export const HIGH = 46;

export function buildWorld({ groups, projects, milestones }: Content): World {
  const world: World = { width: 0, steps: [], stops: [], tokens: [], gates: [], bugs: [], coffees: [] };

  // 1 Home: meet the courier, then a cup in the air to try the jump on.
  world.steps.push(50);
  world.stops.push({ id: "home", kind: "home", label: "Home", x: 170 });
  world.coffees.push({ x: 300, y: HIGH });
  let x = 370;

  // 2 Skill Road: tokens low and high in turn, one gate per category.
  world.steps.push(x);
  groups.forEach((group, g) => {
    x += g ? 140 : 80; // room for a bug behind the gate
    group.skills.forEach((skill, i) => {
      world.tokens.push({ x, y: i % 2 ? HIGH : LOW, skill, group: g });
      x += 62;
    });
    x += 40;
    world.gates.push({ x, label: group.name });
    if (g % 2 === 0) world.bugs.push({ x: x + 85, range: 16 });
  });
  x += 130;

  // 3 Project City: a parcel for every building, with a bug on the way.
  world.steps.push(x);
  x += 170;
  projects.forEach(({ id, label }) => {
    world.stops.push({ id, label, kind: "project", x });
    world.bugs.push({ x: x + 120, range: 26 });
    x += 240;
  });
  world.coffees.push({ x: x - 40, y: HIGH });
  x += 60;

  // 4 Career Pass: milestones, oldest first.
  world.steps.push(x);
  x += 150;
  milestones.forEach(({ id, label, kind }, i) => {
    world.stops.push({ id, label, kind, x });
    if (i % 2) world.bugs.push({ x: x + 90, range: 22 });
    x += 190;
  });

  // 5 Post Office.
  world.steps.push(x);
  world.stops.push({ id: "post", kind: "post", label: "Post Office", x: x + 200 });
  world.width = x + 320;
  return world;
}
