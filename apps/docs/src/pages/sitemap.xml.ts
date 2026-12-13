import type { APIRoute } from "astro";
import { posts } from "@/lib/blog";
import { docPaths } from "@/lib/doc-paths";
import { LOCALES } from "@/lib/i18n";
import { COMPONENTS_HREF } from "@/lib/pages";
import { SITE } from "@/lib/site";

/**
 * Every page, with hreflang alternates for the translated ones. Paths are root-relative; SITE
 * already carries the base path.
 */
export const GET: APIRoute = () => {
  const translated = ["/", "/icons/", COMPONENTS_HREF, ...docPaths().map((p) => (p.params.slug ? `/docs/${p.params.slug}/` : "/docs/"))];
  const alt = (path: string) =>
    [
      ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.lang}" href="${SITE}${l.prefix}${path}" />`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${path}" />`,
    ].join("\n");
  const urls = [
    ...translated.flatMap((path) =>
      LOCALES.map((l) => `  <url>\n    <loc>${SITE}${l.prefix}${path}</loc>\n${alt(path)}\n  </url>`),
    ),
    `  <url>\n    <loc>${SITE}/blog/</loc>\n    <lastmod>${posts[0]?.frontmatter.date ?? ""}</lastmod>\n  </url>`,
    ...posts.map(
      (p) => `  <url>\n    <loc>${SITE}${p.href}</loc>\n    <lastmod>${p.frontmatter.updated ?? p.frontmatter.date}</lastmod>\n  </url>`,
    ),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
