import { Show, createSignal } from "solid-js";
import { AutoHeight } from "@ashlar-ui/ui/components/auto-height";
import { Button } from "@ashlar-ui/ui/components/button";
import { Input } from "@ashlar-ui/ui/components/input";
import { Label } from "@ashlar-ui/ui/components/label";

/** Messages appear and go without the button below jumping. */
export default function AutoHeightFormErrors() {
  const [email, setEmail] = createSignal("");
  const [tried, setTried] = createSignal(false);
  const error = () => (!tried() ? "" : !email() ? "Enter an email address." : !/^\S+@\S+\.\S+$/.test(email()) ? "That address is missing something, such as the @ or the domain." : "");
  return (
    <form
      class="flex w-80 max-w-full flex-col gap-2 rounded-2xl bg-card p-4 shadow-raised"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
      }}
    >
      <Label for="ah-email">Email</Label>
      <Input id="ah-email" type="text" placeholder="you@example.com" value={email()} aria-invalid={error() ? "true" : undefined} aria-describedby="ah-email-error" onInput={(e) => setEmail(e.currentTarget.value)} />
      <AutoHeight>
        <p id="ah-email-error" aria-live="polite" class="text-ui-sm text-destructive-text">
          <Show when={error()}>{(m) => <span class="block pb-1">{m()}</span>}</Show>
        </p>
      </AutoHeight>
      <Button type="submit" class="mt-1">Continue</Button>
    </form>
  );
}
