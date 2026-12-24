import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Locate extracted fields in the supplied text and inspect missing evidence."],
  usage: {
    imports: 'import { SourceMap } from "@/components/ui/source-map"',
    code: "<SourceMap documentText={documentText} fields={fields} labels={labels} />",
  },
  examples: [],
  api: [
    {
      name: "SourceMap",
      props: [
        {
          name: "documentTitle",
          type: "string",
        },
        {
          name: "documentText",
          type: "string",
          required: true,
        },
        {
          name: "fields",
          type: "readonly SourceMapField[]",
          required: true,
        },
        {
          name: "selectedFieldId",
          type: "string | null",
        },
        {
          name: "onSelectField",
          type: "(fieldId: string | null) => void",
        },
        {
          name: "labels",
          type: "SourceMapLabels",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "SourceSpan",
      props: [
        {
          name: "start",
          type: "number",
          required: true,
        },
        {
          name: "end",
          type: "number",
          required: true,
        },
      ],
    },
    {
      name: "SourceMapField",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "label",
          type: "string",
          required: true,
        },
        {
          name: "typeLabel",
          type: "string",
          required: true,
        },
        {
          name: "value",
          type: "string | null",
          required: true,
        },
        {
          name: "span",
          type: "SourceSpan | null",
        },
        {
          name: "confidence",
          type: "number",
        },
        {
          name: "note",
          type: "string",
        },
      ],
    },
    {
      name: "SourceMapLabels",
      props: [
        {
          name: "documentHeading",
          type: "string",
          required: true,
        },
        {
          name: "fieldsHeading",
          type: "string",
          required: true,
        },
        {
          name: "notInInput",
          type: "string",
          required: true,
        },
        {
          name: "allFilter",
          type: "string",
          required: true,
        },
        {
          name: "groundedFilter",
          type: "string",
          required: true,
        },
        {
          name: "missingFilter",
          type: "string",
          required: true,
        },
        {
          name: "groundedCount",
          type: "string",
          required: true,
        },
        {
          name: "missingCount",
          type: "string",
          required: true,
        },
        {
          name: "clearSelection",
          type: "string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
