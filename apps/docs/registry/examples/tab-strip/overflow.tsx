import { createSignal, For } from "solid-js";
import { FileIcon } from "@ashlar-ui/ui/icons";
import { TabStrip, TabStripItem } from "@ashlar-ui/ui/components/tab-strip";

const FILES = ["page.tsx", "layout.tsx", "globals.css", "utils.ts", "button.tsx", "dialog.tsx", "menu.tsx", "tabs.tsx"];

export default function TabStripOverflow() {
  const [tab, setTab] = createSignal("page.tsx");
  return (
    <div class="w-full max-w-sm frame-2xl frame-inset-1.5 surface-tray p-1.5">
      <TabStrip value={tab()} onValueChange={setTab} aria-label="Open files">
        <For each={FILES}>
          {(f, i) => (
            <TabStripItem value={f} icon={<FileIcon />} indicator={i() === 2}>
              {f}
            </TabStripItem>
          )}
        </For>
      </TabStrip>
    </div>
  );
}
