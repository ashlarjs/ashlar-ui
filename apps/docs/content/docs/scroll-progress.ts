import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["How far through an article or panel the reader is."],
  whenNotToUse: ["Task progress: use `Progress`."],
  accessibility: [
    'A `progressbar` labelled "Reading progress"; it follows scroll without animation under reduced motion.',
  ],
  usage: {
    imports: `import { ScrollProgress } from "@/components/ui/scroll-progress"`,
    code: `<ScrollProgress />`,
  },
  examples: [],
  api: [
    {
      name: "ScrollProgress",
      props: [],
    },
  ],
} satisfies ComponentDoc;
