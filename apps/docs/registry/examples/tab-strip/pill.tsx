import { createSignal } from "solid-js";
import { FolderIcon, GlobeIcon, TerminalSquareIcon } from "@ashlar-ui/ui/icons";
import { TabStrip, TabStripItem } from "@ashlar-ui/ui/components/tab-strip";

export default function TabStripPill() {
  const [tab, setTab] = createSignal("terminal");
  return (
    <div class="w-full max-w-md frame-2xl frame-inset-1.75 bg-card p-1.5 shadow-raised">
      <TabStrip variant="pill" value={tab()} onValueChange={setTab} aria-label="Panels">
        <TabStripItem value="terminal" icon={<TerminalSquareIcon />}>
          Terminal
        </TabStripItem>
        <TabStripItem value="explorer" icon={<FolderIcon />}>
          Explorer
        </TabStripItem>
        <TabStripItem value="browser" icon={<GlobeIcon />}>
          Browser
        </TabStripItem>
      </TabStrip>
    </div>
  );
}
