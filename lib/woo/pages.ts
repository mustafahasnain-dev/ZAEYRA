import "server-only";
import { WP_API, publicGet } from "./client";
import { stripHtml } from "../format";

/** Editorial copy from wp/v2 pages. Returns null when the page does not exist so callers use fallback copy. */
export async function getPageText(slug: string): Promise<{ title: string; text: string } | null> {
  try {
    const pages = await publicGet<{ title: { rendered: string }; content: { rendered: string } }[]>(
      `${WP_API}/pages?slug=${encodeURIComponent(slug)}&_fields=title,content`, 3600);
    if (!pages[0]) return null;
    return { title: stripHtml(pages[0].title.rendered), text: stripHtml(pages[0].content.rendered) };
  } catch {
    return null;
  }
}
