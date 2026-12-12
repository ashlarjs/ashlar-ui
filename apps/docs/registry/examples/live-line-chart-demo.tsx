import { createSignal, onSettled } from "solid-js";
import { ChartTooltip, Grid, LiveLine, LiveLineChart, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/live-line-chart";

type Tick = { date: Date; price: number };

function seed(): Tick[] {
  let price = 2_410;
  const now = Date.now();
  return Array.from({ length: 60 }, (_, i) => ({ date: new Date(now - (60 - i) * 1000), price: (price += (Math.sin(i * 1.7) + Math.cos(i * 0.6)) * 0.9) }));
}

export default function LiveLineChartDemo() {
  const [ticks, setTicks] = createSignal<Tick[]>(seed());
  onSettled(() => {
    const id = setInterval(() => {
      setTicks((t) => {
        const last = t[t.length - 1];
        const next = { date: new Date(), price: last.price + (Math.random() - 0.5) * 3 };
        return [...t.slice(-120), next];
      });
    }, 1000);
    return () => clearInterval(id);
  });
  return (
    <div class="w-[40rem] max-w-full">
      <LiveLineChart data={ticks()} window={60_000} aria-label="Index price, last minute, updating every second" formatValue={(v) => v.toFixed(2)}>
        <Grid />
        <LiveLine dataKey="price" label="Price" />
        <XAxis formatTick={(d) => (d as Date).toLocaleTimeString("en-US", { minute: "2-digit", second: "2-digit" })} />
        <YAxis orientation="right" formatValue={(v) => v.toFixed(0)} />
        <ChartTooltip />
      </LiveLineChart>
    </div>
  );
}
