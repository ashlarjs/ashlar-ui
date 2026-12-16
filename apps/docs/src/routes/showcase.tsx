import { Meta, Title } from "@solidjs/meta";
import { defineFileRoute } from "@solidjs/router/fs";
import { ArrowUpRightIcon } from "@ashlar-ui/ui/icons";
import { ssg } from "ashlarjs";
import { pageAt, SiteHeader } from "quartzdocs";
import { For, Show } from "solid-js";
import { SiteFooter } from "../../components/site/site-footer";
import { SHOWCASE_DESCRIPTION, SHOWCASE_SUBMIT, SHOWCASE_TITLE, sites } from "../../lib/showcase";
import { SITE } from "../../lib/site";
import { withBase } from "../../lib/url";

export const route = defineFileRoute("/showcase", { info: ssg() });

/** A component's page title from the docs index, e.g. "window-frame" → "Window Frame". */
const componentTitle = (slug: string) => pageAt(`/docs/${slug}`)?.title ?? slug;
const host = (url: string) => new URL(url).host;

/** Sites built with AshlarUI: a screenshot, what it is, what it runs on, and the components it uses. English only. */
export default function Showcase() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SHOWCASE_TITLE} · AshlarUI`,
    description: SHOWCASE_DESCRIPTION,
    url: `${SITE}/showcase`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: sites.map((site, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "WebApplication",
          name: site.name,
          url: site.url,
          description: site.description,
        },
      })),
    },
  };
  return (
    <div class="flex min-h-svh flex-col bg-background">
      <Title>{SHOWCASE_TITLE} · AshlarUI</Title>
      <Meta name="description" content={SHOWCASE_DESCRIPTION} />
      <script type="application/ld+json" innerHTML={JSON.stringify(jsonLd)} />
      <SiteHeader />
      <main class="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-5 pt-14 pb-24 sm:px-8 lg:pt-20">
        <header class="flex flex-col gap-4 border-b border-border pb-10">
          <p class="font-mono text-ui-xs tracking-wide text-muted-foreground uppercase">AshlarUI</p>
          <h1 class="text-4xl font-semibold tracking-tight sm:text-5xl">{SHOWCASE_TITLE}</h1>
          <p class="max-w-2xl text-ui-lg text-muted-foreground">{SHOWCASE_DESCRIPTION}</p>
          <a
            href={SHOWCASE_SUBMIT}
            rel="external"
            class="w-fit text-ui-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Built something with AshlarUI? Suggest it →
          </a>
        </header>

        <ul class="flex flex-col gap-10">
          <For each={sites}>
            {(site) => (
              <li class="group/site grid overflow-hidden rounded-2xl bg-card shadow-[inset_0_0_0_1px_var(--border)] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <a
                  href={site.url}
                  rel="external"
                  aria-label={`Visit ${site.name}`}
                  class="block overflow-hidden border-b border-border/70 bg-secondary/40 outline-none focus-key:bg-focus-highlight lg:border-e lg:border-b-0"
                >
                  {/* Both screenshots are in the page; the theme decides which one shows. */}
                  <img
                    src={withBase(site.image.light)}
                    alt={site.image.alt}
                    width="1600"
                    height="1000"
                    loading="lazy"
                    decoding="async"
                    class="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover/site:scale-[1.015] motion-reduce:transition-none dark:hidden"
                  />
                  <img
                    src={withBase(site.image.dark)}
                    alt={site.image.alt}
                    width="1600"
                    height="1000"
                    loading="lazy"
                    decoding="async"
                    class="hidden aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover/site:scale-[1.015] motion-reduce:transition-none dark:block"
                  />
                </a>
                <div class="flex flex-col gap-5 p-6 sm:p-8">
                  <div class="flex flex-col gap-1.5">
                    <h2 class="text-2xl font-semibold tracking-tight">{site.name}</h2>
                    <p class="font-mono text-ui-xs text-muted-foreground">{host(site.url)}</p>
                  </div>
                  <p class="text-ui leading-relaxed text-muted-foreground">{site.description}</p>
                  <dl class="flex flex-col gap-4 text-ui-sm">
                    <div class="flex flex-col gap-2">
                      <dt class="text-ui-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Built with
                      </dt>
                      <dd class="flex flex-wrap gap-1.5">
                        <For each={site.stack}>
                          {(item) => (
                            <span class="rounded-full bg-secondary px-2.5 py-0.5 text-ui-xs">
                              {item}
                            </span>
                          )}
                        </For>
                      </dd>
                    </div>
                    <div class="flex flex-col gap-2">
                      <dt class="text-ui-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Components
                      </dt>
                      <dd class="flex flex-wrap gap-1.5">
                        <For each={site.components}>
                          {(slug) => (
                            <a
                              href={withBase(`/docs/${slug}`)}
                              class="rounded-full px-2.5 py-0.5 text-ui-xs text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-colors hover:bg-secondary hover:text-foreground focus-key:bg-focus-highlight"
                            >
                              {componentTitle(slug)}
                            </a>
                          )}
                        </For>
                      </dd>
                    </div>
                  </dl>
                  <div class="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2 text-ui-sm font-medium">
                    <a
                      href={site.url}
                      rel="external"
                      class="inline-flex items-center gap-1 underline-offset-4 outline-none hover:underline focus-key:focus-underline"
                    >
                      Visit site
                      <ArrowUpRightIcon class="size-4" />
                    </a>
                    <Show when={site.source}>
                      {(source) => (
                        <a
                          href={source()}
                          rel="external"
                          class="inline-flex items-center gap-1 text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-key:focus-underline"
                        >
                          Source
                          <ArrowUpRightIcon class="size-4" />
                        </a>
                      )}
                    </Show>
                  </div>
                </div>
              </li>
            )}
          </For>
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
