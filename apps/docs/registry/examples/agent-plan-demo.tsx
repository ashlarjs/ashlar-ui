import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, onCleanup } from "solid-js";
import {
  AgentPlan,
  type AgentPlanPhase,
  type AgentPlanStep,
} from "@ashlar-ui/ui/components/agent-plan";

const INITIAL_STEPS: AgentPlanStep[] = [
  {
    id: "s1",
    title: "Inspect database schema diff",
    detail: "Compare migration branch against staging",
    status: "pending",
  },
  {
    id: "s2",
    title: "Generate SQL migration file",
    detail: "Emit idempotent up/down statements",
    status: "pending",
  },
  {
    id: "s3",
    title: "Run staging verification suite",
    detail: "Check foreign keys and read replicas",
    status: "pending",
  },
  {
    id: "s4",
    title: "Publish release summary",
    detail: "Attach timings and rollback checklist",
    status: "pending",
  },
];

const LABELS = {
  heading: "Release Agent Plan",
  run: "Run plan",
  running: "Executing",
  completed: "All steps passed",
  failed: "Paused on failure",
  addStep: "Add step",
  addPlaceholder: "Add another step...",
  rename: "Rename step",
  remove: "Remove step",
  moveUp: "Move step up",
  moveDown: "Move step down",
  retryFrom: "Retry from here",
  empty: "Add at least one step to run the agent.",
};

export default function AgentPlanDemo() {
  const [steps, setSteps] = createSignal<AgentPlanStep[]>(INITIAL_STEPS);
  const [phase, setPhase] = createSignal<AgentPlanPhase>("review");
  const [failOnce, setFailOnce] = createSignal(true);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let seq = 5;

  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  onCleanup(clearTimer);

  const runFrom = (startIndex: number) => {
    clearTimer();
    setPhase("running");
    setSteps((prev) =>
      prev.map((s, i) =>
        i >= startIndex
          ? {
              ...s,
              status: "pending",
              startedAt: undefined,
              durationMs: undefined,
              error: undefined,
            }
          : s,
      ),
    );

    const advance = (idx: number) => {
      const current = steps();
      const target = current[idx];
      if (!target) {
        setPhase("completed");
        return;
      }
      const started = Date.now();
      setSteps((prev) =>
        prev.map((s, i) =>
          i === idx ? { ...s, status: "running", startedAt: started, error: undefined } : s,
        ),
      );
      const delay = 1100 + (idx % 3) * 450;
      timer = setTimeout(() => {
        const elapsed = Date.now() - started;
        if (idx === 2 && failOnce()) {
          setFailOnce(false);
          setSteps((prev) =>
            prev.map((s, i) =>
              i === idx
                ? {
                    ...s,
                    status: "failed",
                    durationMs: elapsed,
                    error: "Replica lag exceeded 500ms threshold.",
                  }
                : s,
            ),
          );
          setPhase("failed");
          return;
        }
        setSteps((prev) =>
          prev.map((s, i) => (i === idx ? { ...s, status: "done", durationMs: elapsed } : s)),
        );
        advance(idx + 1);
      }, delay);
    };

    advance(startIndex);
  };

  const reset = () => {
    clearTimer();
    setFailOnce(true);
    setPhase("review");
    setSteps(INITIAL_STEPS.map((s) => ({ ...s })));
  };

  return (
    <div class="w-full min-w-0 max-w-lg mx-auto p-4 flex flex-col gap-3">
      <AgentPlan
        steps={steps()}
        phase={phase()}
        labels={LABELS}
        onRenameStep={(id, title) =>
          setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, title } : s)))
        }
        onReorderSteps={(from, to) =>
          setSteps((prev) => {
            if (from < 0 || to < 0 || from >= prev.length || to >= prev.length) return prev;
            const copy = [...prev];
            const [moved] = copy.splice(from, 1);
            if (!moved) return prev;
            copy.splice(to, 0, moved);
            return copy;
          })
        }
        onRemoveStep={(id) => setSteps((prev) => prev.filter((s) => s.id !== id))}
        onAddStep={(title) =>
          setSteps((prev) => [...prev, { id: `s${seq++}`, title, status: "pending" }])
        }
        onRun={() => runFrom(0)}
        onRetryFrom={(id) => {
          const idx = steps().findIndex((s) => s.id === id);
          if (idx >= 0) runFrom(idx);
        }}
      />
      <div class="flex justify-end">
        <Button size="sm" variant="outline" type="button" onClick={reset}>
          Reset demo
        </Button>
      </div>
    </div>
  );
}
