import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import type { MarkdownHeading } from "astro";

export type PostFrontmatter = {
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  updated?: string;
  tags?: string[];
  author?: string;
  /** Shown above the title, e.g. "Comparisons". */
  category?: string;
  /** Questions and answers, rendered at the end of the post and as FAQPage structured data. */
  faq?: { q: string; a: string }[];
  /** Leads the index when posts share a date. */
  featured?: boolean;
};
type PostModule = { frontmatter: PostFrontmatter; getHeadings: () => MarkdownHeading[]; default: AstroComponentFactory };

const modules = import.meta.glob<PostModule>("../content/blog/*.mdx", { eager: true });
const raw = import.meta.glob<string>("../content/blog/*.mdx", { eager: true, query: "?raw", import: "default" });

export type Post = PostModule & { slug: string; href: string; minutes: number };

export const BLOG_HREF = "/blog/";
export const BLOG_TITLE = "AshlarUI Blog";
export const BLOG_DESCRIPTION =
  "Notes on building dense, calm, accessible interfaces with SolidJS 2: design decisions, theming, accessibility and releases.";

/** Reading time at ~220 words a minute, ignoring imports and code fences. */
function minutes(src: string) {
  const body = src.replace(/^---[\s\S]*?---/, "").replace(/```[\s\S]*?```/g, "").replace(/^import .*$/gm, "");
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
}

/** Posts in content/blog/*.mdx, newest first. */
export const posts: Post[] = Object.entries(modules)
  .map(([path, mod]) => {
    const slug = path.split("/").pop()!.replace(/\.mdx$/, "");
    return { ...mod, slug, href: `/blog/${slug}/`, minutes: minutes(raw[path] ?? "") };
  })
  .sort(
    (a, b) =>
      b.frontmatter.date.localeCompare(a.frontmatter.date) ||
      Number(!!b.frontmatter.featured) - Number(!!a.frontmatter.featured) ||
      a.slug.localeCompare(b.slug),
  );

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
