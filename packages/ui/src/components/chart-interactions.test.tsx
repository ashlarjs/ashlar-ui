import { AgentPlan } from "./agent-plan";
import { createSignal, flush } from "solid-js";
import { expect, it } from "vitest";
import { render } from "../test/render";
import { scheduleSpans } from "../lib/span-timeline";
import { TrendChart } from "./trend-chart";
import { RateLimitPlanner } from "./rate-limit-planner";
import { RunWindow } from "./run-window";
import { BreakdownChart } from "./breakdown-chart";
import { AgentFlameGraph } from "./agent-flame-graph";

function key(el: Element, key: string) {
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  flush();
}

it("recomputes a join after shortening a critical branch, including out-of-order input", () => {
  const row = (id: string, start: number, duration: number, parents?: string[]) => ({
    id,
    label: id,
    start,
    duration,
    parents,
  });
  const graph = [row("join", 12, 2, ["a", "b"]), row("a", 0, 12), row("b", 0, 9)];
  expect(scheduleSpans(graph, { a: 5 })[0].start).toBe(9);
  expect(scheduleSpans(graph, { b: 17 })[0].start).toBe(17);
  expect(scheduleSpans([row("a", 1, 3, ["b"]), row("b", 1, 3, ["a"])], {})).toHaveLength(2);
});
it("keeps negative comparisons on the axis and supports keyboard inspection", () => {
  const { container: c } = render(() => (
    <TrendChart
      title="Cost"
      mode="area"
      data={[
        { label: "A", value: 0, previous: -100 },
        { label: "B", value: 10, previous: NaN },
      ]}
      format={String}
    />
  ));
  const el = c.querySelector("[role=slider]")!;
  key(el, "End");
  expect(c.querySelector("[role=tooltip]")?.textContent).toContain("B");
  key(el, "Home");
  expect(el.getAttribute("aria-valuetext")).toContain("-100");
  key(el, "Escape");
  expect(c.querySelector("[role=tooltip]")).toBeNull();
  expect(c.innerHTML).not.toMatch(/NaN|Infinity/);
});
it("preserves a window with off-grid endpoints and only changes the selected grip", () => {
  const [range, set] = createSignal({ startMinute: 100, endMinute: 150 });
  const { container: c } = render(() => (
    <RunWindow agentName="A" value={range()} stepMinutes={15} nowMinute={1} onChange={set} />
  ));
  const sliders = c.querySelectorAll("[role=slider]");
  key(sliders[0], "ArrowRight");
  expect(range()).toEqual({ startMinute: 115, endMinute: 165 });
  key(sliders[1], "ArrowRight");
  key(sliders[1], "ArrowRight");
  expect(range()).toEqual({ startMinute: 135, endMinute: 165 });
});
it("keeps the focused planner row through immutable updates", () => {
  const [runs, set] = createSignal([
    { id: "j", name: "Build", startMinute: 90, durationMinutes: 20, ratePerMin: 5 },
  ]);
  const { container: c } = render(() => (
    <RateLimitPlanner runs={runs()} stepMinutes={15} limit={4} onChange={set} />
  ));
  const row = c.querySelector<HTMLElement>("[role=slider]")!;
  row.focus();
  key(row, "ArrowRight");
  key(row, "ArrowRight");
  expect(c.querySelector("[role=slider]")).toBe(row);
  expect(row.getAttribute("aria-valuenow")).toBe("120");
});
it("transposes the breakdown and keeps totals linked to the chosen measure", () => {
  const { container: c } = render(() => (
    <BreakdownChart
      title="Activity"
      axes={{
        measure: "Measure",
        slice: "Slice",
        segment: "Segment",
        groups: "Weekday",
        segments: "Channel",
      }}
      groups={[
        {
          label: "Mon",
          values: [
            [4, 6],
            [7, 8],
          ],
        },
        {
          label: "Tue",
          values: [
            [1, 2],
            [3, 4],
          ],
        },
      ]}
      segments={["A", "B"]}
      measures={["Time", "Calls"]}
      format={String}
    />
  ));
  const bars = c.querySelectorAll("button[aria-pressed]");
  bars[0].dispatchEvent(new PointerEvent("pointerenter"));
  flush();
  const card = c.querySelector('[role="tooltip"]');
  expect(card?.textContent).toContain("Mon");
  bars[0].dispatchEvent(new PointerEvent("pointerleave"));
  bars[1].dispatchEvent(new PointerEvent("pointerenter"));
  flush();
  expect(c.querySelector('[role="tooltip"]')).toBe(card);
  expect(card?.textContent).toContain("Tue");
  bars[1].parentElement!.dispatchEvent(new PointerEvent("pointerleave"));
  flush();
  expect(c.querySelector('[role="tooltip"]')).toBeNull();
  const filters = c.querySelectorAll('[data-slot="select-trigger"]');
  expect(filters).toHaveLength(3);
  for (const trigger of [...filters].slice(0, 2)) {
    key(trigger, "Enter");
    const list = document.getElementById(trigger.getAttribute("aria-controls")!);
    const options = list!.querySelectorAll('[role="option"]');
    expect(options).toHaveLength(2);
    options[1].dispatchEvent(
      new PointerEvent("pointerup", { bubbles: true, pointerType: "mouse", button: 0 }),
    );
    flush();
  }
  expect(c.querySelector("tbody th")?.textContent).toBe("A");
  expect(c.querySelector("tbody td")?.textContent).toBe("10");
  expect(c.querySelector("header")?.textContent).toContain("22");
});
it("zooms into one call and restores the original time extent", () => {
  const { container: c } = render(() => (
    <AgentFlameGraph
      title="Trace"
      format={String}
      reset="Reset"
      spans={[
        { id: "1", lane: "Root", label: "All", start: 0, duration: 20 },
        { id: "2", lane: "Child", label: "Read", start: 5, duration: 6 },
      ]}
    />
  ));
  c.querySelector<HTMLButtonElement>('[aria-label^="Read"]')!.click();
  flush();
  expect(c.querySelector("header span")?.textContent).toBe("6");
  c.querySelector<HTMLButtonElement>("header button")!.click();
  flush();
  expect(c.querySelector("header span")?.textContent).toBe("20");
});

it("cancels or commits one reorder from the keyboard without native row dragging", () => {
  const calls: number[][] = [];
  const { container } = render(() => (
    <AgentPlan
      phase="review"
      steps={[
        { id: "a", title: "Read", status: "pending" },
        { id: "b", title: "Write", status: "pending" },
      ]}
      onReorderSteps={(from, to) => calls.push([from, to])}
    />
  ));
  const handle = container.querySelector("[data-step-handle]")!;
  expect(container.querySelector("[draggable=true]")).toBeNull();
  key(handle, "Enter");
  key(handle, "ArrowDown");
  key(handle, "Escape");
  expect(calls).toEqual([]);
  key(handle, "Enter");
  key(handle, "ArrowDown");
  key(handle, "Enter");
  expect(calls).toEqual([[0, 1]]);
});
