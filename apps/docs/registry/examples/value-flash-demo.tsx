import { For, createSignal, onSettled } from "solid-js";
import { ValueFlash } from "@ashlar-ui/ui/components/value-flash";

const start = [
  { symbol: "ES", price: 6042.25 },
  { symbol: "NQ", price: 21480.5 },
  { symbol: "CL", price: 71.84 },
];

export default function ValueFlashDemo() {
  const [rows, setRows] = createSignal(start);
  onSettled(() => {
    // A random row ticks up or down every 700ms, like a quote feed.
    const id = window.setInterval(() => {
      const i = Math.floor(Math.random() * start.length);
      setRows((rs) => rs.map((r, k) => (k === i ? { ...r, price: +(r.price * (1 + (Math.random() - 0.5) / 500)).toFixed(2) } : r)));
    }, 700);
    return () => window.clearInterval(id);
  });
  return (
    <div class="w-64 max-w-full rounded-xl bg-card p-2 shadow-raised">
      <For each={[0, 1, 2]}>
        {(i) => (
          <div class="flex items-center justify-between px-2 py-1.5 text-ui">
            <span class="text-muted-foreground">{rows()[i].symbol}</span>
            <ValueFlash value={rows()[i].price}>{rows()[i].price.toFixed(2)}</ValueFlash>
          </div>
        )}
      </For>
    </div>
  );
}
