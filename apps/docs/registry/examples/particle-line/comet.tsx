import { ChartTooltip, Grid, LineChart, XAxis, YAxis } from "@ashlar-ui/ui/components/charts/line-chart";
import { ParticleLine } from "@ashlar-ui/ui/components/charts/particle-line";

const closes = [412, 418, 415, 426, 431, 428, 440, 452, 447, 459, 466, 461, 474, 488, 482, 495, 503, 499, 512, 524];
const data = closes.map((close, i) => ({ date: new Date(2026, 10, 2 + i), close }));

export default function ParticleLineComet() {
  return (
    <div class="w-[40rem] max-w-full">
      <LineChart data={data} yDomainMode="floating" aria-label="Index close, last 20 sessions">
        <Grid />
        <ParticleLine dataKey="close" label="Close" effect="comet" colors={["var(--chart-2)", "var(--chart-4)"]} duration={1600} />
        <XAxis />
        <YAxis />
        <ChartTooltip />
      </LineChart>
    </div>
  );
}
