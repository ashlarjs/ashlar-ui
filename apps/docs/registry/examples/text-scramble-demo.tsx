import { createSignal } from "solid-js";
import { Button } from "@ashlar-ui/ui/components/button";
import { TextScramble } from "@ashlar-ui/ui/components/text-scramble";

const WORDS = ["CONNECTING", "SYNCING", "UP TO DATE"];

export default function TextScrambleDemo() {
  const [i, setI] = createSignal(0);
  return (
    <div class="flex flex-col items-start gap-4">
      <TextScramble value={WORDS[i()]!} scrambleOnMount class="font-mono text-ui-lg font-medium" />
      <Button size="sm" variant="secondary" onClick={() => setI((n) => (n + 1) % WORDS.length)}>
        Next state
      </Button>
    </div>
  );
}
