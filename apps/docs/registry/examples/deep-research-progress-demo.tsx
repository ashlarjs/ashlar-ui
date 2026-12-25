import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, createMemo, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  DeepResearchProgress,
  type DeepResearchProgressProps,
} from "@ashlar-ui/ui/components/deep-research-progress";

type Stage = {
  status: DeepResearchProgressProps["status"];
  activity: string;
  sources: DeepResearchProgressProps["sources"];
  sections: DeepResearchProgressProps["sections"];
};

const STAGES: Stage[] = [
  {
    status: "researching",
    activity: "Scanning municipal heat-pump grid reports and winter load curves",
    sources: [
      {
        id: "s1",
        title: "Helsinki District Heat Flexibility 2025",
        domain: "helen.fi",
        snippet: "Large heat pumps shift 140 MW away from morning peak.",
        status: "reading",
        sectionIds: ["sec1"],
      },
      {
        id: "s2",
        title: "Nordic Thermal Storage Benchmark",
        domain: "nordicenergy.org",
        snippet: "Stratified water tanks cover 6-hour cold snaps.",
        status: "queued",
        sectionIds: ["sec2"],
      },
    ],
    sections: [
      {
        id: "sec1",
        title: "Peak Shaving Capacity",
        status: "writing",
        progress: 35,
        content: "Urban heat-pump clusters pre-heat return loops before 07:00.",
      },
      { id: "sec2", title: "Thermal Storage Buffers", status: "pending", content: "" },
      { id: "sec3", title: "Grid Tariff & Cost Impact", status: "pending", content: "" },
    ],
  },
  {
    status: "researching",
    activity: "Cross-checking thermal storage sizing against cold-snap tariff spikes",
    sources: [
      {
        id: "s1",
        title: "Helsinki District Heat Flexibility 2025",
        domain: "helen.fi",
        snippet: "Large heat pumps shift 140 MW away from morning peak.",
        status: "cited",
        sectionIds: ["sec1", "sec3"],
      },
      {
        id: "s2",
        title: "Nordic Thermal Storage Benchmark",
        domain: "nordicenergy.org",
        snippet: "Stratified water tanks cover 6-hour cold snaps.",
        status: "cited",
        sectionIds: ["sec1", "sec2"],
      },
      {
        id: "s3",
        title: "Copenhagen Sea-Water Heat Recovery",
        domain: "hofor.dk",
        snippet: "COP holds above 3.1 during -8 C intake weeks.",
        status: "reading",
        sectionIds: ["sec2", "sec3"],
      },
      {
        id: "s4",
        title: "Residential Boiler Survey (Outdated)",
        domain: "archive.example",
        status: "discarded",
        sectionIds: [],
      },
    ],
    sections: [
      {
        id: "sec1",
        title: "Peak Shaving Capacity",
        status: "complete",
        content:
          "Coordinated district heat pumps trim winter morning electrical peaks by 11% to 18% through pre-heating schedules.",
      },
      {
        id: "sec2",
        title: "Thermal Storage Buffers",
        status: "writing",
        progress: 68,
        content:
          "Pressurized water tanks decouple heat delivery from electricity spot peaks for 4 to 8 hours.",
      },
      {
        id: "sec3",
        title: "Grid Tariff & Cost Impact",
        status: "writing",
        progress: 25,
        content:
          "Dynamic capacity tariffs reward operators that curtail compressors during sub-zero peak hours.",
      },
    ],
  },
  {
    status: "complete",
    activity: "Synthesis complete — 4 sources verified across 3 report sections",
    sources: [
      {
        id: "s1",
        title: "Helsinki District Heat Flexibility 2025",
        domain: "helen.fi",
        snippet: "Large heat pumps shift 140 MW away from morning peak.",
        status: "cited",
        sectionIds: ["sec1", "sec3"],
      },
      {
        id: "s2",
        title: "Nordic Thermal Storage Benchmark",
        domain: "nordicenergy.org",
        snippet: "Stratified water tanks cover 6-hour cold snaps.",
        status: "cited",
        sectionIds: ["sec1", "sec2"],
      },
      {
        id: "s3",
        title: "Copenhagen Sea-Water Heat Recovery",
        domain: "hofor.dk",
        snippet: "COP holds above 3.1 during -8 C intake weeks.",
        status: "cited",
        sectionIds: ["sec2", "sec3"],
      },
      {
        id: "s4",
        title: "Swedish Transmission Winter Adequacy",
        domain: "svk.se",
        snippet: "Automated demand response lowers reserve margin spend by 9%.",
        status: "cited",
        sectionIds: ["sec3"],
      },
    ],
    sections: [
      {
        id: "sec1",
        title: "Peak Shaving Capacity",
        status: "complete",
        content:
          "Coordinated district heat pumps trim winter morning electrical peaks by 11% to 18% through pre-heating schedules.",
      },
      {
        id: "sec2",
        title: "Thermal Storage Buffers",
        status: "complete",
        content:
          "Stratified water storage tanks paired with sea-water recovery sustain full heating output across 6-hour cold-snap curtailments.",
      },
      {
        id: "sec3",
        title: "Grid Tariff & Cost Impact",
        status: "complete",
        content:
          "Time-of-use capacity tariffs cut winter reserve spending by 9% while lowering seasonal district heat bills.",
      },
    ],
  },
];

const LABELS: DeepResearchProgressProps["labels"] = {
  status: { researching: "Researching", complete: "Complete", stopped: "Stopped", error: "Error" },
  sourceStatus: { queued: "Queued", reading: "Reading", cited: "Cited", discarded: "Skipped" },
  sectionStatus: { pending: "Queued", writing: "Drafting", complete: "Ready" },
  sourcesHeading: "Sources",
  reportHeading: "Report",
  pendingSection: "Waiting for linked sources...",
  clearSelection: "Clear focus",
  emptySources: "No sources collected yet.",
  graphLabel: "Lines linking research sources to report sections",
};

export default function DeepResearchProgressDemo(): JSX.Element {
  const [step, setStep] = createSignal(1);
  const [playing, setPlaying] = createSignal(false);
  const [selSrc, setSelSrc] = createSignal<string | null>(null);
  const [selSec, setSelSec] = createSignal<string | null>(null);
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    if (timer !== undefined) globalThis.clearInterval(timer);
    timer = undefined;
    setPlaying(false);
  };
  onCleanup(() => clearInterval(timer));

  const togglePlay = () => {
    if (playing()) {
      stop();
      return;
    }
    setStep(0);
    setPlaying(true);
    timer = globalThis.setInterval(() => {
      setStep((s) => {
        if (s >= STAGES.length - 1) {
          stop();
          return s;
        }
        return s + 1;
      });
    }, 1800);
  };

  const current = createMemo(() => STAGES[step()] ?? STAGES[0]!);

  return (
    <div class="w-full min-w-0 space-y-3 max-w-4xl">
      <div class="flex flex-wrap items-center gap-2 text-ui-sm">
        <Button
          size="sm"
          variant="default"
          type="button"

          onClick={togglePlay}
        >
          {playing() ? "Pause simulation" : "Play research run"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          type="button"

          onClick={() => {
            stop();
            setStep((s) => (s + 1) % STAGES.length);
          }}
        >
          Next stage ({step() + 1}/{STAGES.length})
        </Button>
        <span class="text-muted-foreground">
          Hover or click any source or section to inspect evidence links.
        </span>
      </div>
      <DeepResearchProgress
        question="How do heat-pump district grids reduce winter peak load in Nordic cities?"
        status={current().status}
        activity={current().activity}
        sources={current().sources}
        sections={current().sections}
        selectedSourceId={selSrc()}
        selectedSectionId={selSec()}
        onSelectSource={setSelSrc}
        onSelectSection={setSelSec}
        labels={LABELS}
      />
    </div>
  );
}
