import { Meta, Title } from "@solidjs/meta";
import { SiteHeader } from "quartzdocs";
import type { JSX } from "@solidjs/web";
import { SiteFooter } from "./site-footer";

/**
 * Shell for the legal pages. They are drafts until their text is written, so they ask search
 * engines not to index them and stay out of the sitemap.
 */
export function LegalPage(props: { title: string; summary: string; children?: JSX.Element }) {
  return (
    <div class="flex min-h-svh flex-col bg-background">
      <Title>{props.title} · AshlarUI</Title>
      <Meta name="description" content={props.summary} />
      <Meta name="robots" content="noindex" />
      <SiteHeader />
      <main class="mx-auto w-full max-w-2xl flex-1 px-5 py-16 sm:px-8 lg:py-24">
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">{props.title}</h1>
        <p class="mt-3 text-base text-muted-foreground">{props.summary}</p>
        <div
          role="note"
          class="mt-8 rounded-xl bg-warning-subtle px-4 py-3 text-ui-sm text-warning-text shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--warning)_30%,transparent)]"
        >
          Draft. This page has not been written yet and is not legal advice.
        </div>
        <div class="mt-10 flex flex-col gap-4 text-ui leading-relaxed text-muted-foreground">{props.children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
