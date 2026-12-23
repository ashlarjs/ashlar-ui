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
    "code": "<InlineDiff original={original} value={draft()} onChange={setDraft} labels={labels} />"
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
          "type": "InlineDiffProps[\"labels\"]",
          "description": "Localized actions and descriptions for insertions and deletions.",
          "required": true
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
        }
      ]
    }
  ]
} satisfies ComponentDoc;
