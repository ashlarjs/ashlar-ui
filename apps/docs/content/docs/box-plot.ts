import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Comparing distributions: daily returns by strategy, slippage by venue",
    "Showing spread and outliers, not just averages",
  ],
  whenNotToUse: [
    "Readers unfamiliar with quartiles: show a mean with a range instead",
    "Fewer than about ten samples per group",
  ],
  accessibility: [
    'The plot is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Left and Right arrows move through the rows, PageUp and PageDown jump a tenth, Home and End go to the ends, Escape clears",
    "Each keyboard move reads the row out in a polite live region: the x value, then every series and its value",
    "The tooltip and announcement read max, Q3, median, Q1, min and the number of outliers",
  ],
  usage: {
    imports:
      'import { BarChart, Grid, XAxis, YAxis, ChartTooltip } from "@/components/ui/charts/bar-chart"\nimport { BoxPlot, boxPlotData } from "@/components/ui/charts/box-plot"',
    code: '<BarChart data={boxPlotData({ Trend: returns, Carry: returns2 })} yDomainMode="floating">\n  <Grid />\n  <BoxPlot />\n  <XAxis />\n  <YAxis />\n  <ChartTooltip />\n</BarChart>',
  },
  examples: [],
  notes: [
    {
      title: "Whiskers",
      body: "Whiskers reach the furthest samples within 1.5 × the interquartile range; samples beyond are drawn as outliers.",
    },
  ],
  api: [
    {
      name: "boxPlotData",
      description: "Rows from raw samples per group.",
      props: [
        {
          name: "groups",
          type: "Record<string, number[]>",
          description: "",
          required: true,
        },
      ],
    },
    {
      name: "boxPlotStats",
      description: "Quartiles, whiskers and outliers of one sample.",
      props: [
        {
          name: "values",
          type: "number[]",
          description: "",
          required: true,
        },
      ],
    },
    {
      name: "BoxPlot",
      description: "Goes inside `BarChart`.",
      props: [
        {
          name: "label",
          type: "string",
          description: "",
          default: '"Median"',
        },
        {
          name: "fill",
          type: "string",
          description: "",
        },
        {
          name: "widthRatio",
          type: "number",
          description: "Box width as a share of the band.",
          default: "0.8",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
