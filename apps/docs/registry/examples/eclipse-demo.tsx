import { createSignal } from "solid-js";
import { Eclipse, type EclipsePreset, type EclipseShape } from "@ashlar-ui/ui/components/eclipse";
import { SegmentedControl } from "@ashlar-ui/ui/components/segmented-control";

const SHAPE_COPY: Record<EclipseShape, { title: string; subtitle: string }> = {
  horizon: {
    title: "Beyond the limb",
    subtitle: "Peach horizon mist hooking into a cyan-and-amber orbital cavity.",
  },
  ribbon: {
    title: "Nebula drift",
    subtitle: "Sweeping S-curve plasma spine splitting sapphire and rose light.",
  },
  dome: {
    title: "Planetary corona",
    subtitle: "Luminous blue sphere dome edged by a blazing vermilion flare.",
  },
  dune: {
    title: "Lunar ridge",
    subtitle: "Starry indigo sky over a glowing horizon wave with fine ripple striations.",
  },
  wash: {
    title: "Twilight wash",
    subtitle: "Calm atmospheric gradient blooming softly with analog film grain.",
  },
};

export default function EclipseDemo() {
  const [preset, setPreset] = createSignal<EclipsePreset>("solar");
  const [shape, setShape] = createSignal<EclipseShape>("horizon");
  const copy = () => SHAPE_COPY[shape()];

  return (
    <div class="flex w-full max-w-2xl flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          ariaLabel="Eclipse preset"
          size="sm"
          value={preset()}
          onChange={(v) => setPreset(v as EclipsePreset)}
          options={[
            { value: "solar", label: "Solar" },
            { value: "lunar", label: "Lunar" },
            { value: "nebula", label: "Nebula" },
            { value: "flare", label: "Flare" },
          ]}
        />
        <SegmentedControl
          ariaLabel="Eclipse pattern"
          size="sm"
          value={shape()}
          onChange={(v) => setShape(v as EclipseShape)}
          options={[
            { value: "horizon", label: "Horizon" },
            { value: "ribbon", label: "Ribbon" },
            { value: "dome", label: "Dome" },
            { value: "dune", label: "Dune" },
            { value: "wash", label: "Wash" },
          ]}
        />
      </div>
      <Eclipse
        preset={preset()}
        shape={shape()}
        class="h-96 w-full rounded-3xl"
      >
        <div class="flex h-full flex-col justify-end gap-2 p-8">
          <p class="font-mono text-ui-xs tracking-[0.2em] text-muted-foreground uppercase">
            Orbital series · {preset()} · {shape()}
          </p>
          <p class="text-4xl font-semibold tracking-tight text-foreground">{copy().title}</p>
          <p class="text-ui-lg text-muted-foreground">{copy().subtitle}</p>
        </div>
      </Eclipse>
    </div>
  );
}
