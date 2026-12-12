import { Show, createSignal } from "solid-js";
import { RefreshIcon } from "@ashlar-ui/ui/icons";
import { Alert, AlertAction, AlertClose, AlertContent, AlertDescription, AlertIcon, AlertTitle } from "@ashlar-ui/ui/components/alert";
import { Button } from "@ashlar-ui/ui/components/button";

export default function AlertDemo() {
  const [open, setOpen] = createSignal(true);
  return (
    <div class="flex w-full max-w-md flex-col gap-2">
      <Alert variant="success" open={open()} onOpenChange={setOpen}>
        <AlertIcon />
        <AlertContent>
          <AlertTitle>Order placed</AlertTitle>
          <AlertDescription>Arrives Thursday. The receipt is in your inbox.</AlertDescription>
        </AlertContent>
        <AlertClose />
      </Alert>
      <Alert variant="warning">
        <AlertIcon />
        <AlertContent>
          <AlertTitle>Card expires soon</AlertTitle>
          <AlertDescription>Update it before Nov 1 to keep renewals running.</AlertDescription>
        </AlertContent>
        <AlertAction>
          <Button size="xs" variant="secondary">Update</Button>
        </AlertAction>
      </Alert>
      <Alert variant="destructive">
        <AlertIcon />
        <AlertContent>
          <AlertTitle>Sync failed</AlertTitle>
          <AlertDescription>We couldn't reach your bank. Try again in a moment.</AlertDescription>
        </AlertContent>
        <AlertAction>
          <Button size="xs" variant="secondary">
            <RefreshIcon data-icon="inline-start" />
            Retry
          </Button>
        </AlertAction>
      </Alert>
      <Show when={!open()}>
        <Button size="sm" variant="ghost" class="self-start" onClick={() => setOpen(true)}>
          Show the dismissed alert again
        </Button>
      </Show>
    </div>
  );
}
