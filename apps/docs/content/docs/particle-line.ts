import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The one headline series on a landing view or report cover, where the entrance is part of the message",
    "A fund's NAV or an index close that people see once per visit",
  ],
  whenNotToUse: [
    "Dashboards that re-render often: the effect replays on every mount, use [Line](/docs/line-chart)",
    "Several series at once: one particle line per chart reads best",
    "Anywhere motion would distract from reading values",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Left and Right arrows move through the rows, PageUp and PageDown jump a tenth, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the row out in a polite live region: the x value, then every series and its value",
    "The SVG is `aria-hidden`; the tooltip, crosshair and dots follow the keyboard as they follow the pointer",
    "Under reduced motion there are no particles at all: the line appears with the chart's fade",
    "The particles sit on a hidden canvas; the resting line is an ordinary SVG `Line`, so the tooltip, legend and keyboard behave the same",
  ],
  usage: {
    imports:
      'import { LineChart, Line, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/line-chart"\nimport { ParticleLine } from "@/components/ui/charts/particle-line"',
    code: '<LineChart data={rows} aria-label="Fund NAV" yDomainMode="floating">\n  <Grid />\n  <ParticleLine dataKey="nav" effect="assemble" />\n  <XAxis />\n  <YAxis />\n  <ChartTooltip />\n</LineChart>',
  },
  examples: [
    {
      id: "comet",
      title: "Comet",
      description:
        '`effect="comet"` streams embers behind the head; `colors` sets the palette along the line.',
    },
  ],
  notes: [
    {
      title: "Effects",
      body: "`assemble` gathers a swarm onto the line as the front passes. `comet` streams a long tail behind the head. `stardust` leaves dust that rises and lingers. On dark surfaces particles add light; on light ones they paint normally so they stay visible.",
    },
    {
      title: "Cost",
      body: "The canvas exists only while the reveal plays, about two seconds, and is removed afterwards. Particle count is capped at 6,000.",
    },
  ],
  api: [
    {
      name: "ParticleLine",
      description: "Goes inside `LineChart` or `ComposedChart`.",
      props: [
        {
          name: "dataKey",
          type: "string",
          description: "",
          required: true,
        },
        {
          name: "label",
          type: "string",
          description: "",
        },
        {
          name: "effect",
          type: '"assemble" | "comet" | "stardust"',
          description: "",
          default: '"assemble"',
        },
        {
          name: "colors",
          type: "string[]",
          description:
            "Colours along the line, left to right. The first is the resting stroke.",
          default: "var(--chart-3), var(--chart-1), var(--chart-5)",
        },
        {
          name: "duration",
          type: "number",
          description: "Time for the front to cross, in ms.",
          default: "1100",
        },
        {
          name: "delay",
          type: "number",
          description: "In ms.",
          default: "0",
        },
        {
          name: "density",
          type: "number",
          description: "Particles per px of line.",
          default: "1.2",
        },
        {
          name: "spread",
          type: "number",
          description: "How far particles travel, in px.",
          default: "120",
        },
        {
          name: "strokeWidth",
          type: "number",
          description: "",
          default: "2.5",
        },
        {
          name: "curve",
          type: "CurveFactory",
          description: "",
          default: "curveMonotoneX",
        },
        {
          name: "yAxisId",
          type: "string",
          description: "",
          default: '"left"',
        },
      ],
    },
  ],
} satisfies ComponentDoc;
