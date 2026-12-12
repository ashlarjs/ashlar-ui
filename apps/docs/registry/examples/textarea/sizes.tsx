import { Textarea } from "@ashlar-ui/ui/components/textarea"

export default function TextareaSizes() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-3">
      <Textarea size="sm" placeholder="Small" aria-label="Small" />
      <Textarea placeholder="Default" aria-label="Default" />
      <Textarea size="lg" placeholder="Large" aria-label="Large" />
    </div>
  );
}
