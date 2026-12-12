import { GanttChart } from "@ashlar-ui/ui/components/charts/gantt-chart";

const d = (m: number, day: number) => new Date(2026, m, day);

const tasks = [
  { id: "research", name: "Signal research", start: d(0, 5), end: d(1, 6), group: "Research", progress: 1 },
  { id: "backtest", name: "Backtests", start: d(1, 2), end: d(2, 6), group: "Research", progress: 0.8 },
  { id: "review", name: "Risk review", start: d(2, 9), end: d(2, 9), group: "Risk", milestone: true },
  { id: "paper", name: "Paper trading", start: d(2, 10), end: d(3, 17), group: "Trading", progress: 0.4 },
  { id: "limits", name: "Set limits", start: d(3, 1), end: d(3, 14), group: "Risk", progress: 0.2 },
  { id: "live", name: "Live, small size", start: d(3, 20), end: d(4, 29), group: "Trading", progress: 0 },
];

export default function GanttChartDemo() {
  return (
    <div class="w-[40rem] max-w-full">
      <GanttChart tasks={tasks} today={d(2, 18)} aria-label="Strategy roll-out plan, January to May" />
    </div>
  );
}
