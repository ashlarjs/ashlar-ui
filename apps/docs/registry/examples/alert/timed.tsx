import { createSignal, onCleanup } from "solid-js";
import { Alert, AlertClose, AlertContent, AlertDescription, AlertIcon, AlertTitle } from "@ashlar-ui/ui/components/alert";
import { Button } from "@ashlar-ui/ui/components/button";

export default function AlertTimed() {
  const [open, setOpen] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const show = () => {
    setOpen(true);
    clearTimeout(timer);
    timer = setTimeout(() => setOpen(false), 4000);
  };
  onCleanup(() => clearTimeout(timer));
  return (
    <div class="flex w-full max-w-md flex-col items-start gap-3">
      <Button size="sm" variant="secondary" onClick={show}>Save changes</Button>
      <Alert variant="success" role="status" open={open()} onOpenChange={setOpen}>
        <AlertIcon />
        <AlertContent>
          <AlertTitle>Saved</AlertTitle>
          <AlertDescription>This closes by itself after 4 seconds.</AlertDescription>
        </AlertContent>
        <AlertClose />
      </Alert>
    </div>
  );
}
