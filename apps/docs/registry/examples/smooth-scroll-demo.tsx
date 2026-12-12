import { For } from "solid-js";
import { ScrollProgress } from "@ashlar-ui/ui/components/scroll-progress";
import { SmoothScroll } from "@ashlar-ui/ui/components/smooth-scroll";

export default function SmoothScrollDemo() {
  return (
    <SmoothScroll aria-label="Chapters" class="h-72 w-full max-w-md rounded-xl bg-card shadow-raised">
      <ScrollProgress position="sticky" />
      <div class="flex flex-col gap-6 p-5">
        <For each={Array.from({ length: 8 }, (_, i) => i + 1)}>
          {(n) => (
            <section>
              <h3 class="text-ui font-semibold">Chapter {n}</h3>
              <p class="text-ui-sm text-muted-foreground">
                The wheel eases into place here; touch keeps its native momentum. The bar above follows this container.
              </p>
            </section>
          )}
        </For>
      </div>
    </SmoothScroll>
  );
}
