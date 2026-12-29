import type { Education, Experience, Skill } from "../types/index";

export interface Milestone {
  id: string;
  kind: "work" | "study";
  title: string;
  place: string;
  tag: string;
  start: string;
  end: string;
  description: string;
  isCurrent: boolean;
}

/** Skills per category, categories in alphabetical order. */
export function byCategory(skills: Skill[]) {
  return [...new Set(skills.map((s) => s.category))]
    .sort()
    .map((category) => ({ category, skills: skills.filter((s) => s.category === category) }));
}

/** Work and study as one path, oldest first. Stops without a date come first. */
export function journey(experiences: Experience[], education: Education[]): Milestone[] {
  const stops: Milestone[] = [
    ...education.map((e) => ({
      id: e.id,
      kind: "study" as const,
      title: [e.degree, e.field].filter(Boolean).join(", "),
      place: e.institution,
      tag: e.gpa ? `GPA ${e.gpa}` : "",
      start: e.startDate,
      end: e.endDate,
      description: e.description,
      isCurrent: e.endDate === "Present",
    })),
    ...experiences.map((e) => ({
      id: e.id,
      kind: "work" as const,
      title: e.role,
      place: e.company,
      tag: e.type,
      start: e.startDate,
      end: e.endDate,
      description: e.description,
      isCurrent: e.isCurrent,
    })),
  ];
  const time = (stop: Milestone) => Date.parse(stop.start) || 0;
  return stops.sort((a, b) => time(a) - time(b));
}
