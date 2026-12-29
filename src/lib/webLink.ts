/** A web address from Notion that is safe to link to, with or without "https://". Leaves out "javascript:" and the like. */
export function webLink(url?: string | null): string | undefined {
  if (!url) return undefined;
  const full = /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`;
  return /^https?:/i.test(full) ? full : undefined;
}
