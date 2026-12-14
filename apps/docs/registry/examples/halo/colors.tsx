import { Halo } from "@ashlar-ui/ui/components/halo";
import { For } from "solid-js";

const FIELDS = [
  { name: "Theme", color: "var(--chart-1)" },
  { name: "Teal", color: "oklch(62% 0.12 190)" },
  { name: "Ember", color: "oklch(62% 0.19 35)" },
];

export default function HaloColors() {
  return (
    <div class="dark grid w-full max-w-3xl gap-3 text-foreground sm:grid-cols-3">
      <For each={FIELDS}>
        {(field) => (
          <Halo color={field.color} class="h-44 rounded-xl">
            <p class="p-4 text-ui-lg font-semibold">{field.name}</p>
          </Halo>
        )}
      </For>
    </div>
  );
}
