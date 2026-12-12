import { TextRotate } from "@ashlar-ui/ui/components/text-rotate";

export default function TextRotateDemo() {
  return (
    <h2 class="text-2xl font-semibold tracking-tight">
      Built for <TextRotate class="text-muted-foreground" words={["teams", "agencies", "founders", "operators"]} />
    </h2>
  );
}
