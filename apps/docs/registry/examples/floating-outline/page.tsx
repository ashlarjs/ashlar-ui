import { createSignal, onSettled, Show } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { FloatingOutline, type FloatingOutlineItem } from "@ashlar-ui/ui/components/floating-outline";

/** Reads this docs page's own headings and pins the rail to the window. */
export default function FloatingOutlinePage() {
  const [items, setItems] = createSignal<FloatingOutlineItem[]>([]);
  const [on, setOn] = createSignal(false);
  onSettled(() => {
    // The page's own headings (the id sits on the heading or its section), minus this page's demos.
    const seen = new Set<string>();
    const found: FloatingOutlineItem[] = [];
    for (const h of document.querySelectorAll<HTMLElement>("article h2, article h3")) {
      const id = h.id || h.closest<HTMLElement>("[id]")?.id;
      if (!id || id.startsWith("fo-") || seen.has(id)) continue;
      seen.add(id);
      found.push({ id, title: h.textContent?.trim() ?? id, depth: h.tagName === "H2" ? 2 : 3 });
    }
    setItems(found);
  });
  return (
    <div class="flex flex-col items-center gap-2">
      <Button variant="secondary" aria-pressed={on() ? "true" : "false"} onClick={() => setOn(!on())}>
        {on() ? "Remove from this page" : "Show on this page"}
      </Button>
      <p class="text-ui-sm text-muted-foreground">The rail appears at the right edge of the window and follows this page.</p>
      <Show when={on() && items().length > 0}>
        <FloatingOutline items={items()} />
      </Show>
    </div>
  );
}
