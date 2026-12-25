import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["Fill template variables and preview the final instruction before use."],
  usage: {
    imports: 'import { PromptLibrary } from "@/components/ui/prompt-library"',
    code: "<PromptLibrary templates={templates} selectedId={selectedId} values={values} labels={labels} onSelectTemplate={onSelectTemplate} onValueChange={onValueChange} onResetValues={onResetValues} onUse={onUse} />",
  },
  examples: [],
  api: [
    {
      name: "PromptLibrary",
      props: [
        {
          name: "maxLength",
          type: "number",
        },
        {
          name: "templates",
          type: "PromptTemplate[]",
          required: true,
        },
        {
          name: "selectedId",
          type: "string",
          required: true,
        },
        {
          name: "values",
          type: "Record<string, string>",
          required: true,
        },
        {
          name: "labels",
          type: "PromptLibraryLabels",
          required: true,
        },
        {
          name: "onSelectTemplate",
          type: "(id: string) => void",
          required: true,
        },
        {
          name: "onValueChange",
          type: "(key: string, value: string) => void",
          required: true,
        },
        {
          name: "onResetValues",
          type: "() => void",
          required: true,
        },
        {
          name: "onUse",
          type: "(assembled: string, template: PromptTemplate) => void",
          required: true,
        },
        { name: "class", type: "string", description: "Classes for the root element." },
      ],
    },
    {
      name: "PromptTemplate",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
        },
        {
          name: "title",
          type: "string",
          required: true,
        },
        {
          name: "category",
          type: "string",
        },
        {
          name: "body",
          type: "string",
          required: true,
        },
        {
          name: "placeholders",
          type: "Record<string, string>",
        },
      ],
    },
    {
      name: "PromptLibraryLabels",
      props: [
        {
          name: "searchPlaceholder",
          type: "string",
          required: true,
        },
        {
          name: "tooLong",
          type: "string",
        },
        {
          name: "emptyTemplates",
          type: "string",
          required: true,
        },
        {
          name: "fillHeading",
          type: "string",
          required: true,
        },
        {
          name: "assembledHeading",
          type: "string",
          required: true,
        },
        {
          name: "progress",
          type: "(filled: number, total: number) => string",
          required: true,
        },
        {
          name: "ready",
          type: "string",
          required: true,
        },
        {
          name: "usePrompt",
          type: "string",
          required: true,
        },
        {
          name: "reset",
          type: "string",
          required: true,
        },
        {
          name: "variableInputLabel",
          type: "(name: string) => string",
          required: true,
        },
        {
          name: "varCount",
          type: "(count: number) => string",
          required: true,
        },
      ],
    },
  ],
} satisfies ComponentDoc;
