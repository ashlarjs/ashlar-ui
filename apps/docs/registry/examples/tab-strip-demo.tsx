import { createSignal, For } from "solid-js";
import { FileIcon, PlusIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import { TabStrip, TabStripItem } from "@ashlar-ui/ui/components/tab-strip";

const INITIAL = [
  { id: "a", title: "Fix broken drag handles" },
  { id: "b", title: "Redesign split panes so both keep their scroll" },
  { id: "c", title: "Hide empty threads" },
];

export default function TabStripDemo() {
  const [tabs, setTabs] = createSignal(INITIAL);
  const [active, setActive] = createSignal("a");
  const close = (id: string) => {
    const rest = tabs().filter((t) => t.id !== id);
    setTabs(rest);
    if (active() === id && rest[0]) setActive(rest[0].id);
  };
  return (
    <div class="w-full max-w-xl frame-2xl frame-inset-1.5 surface-tray p-1.5">
      <TabStrip
        value={active()}
        onValueChange={setActive}
        order={tabs().map((t) => t.id)}
        onReorder={(order) => setTabs(order.map((id) => tabs().find((t) => t.id === id)!))}
        onClose={close}
        aria-label="Open threads"
        actions={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New tab"
            onClick={() => {
              const id = `t${Date.now()}`;
              setTabs([...tabs(), { id, title: "New thread" }]);
              setActive(id);
            }}
          >
            <PlusIcon />
          </Button>
        }
      >
        <For each={tabs()}>
          {(t) => (
            <TabStripItem value={t.id} icon={<FileIcon />} class="w-40">
              {t.title}
            </TabStripItem>
          )}
        </For>
      </TabStrip>
    </div>
  );
}
