import { Meta, Title } from "@solidjs/meta";
import { defineFileRoute } from "@solidjs/router/fs";
import { ssg } from "ashlarjs";
import { SiteHeader } from "quartzdocs";
import { For, Show } from "solid-js";
import { BLOG_DESCRIPTION, BLOG_TITLE, formatDate, posts } from "../../../lib/blog";
import { SITE } from "../../../lib/site";

export const route = defineFileRoute("/blog", { info: ssg() });

/** The blog index: the newest post as a lead, then the rest in a list. English only. */
export default function BlogIndex() {
  const [lead, ...rest] = posts;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    url: `${SITE}/blog`,
    publisher: { "@type": "Organization", name: "AshlarUI", url: `${SITE}/` },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.frontmatter.title,
      description: p.frontmatter.description,
      datePublished: p.frontmatter.date,
      url: `${SITE}${p.href}`,
    })),
  };
  return (
    <div class="min-h-svh bg-background">
      <Title>Blog · AshlarUI</Title>
      <Meta name="description" content={BLOG_DESCRIPTION} />
      <link rel="alternate" type="application/rss+xml" title={BLOG_TITLE} href="/blog/rss.xml" />
      <script type="application/ld+json" innerHTML={JSON.stringify(jsonLd)} />
      <SiteHeader />
      <main class="mx-auto flex w-full max-w-5xl flex-col gap-12 px-5 pt-14 pb-24 sm:px-8 lg:pt-20">
        <header class="flex flex-col gap-4 border-b border-border pb-10">
          <p class="font-mono text-ui-xs tracking-wide text-muted-foreground uppercase">AshlarUI</p>
          <h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">Blog</h1>
          <p class="max-w-2xl text-ui-lg text-muted-foreground">{BLOG_DESCRIPTION}</p>
          <a
            href="/blog/rss.xml"
            rel="external"
            class="w-fit text-ui-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            RSS feed
          </a>
        </header>

        <Show when={lead}>
          {(p) => (
            <a
              href={p().href}
              class="group grid gap-6 rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-fill-hover sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:items-end"
            >
              <div class="flex flex-col gap-3">
                <span class="w-fit rounded-full bg-secondary px-2 py-0.5 text-ui-xs font-medium text-muted-foreground">
                  {p().frontmatter.category ?? "Latest"}
                </span>
                <h2 class="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                  {p().frontmatter.title}
                </h2>
                <p class="text-ui-lg text-muted-foreground">{p().frontmatter.description}</p>
              </div>
              <div class="flex flex-col gap-2 text-ui-sm text-muted-foreground lg:items-end lg:text-end">
                <time datetime={p().frontmatter.date}>{formatDate(p().frontmatter.date)}</time>
                <span>{p().minutes} min read</span>
                <span class="font-medium text-foreground underline-offset-4 group-hover:underline">
                  Read post →
                </span>
              </div>
            </a>
          )}
        </Show>

        <ol class="flex flex-col">
          <For each={rest}>
            {(p) => (
              <li class="border-b border-border last:border-b-0">
                <a href={p.href} class="group grid gap-2 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8">
                  <div class="flex flex-col gap-1 text-ui-sm text-muted-foreground sm:pt-1">
                    <time datetime={p.frontmatter.date} class="tabular-nums">
                      {formatDate(p.frontmatter.date)}
                    </time>
                    <Show when={p.frontmatter.category}>
                      <span class="text-ui-xs font-medium text-foreground/80">
                        {p.frontmatter.category}
                      </span>
                    </Show>
                  </div>
                  <div class="flex flex-col gap-2">
                    <h2 class="text-xl font-semibold tracking-tight underline-offset-4 group-hover:underline">
                      {p.frontmatter.title}
                    </h2>
                    <p class="text-ui text-muted-foreground">{p.frontmatter.description}</p>
                    <div class="flex flex-wrap gap-1.5 pt-1">
                      <For each={p.frontmatter.tags ?? []}>
                        {(tag) => (
                          <span class="rounded-full bg-secondary px-2 py-0.5 text-ui-xs text-muted-foreground">
                            {tag}
                          </span>
                        )}
                      </For>
                      <span class="text-ui-xs text-muted-foreground">· {p.minutes} min read</span>
                    </div>
                  </div>
                </a>
              </li>
            )}
          </For>
        </ol>
      </main>
    </div>
  );
}
