import { Kbd } from "@ashlar-ui/ui/components/kbd"

export default function KbdSizes() {
  return (
    <div class="flex items-center gap-3">
      <Kbd size="sm">esc</Kbd>
      <Kbd>⌘K</Kbd>
      <Kbd size="lg">Enter</Kbd>
    </div>
  );
}
