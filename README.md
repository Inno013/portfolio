# Portfolio

A personal portfolio that plays like a small **2D pixel RPG**, built with **Astro**, powered by **Notion** as a CMS, and deployed to **Vercel**.

## ✨ Features

- **Notion CMS**: all content (profile, skills, projects, career, education) comes from Notion databases at build time
- **RPG screens**: character sheet, armory (skills), quest board (projects), world map (career and education), post office (contact)
- **Exploration progress**: opening items fills the bar in the top bar, saved in `localStorage`. Nothing is locked
- **Night and day**: night by default, the choice is remembered
- **Contact form**: powered by [Formspree](https://formspree.io)
- **Static and light**: pre-rendered HTML, one small script, readable without JavaScript
- **Phone first**: bottom tab bar, large touch targets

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
│   │   ├── Header.astro           # Top bar with progress, section navigation
│   │   ├── HeroSection.astro      # Character sheet
│   │   ├── PixelArt.astro         # Draws a sprite as inline SVG
│   │   ├── SocialLinks.astro
│   │   ├── StatBar.astro
│   │   └── sections/
│   │       ├── SkillsSection.astro
│   │       ├── ProjectsSection.astro
│   │       ├── CareerEducationSection.astro
│   │       └── ContactSection.astro
│   ├── layouts/
│   │   └── Layout.astro
│   ├── lib/
│   │   ├── game.ts            # Stats, journey order and progress
│   │   ├── notion.ts          # Notion API fetch functions
│   │   ├── skillIcons.ts      # Skill icons, and which text mentions a skill
│   │   └── sprites.ts         # Pixel art as text grids
│   ├── pages/
│   │   └── index.astro
│   ├── scripts/
│   │   └── run.ts             # Progress, inspect sheet, map, theme, contact form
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
| `npm test`        | Test the game data functions (Node 22.18+)  |

## 🚢 Deployment

This project is configured for **Vercel** deployment with the `@astrojs/vercel` adapter.

1. Push the repository to GitHub
2. Import the project on [Vercel](https://vercel.com)
3. Add all environment variables from `.env` in the Vercel dashboard
4. Deploy — Vercel will automatically build on every push

### Auto-rebuild on Notion update (optional)

Create a Vercel Deploy Hook and trigger it via a Notion automation or webhook to rebuild the site whenever content changes in Notion.
