import { Gantt } from "@ashlar-ui/ui/components/gantt";

const m = (month: number, day = 1) => new Date(new Date().getFullYear(), month, day);

export default function GanttRoadmap() {
  return (
    <Gantt
      label="Roadmap"
      readOnly
      defaultZoom="quarter"
      zooms={["month", "quarter"]}
      listTitle="Initiative"
      defaultListWidth={250}
      scrollTo="start"
      defaultTasks={[
        { id: "a", name: "Self-serve billing", start: m(0, 8), end: m(2, 20), progress: 1, color: 1 },
        { id: "b", name: "Mobile companion", start: m(2), end: m(6, 15), progress: 0.6, color: 3 },
        { id: "c", name: "SSO and audit log", start: m(4), end: m(7), progress: 0.3, color: 2, dependencies: ["a"] },
        { id: "d", name: "Public API v2", start: m(6), end: m(10), color: 4, dependencies: ["c"] },
        { id: "e", name: "EU data region", start: m(8), end: m(11, 15), color: 6 },
        { id: "f", name: "Annual review", start: m(11, 10), end: m(11, 10), milestone: true },
      ]}
      class="h-[22rem] w-[56rem] max-w-full"
    />
  );
}
