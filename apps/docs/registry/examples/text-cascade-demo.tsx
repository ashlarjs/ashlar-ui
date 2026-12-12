import { createSignal } from "solid-js";
import { CheckIcon } from "@ashlar-ui/ui/icons";
import { Button } from "@ashlar-ui/ui/components/button";
import { TextCascade } from "@ashlar-ui/ui/components/text-cascade";

export default function TextCascadeDemo() {
  const [saved, setSaved] = createSignal(false);
  return (
    <Button
      onClick={() => {
        setSaved(true);
        setTimeout(() => setSaved(false), 1600);
      }}
    >
      {saved() && <CheckIcon data-icon="inline-start" />}
      <TextCascade text={saved() ? "Saved" : "Save changes"} />
    </Button>
  );
}
