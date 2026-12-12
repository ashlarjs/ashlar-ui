import { For, createSignal, onSettled } from "solid-js";
import { AgentLog, type AgentLogStep } from "@ashlar-ui/ui/components/agent-log";
import { Button } from "@ashlar-ui/ui/components/button";

const script: AgentLogStep[] = [
  { label: "Read the March trade journal", detail: "214 fills across 9 sessions" },
  { label: "Grouped fills into round trips", detail: "61 trades" },
  { label: "Tagged setups from the playbook", detail: "Opening range, VWAP reclaim, Failed breakout" },
  { label: "Compared expectancy by setup" },
  { label: "Drafted the weekly review" },
];

export default function AgentLogDemo() {
  // Each run is a fresh log; steps are appended as if they arrived from a stream.
  const [run, setRun] = createSignal(0);
  return (
    <div class="flex w-80 max-w-full flex-col items-start gap-4">
      <For each={[run()]}>{() => <Streaming />}</For>
      <Button size="sm" variant="secondary" onClick={() => setRun((n) => n + 1)}>
        Replay
      </Button>
    </div>
  );
}

function Streaming() {
  const [steps, setSteps] = createSignal<AgentLogStep[]>([]);
  const [done, setDone] = createSignal(false);
  onSettled(() => {
    let i = 0;
    const id = window.setInterval(() => {
      if (i >= script.length) {
        window.clearInterval(id);
        setDone(true);
        return;
      }
      const next = script[i++];
      setSteps((s) => [...s, next]);
    }, 900);
    return () => window.clearInterval(id);
  });
  return <AgentLog aria-label="Agent steps" steps={steps()} running={!done()} workingLabel="Reviewing trades" class="w-full" />;
}
