import { Spinner } from "@ashlar-ui/ui/components/spinner";

export default function SpinnerDemo() {
  return (
    <div class="flex flex-col items-start gap-3 text-ui">
      <span class="flex items-center gap-2 text-muted-foreground">
        <Spinner />
        Connecting to the broker…
      </span>
      <Spinner size={20} label="Loading trades" />
    </div>
  );
}
