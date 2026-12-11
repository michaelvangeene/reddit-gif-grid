export type ListingSource = "upvoted" | "saved";

export function listingUrl(source: ListingSource, user: string, limit: number, after: string | null = null): string {
  const url = new URL(`https://oauth.reddit.com/user/${encodeURIComponent(user)}/${source}`);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("raw_json", "1");
  if (after) url.searchParams.set("after", after);
  return url.href;
}

export function linkPosts<T extends { id: string; url: string }>(children: unknown): T[] {
  if (!Array.isArray(children)) throw new Error("Reddit gaf een ongeldige lijst terug.");
  return children.flatMap(child => {
    const post = child?.data;
    return child?.kind === "t3" && typeof post?.id === "string" && typeof post?.url === "string"
      ? [post as T] : [];
  });
}

export async function nextMediaPage<T>(
  fetchPage: (cursor: string | null) => Promise<{ items: T[]; after: string | null }>,
  cursor: string | null,
) {
  const seen = new Set([cursor]);
  while (true) {
    const page = await fetchPage(cursor);
    if (page.after && seen.has(page.after)) throw new Error("Reddit herhaalde een paginacursor.");
    if (page.items.length || !page.after) return page;
    seen.add(page.after);
    cursor = page.after;
  }
}
