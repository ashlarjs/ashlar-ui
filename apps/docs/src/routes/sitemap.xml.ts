import { pages } from "quartzdocs";
import { posts } from "../../lib/blog";
import { localize, PREFIXED } from "../../lib/i18n";
import { SITE } from "../../lib/site";

export const prerender = true;

/**
 * Every page: the docs from the quartzdocs index, the landing pages, the showcase and the blog.
 * Pages that exist in every language are listed again under /zh-hant/ and /ja/; the showcase and
 * the blog are English only.
 */
export function GET() {
  const url = (path: string, lastmod?: string) =>
    `  <url>\n    <loc>${SITE}${path}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}  </url>`;
  const translated = ["/", "/icons", "/docs/components", ...pages.map((p) => p.url)];
  const urls = [
    ...translated.map((p) => url(p)),
    ...PREFIXED.flatMap((locale) => translated.map((p) => url(localize(p, locale)))),
    url("/showcase"),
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
