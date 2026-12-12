import { Button } from "@ashlar-ui/ui/components/button"
import { Kbd } from "@ashlar-ui/ui/components/kbd"

export default function KbdInButton() {
  return (
    <div class="flex items-center gap-2">
      <Button variant="secondary">
        Save draft
        <Kbd>⌘S</Kbd>
      </Button>
      <Button variant="outline">
        Search
        <Kbd>/</Kbd>
      </Button>
    </div>
  );
}
