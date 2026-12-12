import { TextType } from "@ashlar-ui/ui/components/text-type";

export default function TextTypeDemo() {
  return (
    <h2 class="max-w-md text-2xl font-semibold tracking-tight text-balance">
      One place to{" "}
      <TextType
        class="text-muted-foreground"
        text={["track every deploy.", "catch every regression.", "explain every spike."]}
      />
    </h2>
  );
}
