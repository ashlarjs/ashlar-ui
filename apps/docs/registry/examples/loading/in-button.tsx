import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { BouncingDots } from "@ashlar-ui/ui/components/loading";

export default function LoadingInButton() {
  const [busy, setBusy] = createSignal(false);
  const run = () => {
    setBusy(true);
    setTimeout(() => setBusy(false), 1500);
  };
  return (
    <Button disabled={busy()} onClick={run}>
      {busy() && <BouncingDots size={16} />}
      {busy() ? "Importing fills" : "Import fills"}
    </Button>
  );
}
