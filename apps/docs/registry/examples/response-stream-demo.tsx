import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ResponseStream, type ResponseStreamProps } from "@ashlar-ui/ui/components/response-stream";

const BASE_WORDS =
  "Start by isolating the checkout database pool from background webhook workers. When traffic spikes, long-running retries saturate shared connections and stall p99 latency. Split read replicas by priority, enforce a 400ms query timeout, and emit saturation metrics before adding larger instances.".split(
    " ",
  );
const STEER_TAIL =
  "Focusing specifically on Postgres PgBouncer settings: switch to transaction pooling, cap default_pool_size at 30 per service, and keep statement_timeout strict so no stalled transaction holds a slot.".split(
    " ",
  );

const LABELS: ResponseStreamProps["labels"] = {
  status: {
    idle: "Ready",
    streaming: "Streaming",
    stopped: "Stopped",
    failed: "Interrupted",
    done: "Complete",
  },
  checkpoint: { stopped: "Paused", failed: "Retried", steered: "Steered" },
  wordsUnit: "words",
  stop: "Stop",
  continueFromWord: "Continue from word",
  retryFromWord: "Retry from word",
  steersHeading: "Mid-answer steers",
  steerApplied: "Applied at word",
  steerPending: "Next at word",
  queueHeading: "Queued next",
  promoteToSteer: "Steer now",
  removeQueued: "Remove",
  steerAction: "Steer",
  queueAction: "Queue",
  inputPlaceholder: "Steer this answer or queue a follow-up...",
  emptyText: "Waiting for the first token...",
};

export default function ResponseStreamDemo(): JSX.Element {
  const [status, setStatus] = createSignal<ResponseStreamProps["status"]>("stopped");
  const [sourceWords, setSourceWords] = createSignal<string[]>(BASE_WORDS);
  const [cursor, setCursor] = createSignal(18);
  const [error, setError] = createSignal<string | undefined>(undefined);
  const [checkpoints, setCheckpoints] = createSignal<
    NonNullable<ResponseStreamProps["checkpoints"]>
  >([{ id: "cp-0", wordIndex: 18, kind: "stopped", detail: "Paused by user" }]);
  const [steers, setSteers] = createSignal<NonNullable<ResponseStreamProps["steers"]>>([]);
  const [queue, setQueue] = createSignal<NonNullable<ResponseStreamProps["queue"]>>([
    { id: "q-1", text: "Generate the PgBouncer config diff for staging" },
    { id: "q-2", text: "List rollback checks if p99 climbs above 250ms" },
  ]);

  let timer: ReturnType<typeof setInterval> | undefined;
  let nextId = 3;

  const clearTimer = () => {
    if (timer !== undefined) globalThis.clearInterval(timer);
    timer = undefined;
  };
  onCleanup(clearTimer);

  const runStream = () => {
    clearTimer();
    setError(undefined);
    setStatus("streaming");
    timer = globalThis.setInterval(() => {
      const next = cursor() + 1;
      if (next >= sourceWords().length) {
        setCursor(sourceWords().length);
        clearTimer();
        setStatus("done");
        return;
      }
      setCursor(next);
    }, 110);
  };

  const handleStop = () => {
    clearTimer();
    setStatus("stopped");
    setCheckpoints((prev) => [
      ...prev,
      { id: `cp-${nextId++}`, wordIndex: cursor(), kind: "stopped", detail: "Stopped by user" },
    ]);
  };

  const handleFail = () => {
    clearTimer();
    setStatus("failed");
    setError("Stream transport dropped (503). All words above are preserved.");
    setCheckpoints((prev) => [
      ...prev,
      {
        id: `cp-${nextId++}`,
        wordIndex: cursor(),
        kind: "failed",
        detail: "Transport interrupted",
      },
    ]);
  };

  const applySteer = (text: string) => {
    const at = cursor();
    setSteers((prev) => [...prev, { id: `st-${nextId++}`, text, wordIndex: at, applied: true }]);
    setCheckpoints((prev) => [
      ...prev,
      { id: `cp-${nextId++}`, wordIndex: at, kind: "steered", detail: text },
    ]);
    setSourceWords((prev) => [...prev.slice(0, at), ...STEER_TAIL]);
    if (status() !== "streaming") runStream();
  };

  const handlePromote = (id: string) => {
    const found = queue().find((q) => q.id === id);
    if (!found) return;
    setQueue((prev) => prev.filter((q) => q.id !== id));
    applySteer(found.text);
  };

  const reset = () => {
    clearTimer();
    setSourceWords(BASE_WORDS);
    setCursor(0);
    setError(undefined);
    setCheckpoints([]);
    setSteers([]);
    runStream();
  };

  return (
    <div class="w-full min-w-0 space-y-3 max-w-2xl">
      <div class="flex flex-wrap items-center gap-2 text-ui-sm">
        <Button
          size="sm"
          variant="outline"
          type="button"

          onClick={reset}
        >
          Stream from word 1
        </Button>
        <Button
          size="sm"
          variant="outline"
          type="button"
          class="text-destructive-text"
          onClick={handleFail}
        >
          Simulate stream error
        </Button>
        <Button
          size="sm"
          variant="outline"
          type="button"

          onClick={() => applySteer("Give exact PgBouncer pool numbers")}
        >
          Quick steer
        </Button>
      </div>
      <ResponseStream
        status={status()}
        text={sourceWords().slice(0, cursor()).join(" ")}
        error={error()}
        meta={status() === "done" ? "1.8s" : undefined}
        checkpoints={checkpoints()}
        steers={steers()}
        queue={queue()}
        onStop={handleStop}
        onContinue={runStream}
        onRetry={runStream}
        onSteer={applySteer}
        onEnqueue={(text) => setQueue((prev) => [...prev, { id: `q-${nextId++}`, text }])}
        onPromoteQueued={handlePromote}
        onRemoveQueued={(id) => setQueue((prev) => prev.filter((q) => q.id !== id))}
        labels={LABELS}
      />
    </div>
  );
}
