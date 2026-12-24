import type { ComponentDoc } from "@/lib/doc-types";

export default {
  "whenToUse": [
    "Check a transcription against its source and undo a correction."
  ],
  "accessibility": [
    "Tab to a change and press Space to select it. Activate the restore button to apply it."
  ],
  "usage": {
    "imports": "import { ExtractionField } from \"@/components/ui/extraction-field\"",
    "code": "<ExtractionField original={original} value={draft()} onChange={setDraft} label=\"Question\" source=\"Page 3\" onSource={showPage} />"
  },
  "examples": [],
  "api": [
    {
      "name": "ExtractionField",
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
          "type": "Partial<UiMessages[\"extractionField\"] & UiMessages[\"inlineDiff\"]>",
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
          "name": "label",
          "type": "string",
          "description": "Visible field name.",
          "required": true
        },
        {
          "name": "source",
          "type": "string",
          "description": "Short reference to a page or record.",
          "required": true
        },
        {
          "name": "onSource",
          "type": "(field: HTMLTextAreaElement) => void",
          "description": "Open the evidence and retain the field for return focus.",
          "required": true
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
