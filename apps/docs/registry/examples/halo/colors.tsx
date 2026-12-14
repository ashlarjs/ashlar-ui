import { Halo } from "@ashlar-ui/ui/components/halo";
import { For } from "solid-js";

const WASHES = [
  { name: "Indigo", color: "oklch(55% 0.21 275)" },
  { name: "Teal", color: "oklch(62% 0.12 190)" },
  { name: "Ember", color: "oklch(62% 0.19 35)" },
];

export default function HaloColors() {
  return (
    <div class="grid w-full max-w-3xl gap-3 sm:grid-cols-3">
      <For each={WASHES}>
        {(wash) => (
          <Halo color={wash.color} class="h-44 rounded-xl">
            <p class="p-4 text-ui-lg font-semibold">{wash.name}</p>
          </Halo>
        )}
      </For>
    </div>
  );
}
