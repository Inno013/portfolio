# Request Run Implementation Plan

> **For agentic workers:** executed through Orca: Claude Code implements and coordinates, one Antigravity
> worker does the visual layer, a second, fresh Antigravity worker reviews. Follow superpowers:executing-plans
> for tracking and superpowers:test-driven-development for logic.

**Goal:** Turn the portfolio into a playable 2D pixel road trip fed by the same Notion data.

**Architecture:** Astro renders all content as HTML (the read view). The game builds its level from a small JSON block
in the page, runs a pure simulation in fixed steps, draws it on a canvas, and shows the HTML content in dialogs.

**Tech Stack:** Astro 5, Tailwind CSS 4, TypeScript, Canvas 2D, simple-icons, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-29-game-portfolio-design.md`

## Global Constraints

Everything under "Constraints", "Content rules" and "Not included" in the spec. Site copy stays in English.

## Review Focus

1. A Notion list is empty: that step is short but passable, and the trip still ends at the post office.
2. Fast travel back and forth, or skipping steps: no gate, stop or token gets into a state that blocks the road.
3. The tab is hidden, or the phone rotates, in mid-jump: the game pauses and continues without a jump in time.
4. A finger slides off a button or a second finger lands: no direction stays stuck.
5. A project picture is missing, broken, very tall or slow: the build passes and the dialog stays usable.

## Tasks

- [x] **1 Game data (Claude).** `journey`, `mentions`, `Project.status`.
- [x] **2 First visual layer (Antigravity).** Palettes, window frames, font, courier. The page-only screens are replaced.
- [ ] **3 Content (Claude).** Remove skill levels. `Project.images: string[]`, `projectImages()` for build-time pictures.
- [ ] **4 Simulation (Claude, test first).** `src/game/world.ts`: `buildWorld(content): World`. `src/game/sim.ts`:
      `step(world, state, input, dt): GameEvent[]`. No DOM, no canvas.
- [ ] **5 Shell (Claude).** `src/game/main.ts` (loop, input, dialogs, fast travel), `src/game/draw.ts`, title screen, read view.
- [ ] **6 Art and interface (Antigravity).** Sprites named in `src/lib/sprites.ts`, scenery, title screen, HUD, touch
      buttons, text windows, read view styling.
- [ ] **7 Verification (Claude).** A scripted full play-through on phone and desktop sizes, frame time, budgets, docs.
- [ ] **8 Review (fresh Antigravity, read-only)**, then fixes by Claude.
- [ ] **9 Pull request (Claude).** Push the branch, open it against `main`, do not merge.
