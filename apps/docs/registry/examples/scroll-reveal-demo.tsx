import { For } from "solid-js";
import { ScrollReveal } from "@ashlar-ui/ui/components/scroll-reveal";
import { SmoothScroll } from "@ashlar-ui/ui/components/smooth-scroll";

export default function ScrollRevealDemo() {
  return (
    <SmoothScroll aria-label="Cards" class="h-80 w-full max-w-md rounded-xl bg-muted">
      <div class="flex flex-col gap-4 p-5">
        <p class="text-ui-sm text-muted-foreground">Scroll down.</p>
        <div class="h-40" />
        <For each={["bottom", "left", "right", "top"] as const}>
          {(from, i) => (
            <ScrollReveal from={from} delay={i() * 0.04} once={false}>
              <div class="rounded-xl bg-card p-5 text-ui shadow-raised">Slides in from the {from}</div>
            </ScrollReveal>
          )}
        </For>
      </div>
    </SmoothScroll>
  );
}
