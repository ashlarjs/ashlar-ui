import { createMemo, Show } from "solid-js";
import { hasDemo, loadDemo, loadedDemo, preloadPageDemos } from "./demos";

// Islands hydrate synchronously against the server's HTML, so this page's demos load before any island
// that renders a Demo runs. Later keys load on demand.
if (!import.meta.env.SSR) await preloadPageDemos();

/**
 * Renders one demo by key ("button" or "button/sizes"); remounts when the key's component changes.
 * A Pro item's demo exists only when the private Pro checkout was there at build time; without it,
 * `pro` shows a short placeholder instead of the "No demo" note.
 */
export function Demo(props: { id: string; pro?: boolean; options?: object; framed?: boolean; dir?: "rtl" }) {
  const component = createMemo(() => {
    const c = loadedDemo(props.id);
    if (!c && hasDemo(props.id)) void loadDemo(props.id);
    return c;
  });
  const fallback = () =>
    hasDemo(props.id) ? null : props.pro ? (
      <div class="flex max-w-xs flex-col items-center gap-1.5 text-center">
        <span class="rounded-full px-2 py-0.5 text-ui-sm font-medium shadow-[inset_0_0_0_1px_var(--border-strong)]">Pro</span>
        <p class="text-ui-sm text-muted-foreground">This Pro demo isn't part of this build. It runs on the hosted docs.</p>
      </div>
    ) : (
      <p class="text-ui-sm text-muted-foreground">No demo for {props.id}</p>
    );
  return (
    // data-demo: the component keeps its own focus ring here (see "Keyboard focus" in globals.css).
    // Astro observes the first element for client:visible. A display:contents root never intersects.
    <div data-demo dir={props.dir} class={props.framed ? "flex min-h-40 items-center justify-center overflow-auto rounded-xl bg-shell p-5 sm:p-8" : "contents"}>
      <Show when={component()} keyed fallback={fallback()}>
        {(C) => <C {...props.options} />}
      </Show>
    </div>
  );
}
