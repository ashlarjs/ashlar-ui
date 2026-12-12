import { TextShimmer } from "@ashlar-ui/ui/components/text-shimmer";

export default function TextShimmerDemo() {
  return (
    <div class="flex flex-col items-start gap-3">
      <TextShimmer class="text-ui">Generating summary…</TextShimmer>
      <TextShimmer as="p" class="text-ui-xl font-semibold" duration={3} spread={20}>
        Searching 1,204 documents
      </TextShimmer>
    </div>
  );
}
