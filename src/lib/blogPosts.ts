import fs from "fs";
import path from "path";
import matter from "gray-matter";

/**
 * Build-time reader for the notes' frontmatter.
 *
 * The notes deploy separately to blogs.tbritt.xyz, but their markdown lives in
 * this repo, so the portfolio can list recent notes without a network call.
 * This module is Node-only: import it from `getStaticProps`, never from a
 * component.
 */

const CONTENT_DIR = path.join(process.cwd(), "blog", "src", "content", "blog");
const NOTES_URL = "https://blogs.tbritt.xyz";

export type Note = {
  slug: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  tags: string[];
  /** Reading time in minutes at 220 words per minute, matching Notes. */
  minutes: number;
  href: string;
};

export function getNotes(limit = 8): Note[] {
  // The portfolio must still build if the notes are missing.
  if (!fs.existsSync(CONTENT_DIR)) return [];

  return fs
    .readdirSync(CONTENT_DIR)
    .filter((file) => /\.mdx?$/.test(file))
    .flatMap((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
      // Drafts are stripped from the notes' build; keep them off here too.
      if (data.draft || !data.title || !data.pubDate) return [];
      const slug = file.replace(/\.mdx?$/, "");
      const words = content.trim().split(/\s+/).filter(Boolean).length;
      return [
        {
          slug,
          title: String(data.title),
          date: new Date(data.pubDate).toISOString().slice(0, 10),
          tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
          minutes: Math.max(1, Math.round(words / 220)),
          href: `${NOTES_URL}/posts/${slug}/`,
        },
      ];
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
}
