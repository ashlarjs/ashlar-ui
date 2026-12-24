import { cn } from "../lib/utils";
import { Input } from "./input";
import { Button } from "./button";
import { createSignal, createMemo, Show, For } from "solid-js";

export type SteeringStepStatus = "done" | "running" | "upcoming" | "interrupted";

export interface SteeringPlanItem {
  id: string;
  title: string;
  status: SteeringStepStatus;
  steered?: boolean;
  entering?: boolean;
}

export interface SteeringNote {
  id: string;
  text: string;
  gliding?: boolean;
}

export interface AgentSteeringLabels {
  heading: string;
  statusWorking: string;
  statusPaused: string;
  statusIdle: string;
  queueHeading: string;
  glidingTag: string;
  steeredTag: string;
  interruptedTag: string;
  placeholder: string;
  queueAction: string;
  interruptAction: string;
  sendNow: string;
  dismiss: string;
  resumeAction: string;
  emptyQueue: string;
}

export interface AgentSteeringProps {
  status: "working" | "paused" | "idle";
  plan: SteeringPlanItem[];
  queue: SteeringNote[];
  labels?: Partial<AgentSteeringLabels>;
  onQueueNote?: (text: string) => void;
  onInterrupt?: (text?: string) => void;
  onPromoteNote?: (noteId: string) => void;
  onDismissNote?: (noteId: string) => void;
  onResume?: () => void;
  class?: string;
}

const KEYFRAMES = `@keyframes ashlarGlideIn{from{opacity:.35;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}.ashlar-glide-in{animation:ashlarGlideIn 320ms ease-out}@media(prefers-reduced-motion:reduce){.ashlar-glide-in{animation:none}}`;

export function AgentSteering(props: AgentSteeringProps) {
  const [draft, setDraft] = createSignal("");

  const l = createMemo(() => ({
    heading: props.labels?.heading ?? "Agent Steering",
    statusWorking: props.labels?.statusWorking ?? "Working",
    statusPaused: props.labels?.statusPaused ?? "Paused",
    statusIdle: props.labels?.statusIdle ?? "Done",
    queueHeading: props.labels?.queueHeading ?? "Queued for next step",
    glidingTag: props.labels?.glidingTag ?? "Picking up",
    steeredTag: props.labels?.steeredTag ?? "Steered",
    interruptedTag: props.labels?.interruptedTag ?? "Interrupted",
    placeholder: props.labels?.placeholder ?? "Add steering note...",
    queueAction: props.labels?.queueAction ?? "Queue next",
    interruptAction: props.labels?.interruptAction ?? "Interrupt now",
    sendNow: props.labels?.sendNow ?? "Now",
    dismiss: props.labels?.dismiss ?? "Remove",
    resumeAction: props.labels?.resumeAction ?? "Resume",
    emptyQueue: props.labels?.emptyQueue ?? "No queued notes",
  }));

  const submitQueue = (e: Event) => {
    e.preventDefault();
    const text = draft().trim();
    if (!text) return;
    props.onQueueNote?.(text);
    setDraft("");
  };

  const triggerInterrupt = () => {
    const text = draft().trim();
    props.onInterrupt?.(text || undefined);
    if (text) setDraft("");
  };

  return (
    <section
      data-slot="agent-steering"
      data-visualization=""
      aria-busy={props.status === "working" ? "true" : "false"}
      class={cn(
        "bg-card text-foreground border border-border rounded-lg p-3.5 flex flex-col gap-3",
        props.class,
      )}
    >
      <style>{KEYFRAMES}</style>
      <header class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2 min-w-0">
          <span
            class={`w-2 h-2 rounded-full shrink-0 ${props.status === "working" ? "bg-primary animate-pulse motion-reduce:animate-none" : props.status === "paused" ? "bg-muted border border-border" : "bg-muted"}`}
          />
          <h3 class="text-ui font-medium truncate">{l().heading}</h3>
          <span class="text-ui-sm text-muted-foreground">
            {props.status === "working"
              ? l().statusWorking
              : props.status === "paused"
                ? l().statusPaused
                : l().statusIdle}
          </span>
        </div>
        <Show when={props.status === "paused"}>
          <Button size="sm" variant="default" type="button" onClick={() => props.onResume?.()}>
            {l().resumeAction}
          </Button>
        </Show>
      </header>

      <ol class="flex flex-col gap-1.5">
        <For each={props.plan}>
          {(item, index) => (
            <li
              aria-current={item.status === "running" ? "step" : undefined}
              class={`flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 transition-all duration-200 motion-reduce:transition-none ${item.status === "running" ? "bg-muted" : "bg-card"} ${item.entering ? "ashlar-glide-in" : ""}`}
            >
              <span
                class={`w-4 text-center text-ui-sm shrink-0 tabular-nums ${item.status === "done" ? "text-foreground" : item.status === "interrupted" ? "text-destructive-text" : item.status === "running" ? "text-foreground font-medium" : "text-muted-foreground"}`}
              >
                {item.status === "done"
                  ? "✓"
                  : item.status === "interrupted"
                    ? "⊘"
                    : item.steered
                      ? "↱"
                      : index() + 1}
              </span>
              <span
                class={`text-ui flex-1 min-w-0 truncate ${item.status === "interrupted" ? "line-through text-muted-foreground" : item.status === "done" ? "text-muted-foreground" : "text-foreground"}`}
              >
                {item.title}
              </span>
              <Show when={item.steered}>
                <span class="text-ui-sm text-muted-foreground bg-muted border border-border rounded-lg px-1.5 py-0.5 shrink-0">
                  {l().steeredTag}
                </span>
              </Show>
              <Show when={item.status === "interrupted"}>
                <span class="text-ui-sm text-destructive-text shrink-0">{l().interruptedTag}</span>
              </Show>
            </li>
          )}
        </For>
      </ol>

      <div class="bg-muted border border-border rounded-lg p-2.5 flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-ui-sm font-medium text-muted-foreground">{l().queueHeading}</span>
          <span class="text-ui-sm text-muted-foreground tabular-nums">{props.queue.length}</span>
        </div>
        <Show
          when={props.queue.length > 0}
          fallback={<p class="text-ui-sm text-muted-foreground">{l().emptyQueue}</p>}
        >
          <ul class="flex flex-col gap-1">
            <For each={props.queue}>
              {(note) => (
                <li
                  class={`flex items-center gap-2 bg-card border border-border rounded-lg px-2 py-1.5 transition-all duration-300 motion-reduce:transition-none ${note.gliding ? "-translate-y-2 opacity-40" : "translate-y-0 opacity-100"}`}
                >
                  <span class="text-ui-sm text-muted-foreground shrink-0">↑</span>
                  <span class="text-ui-sm text-foreground flex-1 min-w-0 truncate">
                    {note.text}
                  </span>
                  <Show
                    when={note.gliding}
                    fallback={
                      <div class="flex items-center gap-1 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          type="button"
                          onClick={() => props.onPromoteNote?.(note.id)}
                          class="text-destructive-text"
                        >
                          {l().sendNow}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          type="button"
                          aria-label={l().dismiss}
                          onClick={() => props.onDismissNote?.(note.id)}
                        >
                          ×
                        </Button>
                      </div>
                    }
                  >
                    <span class="text-ui-sm text-success-text shrink-0">{l().glidingTag}</span>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>

      <form
        onSubmit={submitQueue}
        class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        <Input
          size="sm"
          type="text"
          value={draft()}
          placeholder={l().placeholder}
          aria-label={l().placeholder}
          onInput={(e) => setDraft(e.currentTarget.value)}
          class="flex-1 min-w-0"
        />
        <div class="flex items-center gap-1.5 shrink-0">
          <Button size="sm" variant="default" type="submit" disabled={!draft().trim()}>
            {l().queueAction}
          </Button>
          <Button
            size="sm"
            variant="outline"
            type="button"
            disabled={props.status !== "working" && !draft().trim()}
            onClick={triggerInterrupt}
            class="text-destructive-text"
          >
            {l().interruptAction}
          </Button>
        </div>
      </form>
    </section>
  );
}
