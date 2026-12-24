import type { ComponentDoc } from "@/lib/doc-types";

export default {
  "whenToUse": [
    "Show labeled branches entering and leaving a central node."
  ],
  "accessibility": [
    "All labels and values appear in reading order. Narrow containers lift the hub label above the paths."
  ],
  "usage": {
    "imports": "import { FlowDiagram } from \"@/components/ui/flow-diagram\"",
    "code": "<FlowDiagram label=\"Dispatch\" inputs={[{label:\"Queue\",value:12}]} hub={{label:\"Worker\"}} outputs={[{label:\"Done\",value:10},{label:\"Pending\",value:2}]} />"
  },
  "examples": [],
  "api": [
    {
      "name": "FlowDiagram",
      "props": [
        {
          "name": "label",
          "type": "string",
          "required": true
        },
        {
          "name": "inputs",
          "type": "readonly FlowNode[]",
          "required": true
        },
        {
          "name": "hub",
          "type": "FlowNode",
          "required": true
        },
        {
          "name": "outputs",
          "type": "readonly FlowNode[]",
          "required": true
        },
        {
          "name": "class",
          "type": "string",
          "description": "Classes for the root element.",
          "required": false
        },
        {
          "name": "animate",
          "type": "boolean",
          "description": "Plays a short shimmer once on load. On by default; reduced motion turns it off.",
          "required": false
        },
        {
          "name": "formatValue",
          "type": "(amount:number) => string",
          "description": "Formats values. Follows the locale by default.",
          "required": false
        }
      ]
    },
    {
      "name": "FlowNode",
      "props": [
        {
          "name": "label",
          "type": "string",
          "required": true
        },
        {
          "name": "value",
          "type": "number",
          "description": "A finite nonnegative weight. Omit for a configuration link."
        },
        {
          "name": "detail",
          "type": "string"
        },
        {
          "name": "symbol",
          "type": "FlowNode[\"symbol\"]"
        },
        {
          "name": "tone",
          "type": "\"success\" | \"danger\" | \"muted\""
        }
      ]
    }
  ]
} satisfies ComponentDoc;
