# Request Run: a 2D pixel RPG portfolio

## Intent

Looking through the portfolio should feel like playing a **2D pixel RPG**, while a recruiter in a hurry still
finds every fact within one scroll. The owner is a backend engineer, so the hero is a **courier who carries
requests through a pixel kingdom of services**. The visitor plays as him: each section is a place in that
kingdom, exploring fills a progress bar, and finishing the route returns `200 OK`.

## Goals

- Skills, projects, experience, education and contact are all shown as game screens.
- Content still comes only from the Notion "Portofolio CMS" at build time. Notion itself is not changed.
- Fast and comfortable on a phone: static HTML, one small script, thumb-reachable navigation.
- Original: no characters, names, art, layouts or sounds from an existing game.

## Non-goals

Game engine or canvas, sound, accounts, leaderboards, a second language, new CMS fields.

## Anti-goals

- Hiding content behind play. Nothing is locked, and everything is readable without JavaScript.
- Invented facts. Every number or badge is computed from Notion data.

## Look

- 2D pixel RPG: framed windows, tile terrain, pixel icons and one original hero sprite, a courier with a satchel.
- Sprites are small text grids drawn as inline SVG at build time, so there are no image downloads.
- Pixel font for headings, labels and numbers only. Paragraphs use a plain readable font.
- Two moods of the same world: **night** (default, dark) and **day** (light).

## The screens

| Stop | Anchor (kept) | Screen | Data |
| --- | --- | --- | --- |
| 1 Hero | `#hero-section` | Character sheet: portrait, name, role as class, bio, stat bars | Profile, plus the average skill level per category |
| 2 Armory | `#skill` | Inventory slots by category, each with icon, level and a segmented bar. Tapping a slot opens an inspect sheet that lists where the skill was used | Skills, matched against project and experience text |
| 3 Quest board | `#portfolio` | Quest log of expandable cards with status, gear used, links | Projects |
| 4 World map | `#about` | Overworld path from first stop to now. An avatar walks between stops by tap, arrows or prev/next | Experience and Education, oldest to newest, starting at the newest |
| 5 Post office | `#contact` | Send a letter: message form and links | Profile, Formspree |

- **HUD:** slim top bar with progress and theme toggle. Navigation is a bottom tab bar on phones and sits in
  the top bar on wider screens.
- **Progress:** one find per stop visited, skill category inspected, quest opened and journey stop reached.
  Saved in `localStorage`. At 100% a `200 OK` message appears once and points to Contact.
- **Theme:** dark by default as the README states, with a working light mode. Today the two scripts disagree
  and the page flashes from black to light green; this is fixed by having one script own it.

## Approaches

1. **One scrolling page with game screens (chosen).** Fast, indexable, works without JavaScript, keeps anchors.
2. Canvas world to walk around in. Most game-like, but heavy, poor on phones and unreadable to search engines.
3. Separate full-screen menus. Looks like a game menu, but hides content behind taps and breaks existing links.

The owner delegated the concept choice; approval happens on the pull request.

## Constraints

- Work on `feat/game-portfolio`. Never push to `main`: it deploys the public site.
- No new runtime dependency. Page script under 10 KB gzip, CSS under 15 KB gzip.
- Touch targets at least 44 px, no sideways scroll at 320 px, body text contrast at least 4.5:1,
  visible focus, `prefers-reduced-motion` respected.
