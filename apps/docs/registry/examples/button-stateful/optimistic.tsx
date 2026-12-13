import { Loading, action, createMemo, createOptimistic, createSignal, refresh } from "solid-js";
import { StatefulButton } from "@ashlar-ui/ui/components/button-stateful";
import { Switch } from "@ashlar-ui/ui/components/switch";

/** Pretend server: holds the published title and can be told to refuse the next write. */
const server = { title: "Quarterly report (draft)", refuse: false };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function ButtonStatefulOptimistic() {
  const [failNext, setFailNext] = createSignal(false);
  const saved = createMemo(async () => {
    await wait(300);
    return server.title;
  });
  // Shows the guess at once; the guess reverts to `saved` if the action fails.
  const [title, setTitle] = createOptimistic(() => saved());

  const publish = action(function* () {
    setTitle("Quarterly report");
    yield wait(1000).then(() => {
      if (server.refuse) throw new Error("Server refused");
      server.title = "Quarterly report";
    });
    refresh(saved);
  });

  return (
    <div class="flex w-72 flex-col gap-3 rounded-xl bg-card p-4 shadow-raised">
      <p class="text-ui-sm text-muted-foreground">Title</p>
      <Loading fallback={<p class="text-ui text-muted-foreground">Loading…</p>}>
        <p class="text-ui font-medium">{title()}</p>
      </Loading>
      <div class="flex items-center justify-between gap-3">
        <StatefulButton
          size="sm"
          action={() => {
            server.refuse = failNext();
            return publish();
          }}
          successText="Published"
          errorText="Rolled back"
        >
          Publish
        </StatefulButton>
        <label class="flex items-center gap-2 text-ui-sm text-muted-foreground">
          <Switch size="sm" checked={failNext()} onChange={setFailNext} aria-label="Fail the next publish" />
          Fail next
        </label>
      </div>
    </div>
  );
}
