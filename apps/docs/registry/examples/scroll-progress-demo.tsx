import { For } from "solid-js";
import { ScrollArea } from "@ashlar-ui/ui/components/scroll-area";
import { ScrollProgress } from "@ashlar-ui/ui/components/scroll-progress";
import { SmoothScroll } from "@ashlar-ui/ui/components/smooth-scroll";

export default function ScrollProgressDemo() {
  return (
    <div class="flex items-start gap-6">
      <SmoothScroll aria-label="Article" class="h-64 w-80 rounded-xl bg-card shadow-raised">
        <div class="sticky top-3 z-10 float-right me-3">
          <ScrollProgress variant="ring" showValue />
        </div>
        <div class="flex flex-col gap-4 p-5">
          <For each={Array.from({ length: 10 }, (_, i) => i)}>
            {() => <p class="text-ui-sm text-muted-foreground">Scroll this box: the ring fills as you read.</p>}
          </For>
        </div>
      </SmoothScroll>
    </div>
  );
}
