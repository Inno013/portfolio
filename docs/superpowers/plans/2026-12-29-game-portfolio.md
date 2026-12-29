# Request Run Implementation Plan

> **For agentic workers:** executed through Orca: Claude Code implements and coordinates, one Antigravity
> worker does the visual layer, a second, fresh Antigravity worker reviews. Follow superpowers:executing-plans
> for tracking and superpowers:test-driven-development for logic.

**Goal:** Turn the portfolio into a 2D pixel RPG page fed by the same Notion data.

**Architecture:** Astro renders all content to static HTML. Pure functions derive game data from Notion types.
One client script adds progress, the inspect sheet and map movement on top of readable markup.

**Tech Stack:** Astro 5, Tailwind CSS 4, TypeScript, simple-icons, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-29-game-portfolio-design.md`

## Global Constraints

Everything under "Constraints" and "Anti-goals" in the spec. Site copy stays in English.

## Review Focus

1. A Notion list is empty (no projects, skills or education): that screen says so, nothing crashes.
2. `localStorage` is blocked: the page works, progress just isn't saved.
3. A date is missing on an experience: the stop is still listed, first on the path.
4. JavaScript is off: every skill, quest and journey stop is readable.
5. Content changes in Notion after a visitor saved progress: stale finds don't push progress past 100%.

## Task 1: Game data (Claude)

**Files:** create `src/lib/game.ts`, `src/lib/game.test.ts`; modify `src/lib/skillIcons.ts`,
`src/lib/notion.ts`, `src/types/index.ts`, `package.json` (`"test": "node --test src/lib/*.test.ts"`).

**Produces:**
- `categoryStats(skills: Skill[]): { category: string; level: number; skills: Skill[] }[]`: rounded average,
  categories in alphabetical order as today.
- `journey(experiences: Experience[], education: Education[]): Stop[]`, oldest first, missing dates first, where
  `Stop = { id; kind: "work" | "study"; title; place; tag; start; end; description; isCurrent }`.
- `mentions(text: string, skill: string): boolean` in `skillIcons.ts`: "Golang" matches "Go"; "Java" does not
  match "JavaScript"; lowercase words such as "go" or "next" never match.
- `progress(found: string[], all: string[]): { found: number; total: number; percent: number }`, ignores unknown ids.
- `Project.status?: string`, read from the Notion `Status` property (type `status`).

- [x] Tests for the behaviours above, seen failing, then implemented and passing; commit.

## Task 2: Markup and behaviour (Claude)

**Files:** rewrite `Header.astro`, `HeroSection.astro`, `sections/*.astro`, `Layout.astro`, `index.astro`;
create `src/scripts/run.ts`.

**Produces (hooks the visual layer must keep):** the five section ids; `data-loot="<id>"`; `data-inspect`;
`#inspect` dialog; `data-stop` / `data-panel` on the map; `#toast`; `#hud-progress`. Also `PixelArt.astro`,
which draws a text grid from `src/lib/sprites.ts` as inline SVG.

- [ ] Every screen renders from real data and from fallback data; build passes; commit.

## Task 3: Visual layer (Antigravity worker 1)

**Files:** `src/styles/global.css`, `src/lib/sprites.ts`, `public/fonts/`, class names and decorative markup in the components, art in `public/` or
inline SVG. No changes to data, ids, `data-*`, copy that states facts, or `src/lib/game.ts`,
`notion.ts`, `skillIcons.ts`, `src/scripts/run.ts`.

- [ ] Checked at 320, 390, 768 and 1280 px in both themes.

## Task 4: Verification and docs (Claude)

- [ ] Real-data build, no-JS check, empty-data check, budgets, keyboard pass, README and NOTION_SETUP updated.

## Task 5: Review (Antigravity worker 2, fresh, read-only)

- [ ] Findings reported with file, line and severity. Claude verifies and fixes the real ones.

## Task 6: Pull request (Claude)

- [ ] Push `feat/game-portfolio`, open the pull request against `main`, do not merge.
