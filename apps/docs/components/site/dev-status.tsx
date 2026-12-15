import { Portal } from "@solidjs/web";
import { createMemo, createSignal, onSettled } from "solid-js";
import { Blocks } from "@ashlar-ui/ui/components/loading";
import { TaskStatus, type TaskStatusPosition, type TaskStep } from "@ashlar-ui/ui/components/task-status";

/*
 * Dev only. Reports a rebuild in stages through TaskStatus: Compiling → Applying update → Updated.
 * It tells a page that has not answered yet from a broken one.
 *
 * The stages are real events: `ashlar:compiling` (sent by the plugin in vite.config.ts the moment
 * a file changes) starts it, Vite's `beforeUpdate` moves it to Applying, `afterUpdate` finishes it.
 * A rebuild takes a few hundred ms, so each stage stays on screen at least MIN_STAGE_MS or the
 * labels would flash past unread. Hovering the pill keeps it on screen. A full reload replaces the
 * page, so it needs no end. shortcut: a 6s cap hides the pill when a change produces no update (a
 * file outside the module graph); upgrade when the server can say "nothing to do".
 */

const MIN_STAGE_MS = 450;
const CAP_MS = 6000;
const DONE_MS = 1600;

const STAGES = ["Compiling", "Applying update"] as const;

export function DevStatus(props: { position?: TaskStatusPosition }) {
  // -1 hidden, 0 compiling, 1 applying, 2 done.
  const [stage, setStage] = createSignal(-1);
  const [error, setError] = createSignal<string | null>(null);
  const [hovered, setHovered] = createSignal(false);

  onSettled(() => {
    const hot = import.meta.hot;
    if (!hot) return;
    let want = -1;
    let shownAt = 0;
    let step: ReturnType<typeof setTimeout> | undefined;
    let hide: ReturnType<typeof setTimeout> | undefined;

    const hideSoon = (ms: number) => {
      clearTimeout(hide);
      hide = setTimeout(function leave() {
        if (hovered()) return void (hide = setTimeout(leave, 400));
        want = -1;
        setStage(-1);
        setError(null);
      }, ms);
    };
    // Walk to the wanted stage one at a time, holding each for MIN_STAGE_MS.
    const pump = () => {
      clearTimeout(step);
      if (stage() >= want) return;
      const wait = stage() < 0 ? 0 : Math.max(0, MIN_STAGE_MS - (Date.now() - shownAt));
      step = setTimeout(() => {
        setStage(stage() + 1);
        shownAt = Date.now();
        if (stage() === 2) hideSoon(DONE_MS);
        pump();
      }, wait);
    };
    const go = (target: number) => {
      setError(null);
      if (stage() === 2 || (stage() < 0 && want >= 0)) want = -1;
      if (stage() === 2) setStage(-1);
      want = Math.max(want, target);
      if (target < 2) hideSoon(CAP_MS);
      pump();
    };
    const compiling = () => go(0);
    const applying = () => go(1);
    const done = () => stage() >= 0 && go(2);
    const fail = (payload: { err?: { message?: string } }) => {
      clearTimeout(step);
      clearTimeout(hide);
      want = -1;
      setStage(-1);
      setError((payload.err?.message ?? "Build error").split("\n")[0]!);
    };
    hot.on("ashlar:compiling", compiling);
    hot.on("vite:beforeUpdate", applying);
    hot.on("vite:beforeFullReload", applying);
    hot.on("vite:afterUpdate", done);
    hot.on("vite:error", fail);
    return () => {
      clearTimeout(step);
      clearTimeout(hide);
      hot.off("ashlar:compiling", compiling);
      hot.off("vite:beforeUpdate", applying);
      hot.off("vite:beforeFullReload", applying);
      hot.off("vite:afterUpdate", done);
      hot.off("vite:error", fail);
    };
  });

  const steps = createMemo<TaskStep[]>(() => {
    if (error() !== null) return [{ id: "error", label: "Build failed", state: "error", detail: error()! }];
    if (stage() < 0) return [];
    return STAGES.map((label, i) => ({
      id: String(i),
      label,
      state: stage() > i ? "done" : stage() === i ? "active" : "pending",
    }));
  });

  return (
    <Portal>
      <TaskStatus
        steps={steps()}
        position={props.position ?? "bottom-right"}
        indicator={Blocks}
        doneLabel="Updated"
        onHoverChange={setHovered}
      />
    </Portal>
  );
}
