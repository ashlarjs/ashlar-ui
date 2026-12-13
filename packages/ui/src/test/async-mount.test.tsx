/// <reference types="vite/client" />
import type { JSX } from "@solidjs/web";
import { createMemo, DEV, Errored, Loading } from "solid-js";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ActionSwapButton } from "../components/action-swap-blur";
import { AgentLog } from "../components/agent-log";
import { Calendar } from "../components/calendar";
import { ColorPicker } from "../components/color-picker";
import { Combobox, ComboboxContent, ComboboxInput } from "../components/combobox";
import { DataTable } from "../components/data-table";
import { DatePicker } from "../components/date-picker";
import { EventCalendar } from "../components/event-calendar";
import { FileTree } from "../components/file-tree";
import { FilterMenu } from "../components/filter-menu";
import { Gantt } from "../components/gantt";
import { Kanban } from "../components/kanban";
import { NumberInput } from "../components/number-input";
import { PinnedList } from "../components/pinned-list";
import { ProgressTracker } from "../components/progress-tracker";
import { Rating } from "../components/rating";
import { SegmentedControl } from "../components/segmented-control";
import { Slider } from "../components/slider";
import { SortableStack, SortableStackItem } from "../components/sortable-stack";
import { Stepper } from "../components/stepper";
import { Table } from "../components/table";
import { TimePicker } from "../components/time-picker";
import { cleanup, render, settle } from "./render";

/*
 * A component handed a pending async value must suspend to the nearest <Loading> and render once
 * the value lands (ASH-115). Reading it in the component body instead throws
 * PENDING_ASYNC_UNTRACKED_READ in dev, and in a production build leaves the boundary on its
 * fallback for good. vitest.prod.config.ts runs this file against the production build too.
 *
 * Each case gets `v`, an async memo that resolves a tick after mount.
 */
const later = <T,>(value: T) => new Promise<T>((r) => setTimeout(() => r(value), 5));

type Case = [name: string, value: unknown, view: (v: () => any) => JSX.Element, shows?: string];

const rows = [
  { id: "a", name: "Ada" },
  { id: "b", name: "Ben" },
];
const day = new Date(2026, 11, 14, 9);
const cases: Case[] = [
  ["Table data", rows, (v) => <Table data={v()} columns={[{ key: "name", header: "Name" }] as any} getRowId={(r: any) => r.id} />, "Ada"],
  ["DataTable data", rows, (v) => <DataTable data={v()} columns={[{ key: "name", header: "Name" }] as any} getRowId={(r: any) => r.id} />, "Ada"],
  ["ColorPicker value", "#0e7490", (v) => <ColorPicker label="Brand" value={v()} />],
  ["ColorPicker defaultValue", "#0e7490", (v) => <ColorPicker label="Brand" defaultValue={v()} />],
  ["Kanban items", [{ id: "k1", column: "todo", title: "Write" }], (v) => (
      <Kanban label="Board" columns={[{ id: "todo", title: "To do" }]} items={v()} getItemLabel={(t: any) => t.title}>
        {(t: any) => <span>{t.title}</span>}
      </Kanban>
    ), "Write"],
  ["Gantt tasks", [{ id: "g1", name: "Brief", start: day, end: new Date(2026, 11, 16) }], (v) => <Gantt label="Plan" tasks={v()} />, "Brief"],
  ["EventCalendar events", [{ id: "e1", title: "Standup", start: day, end: new Date(2026, 11, 14, 10) }], (v) => <EventCalendar label="Team" events={v()} defaultDate={day} />],
  ["FileTree items", [{ name: "src", type: "folder", children: [{ name: "app.ts" }] }], (v) => <FileTree label="Files" items={v()} />, "src"],
  ["SortableStack items", [{ id: "s1", title: "First" }], (v) => (
      <SortableStack label="Tasks" items={v()} getItemLabel={(t: any) => t.title}>
        {(t: any) => <SortableStackItem id={t.id}>{t.title}</SortableStackItem>}
      </SortableStack>
    ), "First"],
  ["PinnedList items", [{ id: "p1", name: "Ops" }], (v) => (
      <PinnedList label="Chats" items={v()} getLabel={(c: any) => c.name}>
        {(c: any) => <span>{c.name}</span>}
      </PinnedList>
    ), "Ops"],
  ["AgentLog steps", [{ id: "l1", label: "Read trades" }], (v) => <AgentLog aria-label="Steps" steps={v()} />, "Read trades"],
  ["ProgressTracker steps", [{ id: "t1", label: "Fill in your profile" }], (v) => <ProgressTracker steps={v()} />, "Fill in your profile"],
  ["FilterMenu value", { stage: ["new"] }, (v) => <FilterMenu groups={[{ id: "stage", label: "Stage", options: [{ id: "new", label: "New" }] }]} value={v()} />],
  ["Rating value", 3, (v) => <Rating aria-label="Rate" value={v()} />],
  ["Stepper value", 2, (v) => <Stepper aria-label="Guests" value={v()} />, "2"],
  ["NumberInput value", 2, (v) => <NumberInput aria-label="Qty" value={v()} />],
  ["Slider value", 40, (v) => <Slider aria-label="Volume" value={v()} />],
  ["SegmentedControl value", "yearly", (v) => <SegmentedControl ariaLabel="Cycle" value={v()} onChange={() => {}} options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} />, "Yearly"],
  ["Calendar value", day, (v) => <Calendar value={v()} />],
  ["DatePicker value", day, (v) => <DatePicker aria-label="Date" value={v()} />],
  ["TimePicker value", "09:30", (v) => <TimePicker aria-label="Time" value={v()} />],
  ["ActionSwapButton items", [{ value: "copy", label: "Copy" }], (v) => <ActionSwapButton items={v()} />, "Copy"],
  [
    "Combobox options",
    ["Apple", "Pear"],
    (v) => (
      <Combobox defaultOpen options={v()}>
        <ComboboxInput aria-label="Fruit" />
        <ComboboxContent />
      </Combobox>
    ),
  ],
];

afterEach(cleanup);

// jsdom has no layout: give virtualized scroll viewports a box so they render rows.
beforeAll(() => {
  const box = (axis: "h" | "w") =>
    function (this: HTMLElement) {
      return this.dataset?.slot === "table" ? (axis === "h" ? 440 : 800) : 0;
    };
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(box("h"));
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(box("h"));
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(box("w"));
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(box("w"));
});

describe("components suspend on a pending async value at mount", () => {
  it.runIf(import.meta.env.SOLID_BUILD === "production")("runs on Solid's production build", () => {
    expect(DEV).toBeFalsy();
  });

  for (const [name, value, view, shows] of cases) {
    it(name, async () => {
      const errors: string[] = [];
      // The async memo belongs to a screen component inside the boundary, as in an app.
      function Screen() {
        const v = createMemo(() => later(value));
        return view(v);
      }
      const { container } = render(() => (
        <Errored fallback={(e) => (errors.push(String(typeof e === "function" ? e() : e).split("\n")[0]), <p>failed</p>)}>
          <Loading fallback={<p>loading</p>}>
            <Screen />
          </Loading>
        </Errored>
      ));
      expect(container.textContent).toBe("loading");
      await settle(30);
      expect(errors).toEqual([]);
      expect(container.textContent).not.toBe("loading");
      if (shows) expect(container.textContent).toContain(shows);
    });
  }
});
