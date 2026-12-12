import { createSignal, For } from "solid-js";
import { FloatingOutline, type FloatingOutlineItem } from "@ashlar-ui/ui/components/floating-outline";

const items: FloatingOutlineItem[] = [
  { id: "fo-demo-overview", title: "Overview", depth: 2 },
  { id: "fo-demo-install", title: "Installation", depth: 2 },
  { id: "fo-demo-cli", title: "With the CLI", depth: 3 },
  { id: "fo-demo-manual", title: "By hand", depth: 3 },
  { id: "fo-demo-usage", title: "Usage", depth: 2 },
  { id: "fo-demo-props", title: "Props", depth: 3 },
  { id: "fo-demo-events", title: "Events", depth: 4 },
  { id: "fo-demo-theming", title: "Theming", depth: 2 },
  { id: "fo-demo-a11y", title: "Accessibility", depth: 2 },
  { id: "fo-demo-faq", title: "FAQ", depth: 2 },
];

export default function FloatingOutlineDemo() {
  const [box, setBox] = createSignal<HTMLDivElement>();
  return (
    <div class="relative h-[26rem] w-full max-w-2xl overflow-hidden rounded-lg bg-background shadow-well">
      <div ref={setBox} class="h-full overflow-y-auto overscroll-contain px-8 py-6 pe-16 scrollbar-thin">
        <For each={items}>
          {(item) => (
            <section class="flex flex-col gap-2 pb-8">
              <h3 id={item.id} class={item.depth === 2 ? "text-lg font-semibold text-foreground" : "text-ui font-semibold text-foreground"}>
                {item.title}
              </h3>
              <p class="text-ui text-muted-foreground">
                Scroll this box and watch the lines at its edge: the longest one is the section you are reading, and its neighbours fade
                with distance. Point at the lines to open the list, or tab to them and press the arrow keys.
              </p>
            </section>
          )}
        </For>
      </div>
      <FloatingOutline items={items} root={box()} strategy="absolute" activeLine={32} offset={10} />
    </div>
  );
}
