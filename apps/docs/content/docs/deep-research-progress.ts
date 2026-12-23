import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Follow sources as they contribute to sections of a report."],
  usage: {
    imports: 'import { DeepResearchProgress } from "@/components/ui/deep-research-progress"',
    code: "<DeepResearchProgress question={question} status={status} sources={sources} sections={sections} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "DeepResearchProgress",
      props: [
        {
          name: "question",
          type: "string",
          required: true,
        },
        {
          name: "status",
          type: '"researching" | "complete" | "stopped" | "error"',
          required: true,
        },
        {
          name: "activity",
          type: "string",
        },
        {
          name: "sources",
          type: 'Array<{ id: string; title: string; domain: string; snippet?: string; status: "queued" | "reading" | "cited" | "discarded"; sectionIds: string[]; }>',
          required: true,
        },
        {
          name: "sections",
          type: 'Array<{ id: string; title: string; status: "pending" | "writing" | "complete"; content: string; progress?: number; }>',
          required: true,
        },
        {
          name: "selectedSourceId",
          type: "string | null",
        },
        {
          name: "selectedSectionId",
          type: "string | null",
        },
        {
          name: "onSelectSource",
          type: "(id: string | null) => void",
        },
        {
          name: "onSelectSection",
          type: "(id: string | null) => void",
        },
        {
          name: "labels",
          type: '{ status: Record<"researching" | "complete" | "stopped" | "error", string>; sourceStatus: Record<"queued" | "reading" | "cited" | "discarded", string>; sectionStatus: Record<"pending" | "writing" | "complete", string>; sourcesHeading: string; reportHeading: string; pendingSection: string; clearSelection: string; emptySources: string; graphLabel: string; }',
          required: true,
        },
        {
          name: "class",
          type: "string",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
