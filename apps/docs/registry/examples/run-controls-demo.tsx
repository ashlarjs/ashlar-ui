import { Button } from "@ashlar-ui/ui/components/button";
import { createSignal, onCleanup } from "solid-js";
import type { JSX } from "@solidjs/web";
import { RunControls, type RunControlsProps } from "@ashlar-ui/ui/components/run-controls";

const CHAT_SCRIPT =
  "Comparing the two cache layers: an in-process LRU handles hot metadata reads in microseconds, while Redis keeps invalidation consistent across all web replicas during deploys.".split(
    " ",
  );
const ACT_SCRIPT =
  "Updating cache.ts to wire write-through invalidation, adding a bounded LRU map for workspace configs, and running the unit suite to confirm zero stale reads.".split(
    " ",
  );

const LABELS: RunControlsProps["labels"] = {
  status: { idle: "Idle", running: "Running", stopped: "Stopped", failed: "Failed", done: "Done" },
  modeGroup: "Agent mode",
  chat: "Chat",
  act: "Act",
  chatHint: "Answers without editing files",
  actHint: "Runs tools and edits workspace",
  stop: "Stop",
  resume: "Resume",
  retry: "Retry",
  send: "Send",
  steer: "Steer",
  queue: "Queue",
  wordAnchor: "At word",
  queueHeading: "Up next",
  promoteToSteer: "Steer now",
  removeQueued: "Remove",
  placeholderIdle: "Ask a question or assign a task...",
  placeholderRunning: "Steer this run mid-answer, or Cmd/Ctrl+Enter to queue...",
  placeholderStopped: "Steer before resuming, or queue what runs next...",
  inputLabel: "Agent message composer",
};

export default function RunControlsDemo(): JSX.Element {
  const [status, setStatus] = createSignal<RunControlsProps["status"]>("stopped");
  const [mode, setMode] = createSignal<"chat" | "act">("act");
  const [draft, setDraft] = createSignal("");
  const [words, setWords] = createSignal<string[]>(ACT_SCRIPT);
  const [cursor, setCursor] = createSignal(11);
  const [error, setError] = createSignal<string | undefined>(undefined);
  const [queue, setQueue] = createSignal<RunControlsProps["queue"]>([
    { id: "q1", text: "Run typecheck and summarize changed files" },
  ]);
  const [lastEvent, setLastEvent] = createSignal("Paused at word 11");

  let timer: ReturnType<typeof setInterval> | undefined;
  let seq = 2;

  const clearTimer = () => {
    if (timer !== undefined) globalThis.clearInterval(timer);
    timer = undefined;
  };
  onCleanup(clearTimer);

  const runFromCursor = (label: string) => {
    clearTimer();
    setError(undefined);
    setStatus("running");
    setLastEvent(label);
    timer = globalThis.setInterval(() => {
      const next = cursor() + 1;
      if (next >= words().length) {
        setCursor(words().length);
        clearTimer();
        const [first, ...rest] = queue();
        if (first) {
          setQueue(rest);
          startPrompt(first.text);
          return;
        }
        setStatus("done");
        setLastEvent("Completed");
        return;
      }
      setCursor(next);
    }, 120);
  };

  const startPrompt = (text: string) => {
    const base = mode() === "act" ? ACT_SCRIPT : CHAT_SCRIPT;
    setWords([...text.split(" "), "—", ...base]);
    setCursor(0);
    setDraft("");
    runFromCursor(`Started (${mode()})`);
  };

  const handleSteer = (text: string) => {
    const at = cursor();
    setWords((prev) => [
      ...prev.slice(0, at),
      `[steer: ${text}]`,
      "Adjusting",
      "plan",
      "immediately",
      "to",
      "match",
      "updated",
      "constraints.",
    ]);
    setDraft("");
    runFromCursor(`Steered at word ${at}`);
  };

  const handlePromote = (id: string) => {
    const item = queue().find((q) => q.id === id);
    if (!item) return;
    setQueue((prev) => prev.filter((q) => q.id !== id));
    handleSteer(item.text);
  };

  return (
    <div class="w-full min-w-0 space-y-3 max-w-2xl">
      <div class="rounded-lg border border-border bg-muted/40 p-3 text-ui-sm space-y-1.5">
        <div class="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
          <span class="tabular-nums">
            Mode: {mode()} · Word {cursor()}/{words().length} · {lastEvent()}
          </span>
          <Button
            size="sm"
            variant="ghost"
            type="button"
            class="text-destructive-text"
            onClick={() => {
              clearTimer();
              setStatus("failed");
              setError("Tool runner timed out");
              setLastEvent(`Failed at word ${cursor()}`);
            }}
          >
            Simulate failure
          </Button>
        </div>
        <p class="text-foreground leading-relaxed">
          {words().slice(0, cursor()).join(" ") || "No output yet."}
        </p>
      </div>
      <RunControls
        status={status()}
        mode={mode()}
        draft={draft()}
        stoppedAtWord={cursor()}
        stoppedWordPreview={words()[Math.max(0, cursor() - 1)]}
        error={error()}
        queue={queue()}
        onModeChange={setMode}
        onDraftChange={setDraft}
        onSend={startPrompt}
        onStop={() => {
          clearTimer();
          setStatus("stopped");
          setLastEvent(`Stopped at word ${cursor()}`);
        }}
        onResume={() => runFromCursor(`Resumed at word ${cursor() + 1}`)}
        onRetry={() => runFromCursor(`Retried from word ${cursor() + 1}`)}
        onSteer={handleSteer}
        onQueue={(text) => {
          setQueue((prev) => [...prev, { id: `q${seq++}`, text }]);
          setDraft("");
          setLastEvent("Queued next message");
        }}
        onPromoteQueued={handlePromote}
        onRemoveQueued={(id) => setQueue((prev) => prev.filter((q) => q.id !== id))}
        labels={LABELS}
      />
    </div>
  );
}
