import type { ComponentDoc } from "@/lib/doc-types";

export default {
  "whenToUse": [
    "Compare two passages and restore one change at a time."
  ],
  "accessibility": [
    "Tab to a change and press Space to select it. Activate the restore button to apply it."
  ],
  "usage": {
    "imports": "import { InlineDiff } from \"@/components/ui/inline-diff\"",
    "code": "<InlineDiff original={original} value={draft()} onChange={setDraft} />"
  },
  "examples": [],
  "api": [
    {
      "name": "InlineDiff",
      "props": [
        {
          "name": "original",
          "type": "string",
          "description": "The unchanged source.",
          "required": true
        },
        {
          "name": "value",
          "type": "string",
          "description": "The current editable text.",
          "required": true
        },
        {
          "name": "onChange",
          "type": "(value: string) => void",
          "description": "Update your draft with the new text.",
          "required": true
        },
        {
          "name": "labels",
          "type": "Partial<UiMessages[\"inlineDiff\"]>",
          "description": "Override the built-in words. They follow LocaleProvider by default.",
          "required": false
        },
        {
          "name": "maxLength",
          "type": "number",
          "description": "Prevent a partial restore from exceeding the field limit.",
          "required": false
        },
        {
          "name": "disabled",
          "type": "boolean",
          "description": "Prevent edits while saving.",
          "required": false
        },
        {
          "name": "class",
          "type": "string",
          "description": "Classes for the root element.",
          "required": false
        }
      ]
    }
  ]
} satisfies ComponentDoc;
