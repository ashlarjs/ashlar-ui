import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { Spinner } from "@ashlar-ui/ui/components/spinner";

export default function SpinnerInButton() {
  const [busy, setBusy] = createSignal(false);
  const run = () => {
    setBusy(true);
    setTimeout(() => setBusy(false), 1500);
  };
  return (
    <Button disabled={busy()} onClick={run}>
      {busy() && <Spinner />}
      {busy() ? "Syncing" : "Sync now"}
    </Button>
  );
}
