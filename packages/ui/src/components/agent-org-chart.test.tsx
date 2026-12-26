import { createSignal, flush } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { render, settle } from "../test/render";
import { AgentOrgChart, layoutOrgChart, type OrgMember } from "./agent-org-chart";

const members: OrgMember[] = [
  { id: "ines", label: "Ines", role: "Lead" },
  { id: "theo", owner: "ines", label: "Theo", role: "Care" },
  { id: "mara", owner: "ines", label: "Mara", role: "Engineering" },
  { id: "review", owner: "theo", label: "Review", model: "Opus", status: "working" },
  { id: "refunds", owner: "review", label: "Refunds", status: "waiting", request: "Refund €240?" },
];
const card = (root: ParentNode, id: string) =>
  root.querySelector<HTMLButtonElement>(`[data-member="${id}"]`)!;
const dialogButton = (name: string) =>
  document.querySelector<HTMLButtonElement>(`[data-slot=popover-content] [aria-label="${name}"]`);

describe("layoutOrgChart", () => {
  it("spreads people in a row and hangs agents under their owner, without overlap", () => {
    for (const asList of [false, true]) {
      const { places } = layoutOrgChart(members, asList);
      const all = [...places.values()];
      all.forEach((a, i) =>
        all.slice(i + 1).forEach((b) => {
          const apart = Math.abs(a.x - b.x) >= 184 || a.y + a.height <= b.y || b.y + b.height <= a.y;
          expect(apart).toBe(true);
        }),
      );
      expect(places.get("theo")!.y === places.get("mara")!.y).toBe(!asList);
      expect(places.get("refunds")!.x).toBeGreaterThan(places.get("review")!.x);
    }
  });
  it("draws everyone once with loops, unknown owners and repeated ids", () => {
    const { order, links } = layoutOrgChart([
      { id: "a", owner: "c", label: "A" },
      { id: "b", owner: "a", label: "B" },
      { id: "c", owner: "b", label: "C" },
      { id: "d", owner: "d", label: "D" },
      { id: "e", owner: "gone", label: "E" },
      { id: "e", label: "Again" },
    ]);
    expect([...order].sort()).toEqual(["a", "b", "c", "d", "e"]);
    expect(links).toHaveLength(2);
  });
  it("takes an empty team", () => {
    expect(layoutOrgChart([])).toMatchObject({ width: 0, height: 0 });
  });
});

it("names each card and carries a request past the lead agent to the person", () => {
  const { container: c } = render(() => <AgentOrgChart title="Shop" members={members} />);
  expect(card(c, "refunds").getAttribute("aria-label")).toBe("Refunds, Waiting, Reports to Review");
  expect(card(c, "theo").getAttribute("aria-label")).toBe("Theo, Care, 1 waiting, Reports to Ines");
  expect(card(c, "ines").getAttribute("aria-label")).toBe("Ines, Lead");
  expect(c.querySelectorAll("[data-slot=agent-org-chart-escalation]")).toHaveLength(2);
  expect(c.textContent).toContain("3 people · 1 of 2 agents working");
});

it("answers a request from its owner's card, once, and clears the line", async () => {
  const [list, setList] = createSignal(members);
  const onApprove = vi.fn((id: string) => {
    setList((l) => l.map((m) => (m.id === id ? { ...m, status: "working" as const } : m)));
  });
  const { container: c } = render(() => (
    <AgentOrgChart title="Shop" members={list()} onApprove={onApprove} />
  ));
  const before = card(c, "refunds");
  card(c, "theo").click();
  flush();
  await settle(30);
  expect(document.querySelector("[data-slot=popover-content]")!.textContent).toContain("Refund €240?");
  expect(dialogButton("Decline Refunds's request")).toBeNull();
  dialogButton("Approve Refunds's request")!.click();
  flush();
  await settle(30);
  expect(onApprove).toHaveBeenCalledExactlyOnceWith("refunds");
  expect(c.querySelector("[data-slot=agent-org-chart-escalation]")).toBeNull();
  expect(card(c, "theo").getAttribute("aria-expanded")).toBe("false");
  expect(card(c, "refunds")).toBe(before);
  expect(document.activeElement).toBe(card(c, "theo"));
});

it("opens the waiting agent from the header, read only without handlers", async () => {
  const { container: c } = render(() => <AgentOrgChart title="Shop" members={members} />);
  Element.prototype.scrollIntoView ??= () => {};
  c.querySelector<HTMLButtonElement>("header button")!.click();
  flush();
  await settle(30);
  expect(card(c, "refunds").getAttribute("aria-expanded")).toBe("true");
  expect(document.querySelector("[data-slot=agent-org-chart-request] button")).toBeNull();
});

it("survives a member leaving", () => {
  const [list, setList] = createSignal(members);
  const { container: c } = render(() => <AgentOrgChart title="Shop" members={list()} />);
  setList(members.slice(0, 3));
  flush();
  expect(c.querySelectorAll("[data-member]")).toHaveLength(3);
});
