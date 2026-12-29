# Portfolio

A personal portfolio you can **play**: drive a courier on a scooter through a 2D pixel kingdom and meet the skills, projects and career on the road. Built with **Astro**, powered by **Notion** as a CMS, and deployed to **Vercel**.

## ✨ Features

- **A small game in five steps**: Home, Skill Road (a boom gate per category), Project City (deliver a parcel to every building), Career Pass, Post Office
- **Nobody gets stuck**: no lives, missed skills fly to you at the gate, and the step bar is fast travel
- **Keyboard and touch**: arrows or A/D to drive, up or space to jump, E to open a place again, on-screen buttons on phones
- **Read view**: the same content as a normal page for people in a hurry, search engines, screen readers and browsers without JavaScript. Links such as `/#portfolio` open it directly
- **Notion CMS**: all content comes from Notion databases at build time, project pictures included
- **Night and day**: night by default, the choice is remembered
- **Light**: no game library, and the game script only loads when someone presses start
- **Contact form**: powered by [Formspree](https://formspree.io)

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| [Astro 5](https://astro.build) | Static site framework |
| [Tailwind CSS v4](https://tailwindcss.com) | Styling |
| [Notion API v2](https://developers.notion.com) | Content management |
| [Vercel](https://vercel.com) | Hosting & deployment |
| [Formspree](https://formspree.io) | Contact form backend |

## 🚀 Project Structure

```text
/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.astro           # Name, theme toggle, the five steps
│   │   ├── HeroSection.astro      # Title screen and introduction
│   │   ├── Game.astro             # Canvas, messages, touch buttons, text window
│   │   ├── PixelArt.astro         # Draws a sprite as inline SVG
│   │   ├── SocialLinks.astro
│   │   └── sections/              # The read view, which is also where the game gets its content
│   ├── game/
│   │   ├── world.ts           # Lays out the road from the content
│   │   ├── sim.ts             # Rules and physics, no browser needed
│   │   ├── draw.ts            # Draws the world on the canvas
│   │   └── main.ts            # Loop, input, text windows, fast travel
│   ├── layouts/
│   │   └── Layout.astro
│   ├── lib/
│   │   ├── game.ts            # Skills by category, career in order
│   │   ├── images.ts          # Copies project pictures into the site while building
│   │   ├── notion.ts          # Notion API fetch functions
│   │   ├── skillIcons.ts      # Skill icons, and which text mentions a skill
│   │   └── sprites.ts         # Pixel art as text grids
│   ├── pages/
│   │   └── index.astro
│   ├── scripts/
│   │   └── site.ts            # Theme, contact form, loads the game on demand
│   ├── styles/
│   │   └── global.css
│   └── types/
│       └── index.ts           # TypeScript interfaces
├── .env.example
├── NOTION_SETUP.md            # Notion database setup guide
├── astro.config.mjs
└── package.json
```

## ⚙️ Setup

### 1. Install dependencies

```sh
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your credentials:

```sh
cp .env.example .env
```

```env
NOTION_API_KEY=your_notion_integration_token
NOTION_PROFILE_DB_ID=your_profile_database_id
NOTION_SKILLS_DB_ID=your_skills_database_id
NOTION_PROJECTS_DB_ID=your_projects_database_id
NOTION_EXPERIENCE_DB_ID=your_experience_database_id
NOTION_EDUCATION_DB_ID=your_education_database_id
FORMSPREE_ID=your_formspree_form_id
```

See **[NOTION_SETUP.md](./NOTION_SETUP.md)** for a full guide on creating and structuring the Notion databases.

### 3. Run development server

```sh
npm run dev
# → http://localhost:4321
```

## 🧞 Commands

| Command           | Action                                      |
| :---------------- | :------------------------------------------ |
| `npm run dev`     | Start local dev server at `localhost:4321`  |
| `npm run build`   | Build production site to `./dist/`          |
| `npm run preview` | Preview production build locally            |
| `npm test`        | Test the game rules and data (Node 22.18+)  |

## 🚢 Deployment

This project is configured for **Vercel** deployment with the `@astrojs/vercel` adapter.

1. Push the repository to GitHub
2. Import the project on [Vercel](https://vercel.com)
3. Add all environment variables from `.env` in the Vercel dashboard
4. Deploy — Vercel will automatically build on every push

### Auto-rebuild on Notion update (optional)

Create a Vercel Deploy Hook and trigger it via a Notion automation or webhook to rebuild the site whenever content changes in Notion.
