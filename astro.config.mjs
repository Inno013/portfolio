// @ts-check
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
// @ts-ignore – no types bundled with tw-animate-css
import twAnimateCss from "tw-animate-css";

// https://astro.build/config
export default defineConfig({
  output: "static",
  adapter: vercel({
    webAnalytics: { enabled: true },
  }),
  // Project pictures come from Notion, whose hosts vary. They are only fetched while building.
  image: { remotePatterns: [{ protocol: "https" }] },
  vite: {
    plugins: [tailwindcss(), twAnimateCss],
  },
});
