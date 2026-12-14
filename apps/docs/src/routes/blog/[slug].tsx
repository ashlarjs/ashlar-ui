import { NativeCollapsible } from "@ashlar-ui/ui/components/collapsible";
import { Meta, Title } from "@solidjs/meta";
import { useParams } from "@solidjs/router";
import { defineFileRoute } from "@solidjs/router/fs";
import { Dynamic } from "@solidjs/web";
import { ssg } from "ashlarjs";
import { SiteHeader } from "quartzdocs";
import { createMemo, For, Show } from "solid-js";
import Toc from "../../../components/site/toc";
import { formatDate, posts, type Post } from "../../../lib/blog";
import { SITE } from "../../../lib/site";

// Route configs ship in the client manifest; import the posts lazily here so
// every page does not carry them.
export const route = defineFileRoute("/blog/:slug", {
  info: ssg({
    staticPaths: async () =>
      (await import("../../../lib/blog")).posts.map((p) => ({ slug: p.slug })),
  }),
});

function jsonLd(post: Post) {
  const fm = post.frontmatter;
  const url = `${SITE}${post.href}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: fm.title,
      description: fm.description,
      datePublished: fm.date,
      dateModified: fm.updated ?? fm.date,
      keywords: (fm.tags ?? []).join(", "),
      inLanguage: "en",
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      url,
      author: { "@type": "Organization", name: fm.author ?? "AshlarUI team", url: `${SITE}/` },
      publisher: { "@type": "Organization", name: "AshlarUI", url: `${SITE}/` },
    },
    ...(fm.faq?.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: fm.faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]
      : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "AshlarUI", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
        { "@type": "ListItem", position: 3, name: fm.title, item: url },
      ],
    },
  ];
}

/** A blog post: title, date and reading time, the MDX body in typeset, an outline rail, then more posts. */
export default function BlogPost() {
  const params = useParams();
  const post = createMemo(() => posts.find((p) => p.slug === params.slug));
  return (
    <div class="min-h-svh bg-background">
      <SiteHeader />
      <Show
        when={post()}
        fallback={
          <main class="mx-auto max-w-xl px-5 py-24 text-center text-muted-foreground">
            No such post.
          </main>
        }
      >
        {(p) => {
          const fm = () => p().frontmatter;
          const toc = () => [
            ...p()
              .toc.filter((h) => h.depth === 2 || h.depth === 3)
              .map((h) => ({ depth: h.depth, slug: h.id, text: h.text })),
            ...(fm().faq?.length ? [{ depth: 2, slug: "faq", text: "FAQ" }] : []),
          ];
          const more = () => posts.filter((o) => o.slug !== p().slug).slice(0, 2);
          return (
            <>
              <Title>{`${fm().title} · AshlarUI`}</Title>
              <Meta name="description" content={fm().description} />
              <Meta property="og:type" content="article" />
              <Meta property="article:published_time" content={fm().date} />
              <script type="application/ld+json" innerHTML={JSON.stringify(jsonLd(p()))} />
              <main class="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-5 pt-12 pb-24 sm:px-8 lg:px-10 lg:pt-16 xl:grid-cols-[minmax(0,1fr)_13rem]">
                <article class="flex max-w-3xl min-w-0 flex-col gap-10">
                  <header class="flex flex-col gap-4 border-b border-border pb-8">
                    <nav
                      aria-label="Breadcrumb"
                      class="flex items-center gap-2 text-ui-sm text-muted-foreground"
                    >
                      <a href="/blog" class="hover:text-foreground">
                        ← Blog
                      </a>
                      <Show when={fm().category}>
                        <span aria-hidden="true">/</span>
                        <span>{fm().category}</span>
                      </Show>
                    </nav>
                    <h1 class="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                      {fm().title}
                    </h1>
                    <p class="max-w-2xl text-ui-lg text-muted-foreground">{fm().description}</p>
                    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 text-ui-sm text-muted-foreground">
                      <span>{fm().author ?? "AshlarUI team"}</span>
                      <span aria-hidden="true">·</span>
                      <time datetime={fm().date}>{formatDate(fm().date)}</time>
                      <span aria-hidden="true">·</span>
                      <span>{p().minutes} min read</span>
                      <For each={fm().tags ?? []}>
                        {(tag) => (
                          <span class="rounded-full bg-secondary px-2 py-0.5 text-ui-xs">
                            {tag}
                          </span>
                        )}
                      </For>
                    </div>
                  </header>
                  <div class="typeset">
                    <Dynamic component={p().default} />
                  </div>

                  <Show when={fm().faq?.length}>
                    <section id="faq" class="flex scroll-mt-20 flex-col gap-4">
                      <h2 class="text-xl font-semibold tracking-tight">
                        Frequently asked questions
                      </h2>
                      <div class="flex flex-col divide-y divide-border rounded-xl border border-border">
                        <For each={fm().faq ?? []}>
                          {(f) => (
                            <NativeCollapsible
                              class="px-4 py-3"
                              triggerClass="h-auto justify-between gap-4 px-0 hover:bg-transparent"
                              trigger={
                                <>
                                  {f.q}
                                  <span
                                    aria-hidden="true"
                                    class="text-muted-foreground group-open/disclosure:rotate-45 motion-safe:transition-transform"
                                  >
                                    +
                                  </span>
                                </>
                              }
                            >
                              <p class="pt-2 text-ui text-muted-foreground">{f.a}</p>
                            </NativeCollapsible>
                          )}
                        </For>
                      </div>
                    </section>
                  </Show>

                  <aside class="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6">
                    <p class="text-ui-lg font-semibold">Try AshlarUI in your app</p>
                    <p class="text-ui text-muted-foreground">
                      Add the theme and one component with the shadcn CLI, then read and change the
                      code it copies in.
                    </p>
                    <div class="flex flex-wrap gap-2 pt-1">
                      <a
                        href="/docs/installation"
                        class="inline-flex h-8 items-center rounded-control bg-primary px-3 text-ui font-medium text-primary-foreground hover:bg-primary-hover"
                      >
                        Install
                      </a>
                      <a
                        href="/docs/components"
                        class="inline-flex h-8 items-center rounded-control bg-secondary px-3 text-ui font-medium hover:bg-fill-hover"
                      >
                        Browse components
                      </a>
                    </div>
                  </aside>

                  <Show when={more().length > 0}>
                    <section class="flex flex-col gap-4 border-t border-border pt-8">
                      <h2 class="text-ui-lg font-semibold">More from the blog</h2>
                      <div class="grid gap-3 sm:grid-cols-2">
                        <For each={more()}>
                          {(o) => (
                            <a
                              href={o.href}
                              class="flex flex-col gap-2 rounded-xl border border-border p-4 transition-colors hover:bg-fill-hover"
                            >
                              <span class="text-ui font-medium">{o.frontmatter.title}</span>
                              <span class="text-ui-sm text-muted-foreground">
                                {formatDate(o.frontmatter.date)} · {o.minutes} min read
                              </span>
                            </a>
                          )}
                        </For>
                      </div>
                    </section>
                  </Show>
                </article>
                <Show when={toc().length > 1}>
                  <aside class="hidden xl:block">
                    <div class="sticky top-20">
                      <Toc items={toc()} locale="en" />
                    </div>
                  </aside>
                </Show>
              </main>
            </>
          );
        }}
      </Show>
    </div>
  );
}
