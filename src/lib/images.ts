import { getImage, inferRemoteSize } from "astro:assets";

const MAX_WIDTH = 960;

/**
 * Copies remote pictures into the site, resized. Notion's file links expire after an hour, so they can't be linked.
 * A picture that can't be read is left out with a warning, so it never breaks the build.
 */
export async function localImages(urls: string[]) {
  const images = await Promise.all(
    urls.map(async (src) => {
      try {
        const size = await inferRemoteSize(src);
        const width = Math.min(MAX_WIDTH, size.width);
        const height = Math.round((size.height * width) / size.width);
        return { src: (await getImage({ src, width, height, format: "webp" })).src, width, height };
      } catch (err) {
        console.warn(`[images] skipped ${src.split("?")[0]}:`, err instanceof Error ? err.message : err);
        return null;
      }
    }),
  );
  return images.filter((image) => image !== null);
}
