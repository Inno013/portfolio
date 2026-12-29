# Request Run: a playable pixel road trip

## Intent

The portfolio **is** a small 2D pixel RPG. The visitor drives a courier on a delivery scooter through a side-scrolling
kingdom, step by step, and meets the owner's skills, projects and career on the road. It has to be fun for a few
minutes, and the message has to land: *a backend engineer who builds systems and delivers them*.

Owner's direction (2026-12-29): a full game with a character you can move, real steps, something like driving through
skill gates; people must enjoy it and get the message; no skill scores; projects can carry pictures or a prototype.

## The trip

| Step | Place | What you do | What it tells | Notion source |
| --- | --- | --- | --- | --- |
| 1 | Home | Meet the courier, learn to drive and jump | Who he is | Profile |
| 2 | Skill Road | Collect skill tokens. Each category ends at a **boom gate** that lifts when you arrive and reads out the category | What he works with, and where he used it | Skills, with use found in project and job texts |
| 3 | Project City | Deliver a parcel to each building. Its panel shows pictures, story, gear and prototype link | What he built | Projects |
| 4 | Career Pass | Pass a milestone for each study and job, oldest first | How he got here | Education, Experience |
| 5 | Post Office | Hand in the letter: `200 OK`, trip time, contact form | How to reach him | Profile, Formspree |

## Rules of play

- Move left and right, jump, and one action button. Keyboard, or on-screen buttons on touch devices.
- **Nobody gets stuck and nothing is lost.** No lives, no game over. Tokens missed on the way fly to you at the gate.
- Little bugs crawl on the road. Landing on one squashes it, driving into one bounces you back a little. Coffee gives a
  short boost. Collecting a whole category before its gate earns a "Perfect gate" cheer.
- At every project, milestone and the post office the scooter stops by itself the first time and an RPG text window opens.
  One key or tap continues. Driving back and pressing the action button opens it again.
- The step list in the top bar is also fast travel, so someone in a hurry can jump to Projects or Contact.
- Progress in the trip is kept for the visit and offered as "Continue" on the title screen.
- A step gets its tick when it was driven, not when fast travel skipped it. Only a complete trip ends with "200 OK".
- The skill counter opens the bag: every collected and missing skill with where it was used. "Read" in the header leads
  to the normal page at any time.

## For people who don't play

The title screen offers **Start the trip**, **Read without playing** and **Download CV**. The read view is the same
content as normal HTML. It is also what search engines, screen readers and visitors without JavaScript get, and links
such as `#portfolio` open it directly.

## Content rules

- Content comes only from the Notion "Portofolio CMS" at build time. Notion itself is not changed.
- Skill levels are not shown anywhere. Evidence replaces scores: "used in SIMARA-PPG".
- Nothing invented: every fact shown comes from Notion.
- Project pictures: all files in the existing `Image` column plus `Image URL`. They are downloaded and resized when the
  site is built, because Notion's file links expire after an hour. A picture that can't be fetched is skipped with a
  warning and never breaks the build. Without a picture the building shows a drawn blueprint.
- Prototype: the existing `Live URL` column, opened in a new tab.

## Look

2D pixel RPG with its own identity. Night (default) and day palettes. Sprites are text grids, drawn to canvas in the game
and as inline SVG elsewhere. Pixel font for headings and labels, plain font for paragraphs. No characters, art, names or
sounds from an existing game.

## Approaches

1. **Small own canvas engine, dialogs in HTML (chosen).** About 15 KB of script, loaded only when someone presses start.
   Text windows are real HTML, so they are readable, scrollable and accessible.
2. A game library such as Phaser. Faster to start, but adds several hundred KB for features this trip doesn't need.
3. The earlier page dressed as game screens. Built first, but the owner wants to really play.

## Constraints

- Work on `feat/game-portfolio`. Never push to `main`: it deploys the public site. Merge waits for the owner.
- No new dependency. Title screen usable before the game script loads. Game script under 20 KB gzip.
- Smooth on a phone, in portrait and landscape. No page scrolling or zooming by accident while playing.
- Touch targets at least 44 px, contrast at least 4.5:1, visible focus. With reduced motion: no parallax, shake or particles.
- The game pauses when the tab is hidden or a window is open.

## Not included

Sound, enemies that hurt, several characters, leaderboards, embedding prototypes inside the game, new Notion columns.
