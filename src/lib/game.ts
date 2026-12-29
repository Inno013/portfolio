import type { Education, Experience, Skill } from "../types/index";

export interface Stop {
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

/** Skills grouped by category, with the average level as the category's stat. */
export function categoryStats(skills: Skill[]) {
  return [...new Set(skills.map((s) => s.category))].sort().map((category) => {
    const members = skills.filter((s) => s.category === category);
    const average = members.reduce((sum, s) => sum + s.level, 0) / members.length;
    return { category, level: Math.min(100, Math.max(0, Math.round(average))), skills: members };
  });
}

/** Work and study as one path, oldest first. Stops without a date come first. */
export function journey(experiences: Experience[], education: Education[]): Stop[] {
  const stops: Stop[] = [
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
  const time = (stop: Stop) => Date.parse(stop.start) || 0;
  return stops.sort((a, b) => time(a) - time(b));
}

/** Share of the page explored. Saved finds that are no longer on the page don't count. */
export function progress(found: string[], all: string[]) {
  const total = new Set(all).size;
  const count = [...new Set(all)].filter((id) => found.includes(id)).length;
  return { found: count, total, percent: total ? Math.round((count / total) * 100) : 0 };
}
