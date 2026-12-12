import { For, createSignal } from "solid-js";
import { PullToRefresh } from "@ashlar-ui/ui/components/pull-to-refresh";

export default function PullToRefreshDemo() {
  const [items, setItems] = createSignal(Array.from({ length: 12 }, (_, i) => `Message ${12 - i}`));
  const refresh = () =>
    new Promise<void>((resolve) =>
      setTimeout(() => {
        setItems((list) => [`Message ${list.length + 1}`, ...list]);
        resolve();
      }, 1200),
    );
  return (
    <PullToRefresh onRefresh={refresh} class="h-80 w-72 rounded-xl bg-card shadow-raised" aria-label="Inbox">
      <ul class="flex flex-col divide-y divide-border/60">
        <For each={items()}>{(m) => <li class="px-4 py-3 text-ui">{m}</li>}</For>
      </ul>
    </PullToRefresh>
  );
}
