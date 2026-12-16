import { pages } from "quartzdocs";
import { posts } from "../../lib/blog";
import { SITE } from "../../lib/site";

export const prerender = true;

/** Every page: the docs from the quartzdocs index, the landing pages, the showcase and the blog. */
export function GET() {
  const url = (path: string, lastmod?: string) =>
    `  <url>\n    <loc>${SITE}${path}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}  </url>`;
  const urls = [
    url("/"),
    url("/icons"),
    url("/showcase"),
    url("/docs/components"),
    ...pages.map((p) => url(p.url)),
    url("/blog", posts[0]?.frontmatter.date),
    ...posts.map((p) => url(p.href, p.frontmatter.updated ?? p.frontmatter.date)),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
