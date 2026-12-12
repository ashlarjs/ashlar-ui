import type { APIRoute } from "astro";
import { getGroups } from "@/lib/docs";
import { guides } from "@/lib/guides";
import { posts } from "@/lib/blog";
import { SITE } from "@/lib/site";

/** llms.txt: what AshlarUI is, and a Markdown link for every docs page. */
export const GET: APIRoute = () => {
  const lines = [
    "# AshlarUI",
    "",
    "> Dense, calm, accessible UI components for SolidJS 2.0, themed by tokens and installed with the shadcn CLI.",
    "",
    "## Docs",
    "",
    ...guides.map((g) => `- [${g.frontmatter.title}](${SITE}/docs/${g.slug}.md): ${g.frontmatter.description}`),
    "",
    ...getGroups().flatMap((g) => [
      `## ${g.category}`,
      "",
      ...g.items.map((i) => `- [${i.title}](${SITE}/docs/${i.name}.md): ${i.description ?? ""}`),
      "",
    ]),
    "## Blog",
    "",
    ...posts.map((p) => `- [${p.frontmatter.title}](${SITE}${p.href}): ${p.frontmatter.description}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
};
