import type { APIRoute } from "astro";
import { BLOG_DESCRIPTION, BLOG_TITLE, posts } from "@/lib/blog";
import { SITE } from "@/lib/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 feed of every post, newest first. */
export const GET: APIRoute = () => {
  const items = posts
    .map((p) => {
      const url = `${SITE}${p.href}`;
      return `    <item>
      <title>${esc(p.frontmatter.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${esc(p.frontmatter.description)}</description>
      <pubDate>${new Date(`${p.frontmatter.date}T00:00:00Z`).toUTCString()}</pubDate>
${(p.frontmatter.tags ?? []).map((t) => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(BLOG_TITLE)}</title>
    <link>${SITE}/blog/</link>
    <description>${esc(BLOG_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${SITE}/blog/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
