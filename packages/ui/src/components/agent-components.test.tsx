import { createSignal, flush } from "solid-js";
import { expect, it, vi } from "vitest";
import { render } from "../test/render";
import { AgentActivityLog } from "./agent-activity-log";
import { AgentCheckpoints } from "./agent-checkpoints";
import { AgentGraph } from "./agent-graph";
import { AgentHandoff } from "./agent-handoff";
import { AgentInbox } from "./agent-inbox";
import { AgentRecap } from "./agent-recap";
import { AgentRouter } from "./agent-router";
import { AgentTaskQueue } from "./agent-task-queue";
import { AgentTimeSplit } from "./agent-time-split";
import { ConflictRadar } from "./conflict-radar";
import { ContextWindow } from "./context-window";
import { RerankList } from "./rerank-list";
import { ReviewCenter } from "./review-center";
import { WorkflowRunTimeline } from "./workflow-run-timeline";

const buttons = (root: ParentNode) => [...root.querySelectorAll("button")];
const named = (root: ParentNode, label: string) =>
  buttons(root).filter((b) =>
    (b.getAttribute("aria-label") ?? b.textContent ?? "").includes(label),
  );
function press(root: ParentNode, label: string) {
  const [b] = named(root, label);
  expect(b, label).toBeDefined();
  b.click();
  flush();
}
function type(el: HTMLTextAreaElement, value: string) {
  el.value = value;
  el.dispatchEvent(new InputEvent("input", { bubbles: true }));
  flush();
}

const events = [
  { id: "a", label: "Draft", owner: "Writer", time: "09:00", body: "First pass" },
  { id: "b", label: "Review", owner: "Editor", time: "09:01", body: "Check it", parent: "a" },
  { id: "c", label: "Review", owner: "Editor", time: "09:02", body: "Done" },
];
it("activity log is read only until counts or replies are asked for", () => {
  const { container: c } = render(() => <AgentActivityLog title="Log" events={events} all="All" />);
  expect(c.querySelectorAll("li")).toHaveLength(3);
  expect(c.textContent).toContain("↳ Draft");
  expect(c.textContent).not.toContain("Review × 2");
  expect(c.querySelector("textarea")).toBeNull();
});
it("activity log counts repeated stages and sends one reply per event", () => {
  const onReply = vi.fn();
  const { container: c } = render(() => (
    <AgentActivityLog
      title="Log"
      events={events}
      all="All"
      counts
      reply="Reply"
      onReply={onReply}
    />
  ));
  expect(c.textContent).toContain("Review × 2");
  const second = c.querySelectorAll("li")[1];
  const send = named(second, "Reply")[0];
  expect(send.disabled).toBe(true);
  const box = second.querySelector("textarea")!;
  type(box, "   ");
  expect(send.disabled).toBe(true);
  type(box, "Thanks");
  send.click();
  flush();
  expect(onReply).toHaveBeenCalledExactlyOnceWith("b", "Thanks");
  expect(box.value).toBe("");
  expect(c.querySelector("textarea")!.value).toBe("");
});

const steps = [
  { label: "Research", note: "Verify", items: ["Sources", "Draft"], tokens: 0, limit: 8000 },
  { label: "Editor", note: "Review", items: ["Draft"] },
];
it("handoff names lost context and shows usage only where a limit is known", () => {
  const { container: c } = render(() => (
    <AgentHandoff
      title="Handoff"
      steps={steps}
      previous="Previous"
      next="Next"
      lost="Left behind"
    />
  ));
  expect(c.textContent).toContain("0 / 8000");
  expect(c.textContent).not.toContain("Left behind");
  expect(named(c, "Previous")[0].disabled).toBe(true);
  press(c, "Next");
  expect(c.querySelector("del")!.textContent).toBe("Sources");
  expect(c.textContent).not.toContain("/ 8000");
  expect(named(c, "Next")[0].disabled).toBe(true);
});

it("context window totals valid items and offers removal only with a handler", () => {
  const [items, set] = createSignal([
    { id: "a", label: "Search", value: 30, removable: true },
    { id: "b", label: "System", value: 90 },
    { id: "c", label: "Broken", value: NaN, removable: true },
  ]);
  const base = { title: "Context", limit: 100, compact: "Summarize", format: String };
  const onCompact = vi.fn();
  const { container: c } = render(() => (
    <ContextWindow
      {...base}
      items={items()}
      onCompact={onCompact}
      remove="Remove"
      onRemove={(id) => set((v) => v.filter((x) => x.id !== id))}
    />
  ));
  expect(c.querySelector(".text-destructive-text")!.textContent).toBe("120 / 100");
  expect(c.textContent).not.toContain("Broken");
  expect(named(c, "Remove")).toHaveLength(1);
  press(c, "Remove Search");
  expect(c.textContent).toContain("90 / 100");
  expect(c.querySelector(".text-destructive-text")).toBeNull();
  press(c, "Summarize");
  expect(onCompact).toHaveBeenCalledTimes(1);

  const { container: fixed } = render(() => (
    <ContextWindow
      {...base}
      items={[{ id: "a", label: "Search", value: 30, removable: true }]}
      onCompact={onCompact}
      summarySize={0}
    />
  ));
  expect(fixed.textContent).toContain("30 → 0");
  expect(fixed.textContent).not.toContain("×");
});

it("time split gives each step its share and ignores negative time", () => {
  const { container: c } = render(() => (
    <AgentTimeSplit
      title="Time"
      format={(n) => n + "s"}
      steps={[
        { id: "a", label: "Work", value: 3, detail: "Editing" },
        { id: "b", label: "Wait", value: 1 },
        { id: "c", label: "Bad", value: -4 },
      ]}
    />
  ));
  expect(c.querySelector("strong.text-heading")!.textContent).toBe("4s");
  expect(c.textContent).not.toContain("Bad");
  press(c, "Work");
  expect(c.textContent).toContain("75.0%");
  expect(c.querySelector("[role=status]")!.textContent).toBe("Editing");
});

const spans = [
  { id: "a", label: "Draft", start: 0, duration: 10, lane: "Writer" },
  { id: "b", label: "Approve", start: 10, duration: 30, lane: "You", wait: true, parents: ["a"] },
  { id: "c", label: "Invalid", start: 0, duration: NaN, lane: "None" },
];
it("run timeline totals waiting time only when it has a label for it", () => {
  const { container: plain } = render(() => (
    <WorkflowRunTimeline title="Run" spans={spans} format={(n) => n + "ms"} />
  ));
  expect(plain.querySelector("[data-wait]")).toBeNull();
  expect(plain.textContent).not.toContain("Invalid");
  expect(plain.querySelectorAll("line")).toHaveLength(1);
  const { container: c } = render(() => (
    <WorkflowRunTimeline title="Run" spans={spans} format={(n) => n + "ms"} waitLabel="Waiting" />
  ));
  expect(c.textContent).toContain("Waiting · 30ms");
  expect(c.querySelectorAll("[data-wait]")).toHaveLength(1);
  press(c, "Approve");
  expect(c.querySelector("[role=status]")!.textContent).toBe("Approve · 30ms");
});

const jobs = [
  { id: "a", label: "Low", status: "Queued", owner: "Lee", priority: 0 },
  { id: "b", label: "High", status: "Review", owner: "Mia", priority: 2 },
];
it("recap filters jobs by interval and works without activity", () => {
  const { container: c } = render(() => (
    <AgentRecap
      title="Recap"
      jobs={jobs}
      period="Today"
      events={[
        { label: "09:00", ids: ["a"] },
        { label: "10:00", ids: ["a", "b"] },
      ]}
    />
  ));
  expect(c.textContent).toContain("Review · 1");
  press(c, "09:00");
  expect(c.textContent).not.toContain("Review · 1");
  press(c, "09:00");
  expect(c.textContent).toContain("Review · 1");
  const { container: plain } = render(() => (
    <AgentRecap title="Recap" jobs={jobs} period="Today" />
  ));
  expect(plain.querySelector("[aria-pressed]")).toBeNull();
  expect(plain.textContent).toContain("Queued · 1");
});
it("review center starts with the highest priority and runs its actions", () => {
  const run = vi.fn();
  const { container: c } = render(() => (
    <ReviewCenter
      title="Review"
      jobs={[jobs[0], { ...jobs[1], actions: [{ label: "Accept", run }] }]}
      previous="Previous"
      next="Next"
      priority="Priority"
      excerpts={{ b: [{ text: "check this", flagged: true }] }}
    />
  ));
  expect(c.querySelector("article")!.textContent).toContain("High");
  expect(c.textContent).toContain("Priority · 2");
  expect(c.querySelector("mark")!.textContent).toBe("check this");
  press(c, "Accept");
  expect(run).toHaveBeenCalledTimes(1);
  press(c, "Next");
  expect(c.textContent).toContain("Priority · 0");
  expect(c.querySelector("mark")).toBeNull();
  expect(named(c, "Next")[0].disabled).toBe(true);
});
it("review center handles an empty queue", () => {
  const { container: c } = render(() => (
    <ReviewCenter title="Review" jobs={[]} previous="Previous" next="Next" />
  ));
  expect(c.querySelector("[role=status]")!.textContent).toBe("0 / 0");
  expect(buttons(c).every((b) => b.disabled)).toBe(true);
});

const requests = [
  { id: "a", label: "Logo", channel: "Mail", destination: "Design", score: 0.8, reason: "Art" },
  { id: "b", label: "Brief", channel: "Chat", destination: "Design", score: 0.79, reason: "?" },
];
it("router sends scores below the threshold to review", () => {
  const onAssign = vi.fn();
  const { container: c } = render(() => (
    <AgentRouter
      title="Router"
      requests={requests}
      teams={["Design", "Writing"]}
      review="Manual"
      threshold={0.8}
      onAssign={onAssign}
      showRequests
    />
  ));
  const team = (name: string) =>
    [...c.querySelectorAll("div.rounded-lg")].find((el) =>
      el.textContent!.replace("→ ", "").startsWith(name),
    )!;
  expect(team("Design").textContent).toContain("Design · 1Logo");
  expect(team("Manual").textContent).toContain("Manual · 1Brief");
  press(c, "Chat · Brief");
  expect(team("Manual").hasAttribute("data-active")).toBe(true);
  expect(team("Design").hasAttribute("data-active")).toBe(false);
  expect(named(c, "→ Manual")[0].disabled).toBe(true);
  press(c, "→ Writing");
  expect(onAssign).toHaveBeenCalledExactlyOnceWith("b", "Writing");
});

const nodes = [
  { id: "a", label: "Plan", parents: [] },
  { id: "b", label: "Build", parents: ["a"], active: true },
];
it("checkpoints offer a rewind only with a handler", () => {
  const onRewind = vi.fn();
  const { container: c } = render(() => (
    <AgentCheckpoints title="Steps" steps={nodes} rewind="Branch here" onRewind={onRewind} />
  ));
  press(c, "Plan");
  press(c, "Branch here");
  expect(onRewind).toHaveBeenCalledExactlyOnceWith("a");
  const { container: plain } = render(() => <AgentCheckpoints title="Steps" steps={nodes} />);
  const before = buttons(plain).length;
  press(plain, "Plan");
  expect(buttons(plain)).toHaveLength(before);
});
it("agent graph shows the agent and every source", () => {
  const { container: c } = render(() => (
    <AgentGraph
      title="Graph"
      agent={{ id: "x", label: "Agent" }}
      items={[{ id: "y", label: "Notes" }]}
    />
  ));
  expect(named(c, "Agent")).toHaveLength(1);
  expect(named(c, "Notes")).toHaveLength(1);
});

it("task queue keeps the running task in place", () => {
  const onMove = vi.fn();
  const three = [...jobs, { id: "c", label: "Third", status: "Queued" }];
  const { container: c } = render(() => (
    <AgentTaskQueue title="Queue" jobs={three} move="Move up" onMove={onMove} />
  ));
  expect(named(c, "Move up")).toHaveLength(1);
  press(c, "Move up Third");
  expect(onMove).toHaveBeenCalledExactlyOnceWith(2, 1);
});
it("inbox filters by status and returns to all", () => {
  const { container: c } = render(() => <AgentInbox title="Inbox" jobs={jobs} all="All" />);
  press(c, "Review");
  expect(c.textContent).not.toContain("Low");
  press(c, "All · 2");
  expect(c.textContent).toContain("Low");
});
it("conflict radar merges only after every file has a choice", () => {
  const onMerge = vi.fn();
  const { container: c } = render(() => (
    <ConflictRadar
      title="Conflicts"
      agents={["Ann", "Bo"]}
      files={[
        { id: "1", name: "a.ts", edits: { Ann: "rename", Bo: "delete" } },
        { id: "2", name: "b.ts", edits: { Bo: "format" } },
      ]}
      merge="Merge"
      onMerge={onMerge}
    />
  ));
  const merge = named(c, "Merge")[0];
  press(c, "rename");
  expect(merge.disabled).toBe(true);
  press(c, "format");
  press(c, "Merge · 2 / 2");
  expect(onMerge).toHaveBeenCalledExactlyOnceWith({ "1": "Ann", "2": "Bo" });
});
it("rerank list sorts by relevance and marks results at the cutoff as kept", () => {
  const item = { similarity: 0.5, excerpt: "" };
  const { container: c } = render(() => (
    <RerankList
      title="Results"
      threshold={0.6}
      cutoff="Cutoff"
      onChange={() => {}}
      items={[
        { ...item, label: "Below", relevance: 0.59 },
        { ...item, label: "At", relevance: 0.6 },
      ]}
    />
  ));
  expect(c.textContent!.indexOf("✓ At")).toBeGreaterThan(-1);
  expect(c.textContent!.indexOf("✓ At")).toBeLessThan(c.textContent!.indexOf("− Below"));
});
