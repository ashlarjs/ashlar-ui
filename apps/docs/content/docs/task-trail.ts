import type { ComponentDoc } from "@/lib/doc-types";

export default {
  "whenToUse": [
    "Follow a running task and expand its recent steps."
  ],
  "accessibility": [
    "The summary announces step changes. The elapsed time stays outside the live region."
  ],
  "usage": {
    "imports": "import { TaskTrail } from \"@/components/ui/task-trail\"",
    "code": "<TaskTrail steps={[\"Read the file\", \"Check answers\"]} count=\"2 / 4\" />"
  },
  "examples": [],
  "api": [
    {
      "name": "TaskTrail",
      "props": [
        {
          "name": "steps",
          "type": "readonly string[]",
          "description": "Pass steps in order. The last one is current.",
          "required": true
        },
        {
          "name": "count",
          "type": "string",
          "description": "A short progress label.",
          "required": false
        },
        {
          "name": "startedAt",
          "type": "number",
          "description": "Start time in Unix milliseconds. Omit it to hide the clock.",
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
