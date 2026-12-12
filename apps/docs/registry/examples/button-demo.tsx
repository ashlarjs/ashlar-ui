import { Button } from "@ashlar-ui/ui/components/button";

export default function ButtonDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Button>Save changes</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="outline">Export</Button>
      <Button variant="ghost">More</Button>
    </div>
  );
}
