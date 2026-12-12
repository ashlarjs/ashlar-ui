import { For } from "solid-js";
import { ScrollTo } from "@ashlar-ui/ui/components/scroll-to";
import { SmoothScroll } from "@ashlar-ui/ui/components/smooth-scroll";

const SECTIONS = ["Overview", "Pricing", "FAQ"];

export default function ScrollToDemo() {
  return (
    <SmoothScroll aria-label="Page" class="h-72 w-full max-w-md rounded-xl bg-card shadow-raised">
      <div class="sticky top-0 z-10 flex gap-1.5 bg-card/90 p-3 backdrop-blur">
        <For each={SECTIONS}>
          {(s) => (
            <ScrollTo to={`#scroll-to-${s.toLowerCase()}`} size="sm" focusTarget>
              {s}
            </ScrollTo>
          )}
        </For>
      </div>
      <For each={SECTIONS}>
        {(s) => (
          <section id={`scroll-to-${s.toLowerCase()}`} class="min-h-60 px-5 py-4 outline-none">
            <h3 class="text-ui-lg font-semibold">{s}</h3>
          </section>
        )}
      </For>
    </SmoothScroll>
  );
}
