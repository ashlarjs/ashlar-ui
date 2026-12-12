import { For } from "solid-js";
import { Outline, type OutlineItem } from "@ashlar-ui/ui/components/outline";

const items: OutlineItem[] = [
  { id: "outline-tracks-guard", title: "Guard", depth: 2 },
  { id: "outline-tracks-drawdown", title: "Drawdown runway", depth: 3 },
  { id: "outline-tracks-trailing", title: "Trailing", depth: 4 },
  { id: "outline-tracks-static", title: "Static", depth: 4 },
  { id: "outline-tracks-daily", title: "Daily loss buffer", depth: 3 },
  { id: "outline-tracks-triage", title: "Triage", depth: 2 },
];

export default function OutlineTracks() {
  return (
    <div class="flex w-full flex-col gap-8">
      <div class="flex flex-wrap gap-6">
        <For each={["stepped", "line"] as const}>
          {(track) => (
            <div class="flex flex-col gap-1">
              <p class="text-ui-sm text-muted-foreground">{track}</p>
              <Outline items={items} title="On this page" track={track} variant="range" backToTop={false} maxHeight="14rem" class="w-48" />
            </div>
          )}
        </For>
      </div>
      <div class="flex flex-col gap-3 text-ui text-muted-foreground">
        <For each={items}>
          {(i) => (
            <section class="flex flex-col gap-1">
              <h3 id={i.id} class="font-semibold text-foreground">
                {i.title}
              </h3>
              <p>Scroll the page: both rails light the sections on screen, one stepping in for nesting and one straight.</p>
            </section>
          )}
        </For>
      </div>
    </div>
  );
}
