import { createSignal, onSettled } from "solid-js";
import { AgentLog, type AgentLogStep } from "@ashlar-ui/ui/components/agent-log";

const files = ["router.ts", "session.ts", "ledger.ts", "orders.ts", "risk.ts", "fills.ts", "journal.ts", "export.ts"];

const step = (i: number): AgentLogStep =>
  i % 25 === 24
    ? { label: `Ran the test suite, pass ${(i + 1) / 25}`, steps: [{ label: "412 passed", detail: "38.2s" }, { label: "No snapshots changed" }] }
    : { label: `${i % 3 ? "Read" : "Edited"} ${files[i % files.length]}`, detail: `src/${["core", "api", "ui"][i % 3]}/${files[i % files.length]}` };

export default function AgentLogLongRun() {
  // A long run already on screen, and more steps streaming in: past 100 steps only the rows in
  // view of the scrolling panel render.
  const [steps, setSteps] = createSignal<AgentLogStep[]>(Array.from({ length: 600 }, (_, i) => step(i)));
  let panel!: HTMLDivElement;
  onSettled(() => {
    // Follow the bottom while the reader is there: rows grow as they land and measure as they render.
    let pinned = true;
    const onScroll = () => (pinned = panel.scrollHeight - panel.scrollTop - panel.clientHeight < 8);
    const follow = new ResizeObserver(() => pinned && (panel.scrollTop = panel.scrollHeight));
    follow.observe(panel.firstElementChild!);
    panel.addEventListener("scroll", onScroll, { passive: true });
    panel.scrollTop = panel.scrollHeight;
    const id = window.setInterval(() => setSteps((s) => (s.length >= 800 ? s : [...s, step(s.length)])), 1200);
    return () => {
      window.clearInterval(id);
      follow.disconnect();
      panel.removeEventListener("scroll", onScroll);
    };
  });
  return (
    <div ref={panel} class="h-80 w-80 max-w-full overflow-y-auto overscroll-contain rounded-2xl bg-secondary px-4 py-3 scrollbar-thin">
      <AgentLog aria-label="Agent steps" steps={steps()} running={steps().length < 800} />
    </div>
  );
}
