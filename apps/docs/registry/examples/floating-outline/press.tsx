import { createSignal, For } from "solid-js";
import { FloatingOutline, type FloatingOutlineItem } from "@ashlar-ui/ui/components/floating-outline";

const items: FloatingOutlineItem[] = [
  { id: "fo-press-intro", title: "Introduction", depth: 2 },
  { id: "fo-press-setup", title: "Setup", depth: 2 },
  { id: "fo-press-keys", title: "API keys", depth: 3 },
  { id: "fo-press-limits", title: "Rate limits", depth: 2 },
  { id: "fo-press-errors", title: "Errors", depth: 2 },
  { id: "fo-press-retry", title: "Retrying", depth: 3 },
];

export default function FloatingOutlinePress() {
  const [box, setBox] = createSignal<HTMLDivElement>();
  return (
    <div class="relative h-80 w-full max-w-2xl overflow-hidden rounded-lg bg-background shadow-well">
      <div ref={setBox} class="h-full overflow-y-auto overscroll-contain px-8 py-6 ps-16 scrollbar-thin">
        <For each={items}>
          {(item) => (
            <section class="flex flex-col gap-2 pb-10">
              <h3 id={item.id} class="text-ui font-semibold text-foreground">
                {item.title}
              </h3>
              <p class="text-ui text-muted-foreground">On touch screens and dense layouts, open the list only on a press.</p>
            </section>
          )}
        </For>
      </div>
      <FloatingOutline items={items} root={box()} strategy="absolute" side="start" openOn="press" activeLine={32} offset={10} />
    </div>
  );
}
