import { For } from "solid-js";
import { Marquee } from "@ashlar-ui/ui/components/marquee";

const NAMES = ["Northwind", "Globex", "Initech", "Umbrella", "Hooli", "Vandelay", "Soylent", "Acme"];

export default function MarqueeDemo() {
  return (
    <div class="flex w-full max-w-xl flex-col gap-3">
      <Marquee gap="0.75rem">
        <For each={NAMES}>{(n) => <span class="rounded-full bg-card px-4 py-1.5 text-ui font-medium shadow-raised">{n}</span>}</For>
      </Marquee>
      <Marquee direction="right" duration={40} gap="0.75rem">
        <For each={NAMES}>{(n) => <span class="rounded-full bg-muted px-4 py-1.5 text-ui text-muted-foreground">{n}</span>}</For>
      </Marquee>
    </div>
  );
}
