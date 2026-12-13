import { Button } from "@ashlar-ui/ui/components/button";

export default function ButtonDemo() {
  return (
    <div class="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:justify-center">
      <Button>Save changes</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="outline">Export</Button>
      <Button variant="ghost">More</Button>
    </div>
  );
}
