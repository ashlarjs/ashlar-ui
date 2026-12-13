import { slug } from "./slug";
import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import type { MarkdownHeading } from "astro";

export type GuideFrontmatter = { title: string; description: string; order: number; keywords?: string };
type GuideModule = { frontmatter: GuideFrontmatter; getHeadings: () => MarkdownHeading[]; default: AstroComponentFactory };

const modules = import.meta.glob<GuideModule>("../content/guides/*.mdx", { eager: true });
const raw = import.meta.glob<string>("../content/guides/*.mdx", { eager: true, query: "?raw", import: "default" });

export type Guide = GuideModule & { slug: string; href: string; source: string };

/** Guide pages (content/guides/*.mdx) in sidebar order. `index` is /docs/. */
export const guides: Guide[] = Object.entries(modules)
  .map(([path, mod]) => {
    const slug = path.split("/").pop()!.replace(/\.mdx$/, "");
    return { ...mod, slug, href: slug === "index" ? "/docs/" : `/docs/${slug}/`, source: raw[path] ?? "" };
  })
  .sort((a, b) => a.frontmatter.order - b.frontmatter.order);

export function getGuide(slug: string) {
  return guides.find((g) => g.slug === slug);
}

/**
 * The outline of a guide in reading order: `##` / `###` headings and `<Step title>` steps
 * (steps render through a component, so Astro's getHeadings() can't see them).
 */
export function outline(guide: Guide): { depth: number; slug: string; text: string }[] {
  const out: { depth: number; slug: string; text: string }[] = [];
  // Astro disambiguates repeated headings and preserves spaces around punctuation in IDs.
  const headings = guide.getHeadings().filter((h) => h.depth === 2 || h.depth === 3);
  let index = 0;
  let fenced = false;
  for (const line of guide.source.split("\n")) {
    if (line.trim().startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const h = line.match(/^(#{2,3}) (.+)$/);
    const step = line.match(/<Step title="([^"]+)">/);
    if (h) out.push(headings[index++] ?? { depth: h[1]!.length, slug: slug(h[2]!), text: h[2]!.trim() });
    else if (step) out.push({ depth: 2, slug: slug(step[1]!), text: step[1]! });
  }
  return out;
}
