import type { APIRoute } from "astro";
import { getItem, getItems } from "@/lib/docs";
import { docFor } from "@/lib/doc-content";
import { guides } from "@/lib/guides";
import { componentMarkdown, mdxToMarkdown } from "@/lib/markdown";
import { demoPath, exampleSource } from "@/lib/source";

/** Markdown twin of every docs page: /docs/<page>.md (the introduction is /docs/index.md). */

export function getStaticPaths() {
  return [...guides.map((g) => ({ params: { page: g.slug } })), ...getItems().map((i) => ({ params: { page: i.name } }))];
}

export const GET: APIRoute = ({ params }) => {
  const guide = guides.find((g) => g.slug === params.page);
  let body: string;
  if (guide) {
    body = mdxToMarkdown(guide.source, guide.frontmatter.title, guide.frontmatter.description);
  } else {
    const item = getItem(params.page!)!;
    const doc = docFor(item.name);
    // A Pro item's twin keeps the summary, API and notes but no source.
    const sources = item.meta?.pro ? [] : [
      { title: "Default", source: exampleSource(demoPath(item.name)) },
      ...(doc?.examples ?? []).map((ex) => ({ title: ex.title, source: exampleSource(demoPath(item.name, ex.id)) })),
    ];
    body = componentMarkdown(item, doc, sources);
  }
  return new Response(body, { headers: { "content-type": "text/markdown; charset=utf-8" } });
};
