import type { JSX } from "@solidjs/web";
import { For, Match, Show, Switch, createMemo, createSignal, createUniqueId, flush, onCleanup, untrack } from "solid-js";
import { animate } from "motion";
import { ArrowLeftIcon, CheckIcon } from "../icons";
import { DURATION, EASE_OUT, reducedMotion } from "../lib/motion";
import { cn } from "../lib/utils";
import { AutoHeight } from "./auto-height";
import { Button } from "./button";
import { Progress } from "./progress";
import { Textarea } from "./textarea";

/*
 * A form that asks one question at a time: a short survey, onboarding or a feedback flow. Each
 * step eases in from the direction of travel and the card's height follows the question.
 *
 *   <Questionnaire questions={questions} onComplete={save}>
 *     {(answers) => <p>Thanks, we'll be in touch.</p>}
 *   </Questionnaire>
 *
 * Keyboard: number keys pick an option, Enter continues (Cmd/Ctrl+Enter in a text answer),
 * Alt+Left goes back. A single-choice answer moves on by itself a beat after it is picked
 * (`autoAdvance`). Focus moves to each new question's title and the step is announced.
 */

export type QuestionOption = {
  value: string;
  label: JSX.Element;
  /** Plain text for the option when `label` is not text. */
  text?: string;
  description?: JSX.Element;
};

export type Question =
  | (QuestionBase & { type: "single" | "multiple"; options: QuestionOption[] })
  | (QuestionBase & { type: "text"; placeholder?: string; rows?: number })
  | (QuestionBase & { type: "scale"; min?: number; max?: number; minLabel?: string; maxLabel?: string });

type QuestionBase = {
  id: string;
  title: JSX.Element;
  description?: JSX.Element;
  /** Must be answered to continue. Default true. */
  required?: boolean;
};

export type Answer = string | string[] | number;
export type Answers = Record<string, Answer | undefined>;

export type QuestionnaireProps = {
  questions: Question[];
  /** Answers so far (controlled). */
  answers?: Answers;
  defaultAnswers?: Answers;
  onAnswersChange?: (answers: Answers) => void;
  /** Called on the last Continue with every answer. */
  onComplete?: (answers: Answers) => void | Promise<void>;
  /** Move on a beat after a single-choice answer is picked. Default true. */
  autoAdvance?: boolean;
  /** Shown after completion; receives the answers. */
  children?: (answers: Answers) => JSX.Element;
  /** Labels, for translation. */
  labels?: Partial<typeof defaultLabels>;
  class?: string;
};

const defaultLabels = {
  next: "Continue",
  back: "Back",
  submit: "Submit",
  required: "Answer this to continue.",
  step: (n: number, total: number) => `Question ${n} of ${total}`,
};

const isAnswered = (q: Question, a: Answer | undefined) =>
  a !== undefined && (Array.isArray(a) ? a.length > 0 : typeof a === "string" ? a.trim() !== "" : true);

export function Questionnaire(props: QuestionnaireProps) {
  const uid = createUniqueId();
  const labels = () => ({ ...defaultLabels, ...props.labels });
  const [own, setOwn] = createSignal<Answers>(untrack(() => ({ ...props.defaultAnswers })), { ownedWrite: true });
  const answers = createMemo(() => props.answers ?? own());
  const [index, setIndex] = createSignal(0, { ownedWrite: true });
  const [done, setDone] = createSignal(false, { ownedWrite: true });
  const [busy, setBusy] = createSignal(false, { ownedWrite: true });
  const [error, setError] = createSignal(false, { ownedWrite: true });
  const [announcement, setAnnouncement] = createSignal("", { ownedWrite: true });
  let stage!: HTMLDivElement;
  let advanceTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(advanceTimer));

  const total = () => props.questions.length;
  const question = () => props.questions[index()];
  const answer = () => answers()[question().id];
  const isLast = () => index() === total() - 1;

  const setAnswer = (value: Answer | undefined) => {
    const next = { ...answers(), [question().id]: value };
    if (props.answers === undefined) setOwn(next);
    props.onAnswersChange?.(next);
    setError(false);
    // Apply now, so a quick second pick (two number keys in a row) builds on this one.
    flush();
  };

  /** Shows step `to`, easing it in from the side it comes from, and moves focus to its title. */
  const go = (to: number) => {
    clearTimeout(advanceTimer);
    const dir = to > index() ? 1 : -1;
    setIndex(to);
    setError(false);
    setAnnouncement(labels().step(to + 1, total()));
    queueMicrotask(() => {
      const panel = stage.querySelector<HTMLElement>("[data-slot=questionnaire-step]");
      panel?.querySelector<HTMLElement>("[data-slot=questionnaire-title]")?.focus({ preventScroll: true });
      if (panel && !reducedMotion()) animate(panel, { opacity: [0, 1], x: [dir * 16, 0] }, { duration: DURATION.standard, ease: EASE_OUT });
    });
  };

  const next = async () => {
    const q = question();
    if (q.required !== false && !isAnswered(q, answer())) {
      setError(true);
      return;
    }
    if (!isLast()) return go(index() + 1);
    setBusy(true);
    try {
      await props.onComplete?.(answers());
      setDone(true);
      queueMicrotask(() => stage.querySelector<HTMLElement>("[data-slot=questionnaire-done]")?.focus({ preventScroll: true }));
    } finally {
      setBusy(false);
    }
  };

  const back = () => index() > 0 && go(index() - 1);

  const pickSingle = (value: string) => {
    setAnswer(value);
    if (props.autoAdvance !== false && !isLast()) {
      clearTimeout(advanceTimer);
      // Long enough to see the pick land before the next question eases in.
      advanceTimer = setTimeout(next, 280);
    }
  };

  const toggleMultiple = (value: string) => {
    const cur = (answer() as string[] | undefined) ?? [];
    setAnswer(cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value]);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (done() || e.defaultPrevented) return;
    const q = question();
    const inText = (e.target as HTMLElement).closest("textarea, input[type=text]");
    if (e.key === "Enter" && (!inText || e.metaKey || e.ctrlKey) && !(e.target as HTMLElement).closest("button")) {
      e.preventDefault();
      void next();
      return;
    }
    if (e.altKey && e.key === "ArrowLeft") {
      e.preventDefault();
      back();
      return;
    }
    if (inText || e.metaKey || e.ctrlKey || e.altKey) return;
    const n = Number(e.key);
    if (!Number.isInteger(n) || e.key === " ") return;
    if ((q.type === "single" || q.type === "multiple") && n >= 1 && n <= q.options.length) {
      e.preventDefault();
      const v = q.options[n - 1].value;
      if (q.type === "single") pickSingle(v);
      else toggleMultiple(v);
    } else if (q.type === "scale" && n >= (q.min ?? 1) && n <= (q.max ?? 5) && (q.max ?? 5) <= 9) {
      e.preventDefault();
      setAnswer(n);
    }
  };

  return (
    <div data-slot="questionnaire" class={cn("flex w-full flex-col gap-4", props.class)} onKeyDown={onKeyDown}>
      <Show when={!done()}>
        <div class="flex items-center gap-3">
          <Progress value={index() + (isAnswered(question(), answer()) ? 1 : 0)} max={total()} size="sm" class="flex-1" getValueLabel={() => labels().step(index() + 1, total())} />
          <span class="text-ui-xs text-muted-foreground tabular-nums" aria-hidden="true">
            {index() + 1}/{total()}
          </span>
        </div>
      </Show>
      <AutoHeight>
        <div ref={stage}>
          <Show
            when={!done()}
            fallback={
              <div data-slot="questionnaire-done" tabindex="-1" class="outline-none">
                {props.children?.(answers())}
              </div>
            }
          >
            <Show when={question()} keyed>
              {(q) => (
                <fieldset data-slot="questionnaire-step" aria-describedby={error() ? `${uid}-error` : undefined} class="flex min-w-0 flex-col gap-4">
                  <legend class="contents">
                    <span id={`${uid}-title`} data-slot="questionnaire-title" tabindex="-1" class="block text-ui-lg font-semibold text-balance outline-none">
                      {q.title}
                    </span>
                  </legend>
                  <Show when={q.description}>
                    <p class="-mt-2.5 text-ui text-muted-foreground text-pretty">{q.description}</p>
                  </Show>
                  <Switch>
                    <Match when={q.type === "single" || q.type === "multiple"}>
                      <Choices
                        name={`${uid}-${q.id}`}
                        question={q as Extract<Question, { type: "single" | "multiple" }>}
                        value={answer()}
                        onPick={(v) => (q.type === "single" ? pickSingle(v) : toggleMultiple(v))}
                      />
                    </Match>
                    <Match when={q.type === "text"}>
                      <Textarea
                        aria-labelledby={`${uid}-title`}
                        rows={(q as { rows?: number }).rows ?? 3}
                        placeholder={(q as { placeholder?: string }).placeholder}
                        value={(answer() as string | undefined) ?? ""}
                        onInput={(e) => setAnswer(e.currentTarget.value)}
                        class="resize-none"
                      />
                    </Match>
                    <Match when={q.type === "scale"}>
                      <Scale question={q as Extract<Question, { type: "scale" }>} name={`${uid}-${q.id}`} value={answer() as number | undefined} onPick={setAnswer} />
                    </Match>
                  </Switch>
                  <p id={`${uid}-error`} aria-live="polite" class="-mt-2 min-h-0 text-ui-sm text-destructive-text empty:hidden">
                    {error() ? labels().required : ""}
                  </p>
                </fieldset>
              )}
            </Show>
          </Show>
        </div>
      </AutoHeight>
      <Show when={!done()}>
        <div class="flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={back} disabled={index() === 0} class="-ms-2 disabled:invisible">
            <ArrowLeftIcon data-icon="inline-start" />
            {labels().back}
          </Button>
          <Button size="sm" onClick={() => void next()} disabled={busy()}>
            {isLast() ? labels().submit : labels().next}
          </Button>
        </div>
      </Show>
      <p aria-live="polite" class="sr-only">
        {announcement()}
      </p>
    </div>
  );
}

function Choices(props: {
  name: string;
  question: Extract<Question, { type: "single" | "multiple" }>;
  value: Answer | undefined;
  onPick: (value: string) => void;
}) {
  const multiple = () => props.question.type === "multiple";
  const checked = (v: string) => (multiple() ? ((props.value as string[] | undefined) ?? []).includes(v) : props.value === v);
  return (
    <div class="flex flex-col gap-1.5">
      <For each={props.question.options}>
        {(o, i) => (
          <label
            data-checked={checked(o.value) ? "" : undefined}
            class="group/choice relative flex cursor-pointer items-start gap-3 rounded-lg bg-fill-hover px-3 py-2.5 transition-colors duration-quick ease-ash hover:bg-fill-active has-focus-visible:ring-2 has-focus-visible:ring-ring data-checked:bg-fill-strong"
          >
            <input
              type={multiple() ? "checkbox" : "radio"}
              name={props.name}
              value={o.value}
              checked={checked(o.value)}
              onChange={() => props.onPick(o.value)}
              class="sr-only"
            />
            <kbd
              aria-hidden="true"
              class="mt-px flex size-5 shrink-0 items-center justify-center rounded-md bg-background/60 font-sans text-ui-2xs font-medium text-muted-foreground tabular-nums transition-colors duration-quick ease-ash group-data-checked/choice:bg-foreground group-data-checked/choice:text-background"
            >
              <Show when={checked(o.value)} fallback={i() + 1}>
                <CheckIcon class="size-3" />
              </Show>
            </kbd>
            <span class="flex min-w-0 flex-col gap-0.5">
              <span class="text-ui font-medium">{o.label}</span>
              <Show when={o.description}>
                <span class="text-ui-sm text-muted-foreground">{o.description}</span>
              </Show>
            </span>
          </label>
        )}
      </For>
    </div>
  );
}

function Scale(props: { question: Extract<Question, { type: "scale" }>; name: string; value: number | undefined; onPick: (n: number) => void }) {
  const steps = () => {
    const min = props.question.min ?? 1;
    const max = props.question.max ?? 5;
    return Array.from({ length: max - min + 1 }, (_, i) => min + i);
  };
  return (
    <div class="flex flex-col gap-2">
      <div class="flex gap-1">
        <For each={steps()}>
          {(n) => (
            <label
              data-checked={props.value === n ? "" : undefined}
              class="flex h-9 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-md bg-fill-hover text-ui font-medium tabular-nums transition-colors duration-quick ease-ash hover:bg-fill-active has-focus-visible:ring-2 has-focus-visible:ring-ring data-checked:bg-foreground data-checked:text-background"
            >
              <input type="radio" name={props.name} value={n} checked={props.value === n} onChange={() => props.onPick(n)} class="sr-only" />
              {n}
            </label>
          )}
        </For>
      </div>
      <Show when={props.question.minLabel || props.question.maxLabel}>
        <div class="flex justify-between text-ui-xs text-muted-foreground">
          <span>{props.question.minLabel}</span>
          <span>{props.question.maxLabel}</span>
        </div>
      </Show>
    </div>
  );
}
