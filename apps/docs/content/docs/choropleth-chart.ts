import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A value per region where geography matters: returns by market, volume by country",
    "Pointing out places on top of the regions with `markers`",
  ],
  whenNotToUse: [
    "Comparing values precisely: big regions dominate, use [Bar Chart](/docs/bar-chart)",
    "Fewer than about five regions: a list or bar chart says more",
    "Values that are totals per region of very different sizes: normalise them first",
  ],
  accessibility: [
    'The chart is a focusable `group` with `aria-roledescription="chart"`, named by `aria-label`',
    "Arrow keys move through the items, Home and End go to the ends, Escape clears",
    "Arrow keys visit regions that have values in alphabetical order, then the markers; each is read out with its value",
    "Zoom has labelled buttons as well as the wheel and drag, and the shades come with a legend",
  ],
  usage: {
    imports:
      'import { ChoroplethChart } from "@/components/ui/charts/choropleth-chart"',
    code: '<ChoroplethChart data={countries} scale="diverging" aria-label="Index return by country" />',
  },
  examples: [],
  notes: [
    {
      title: "Map data",
      body: "Pass any GeoJSON FeatureCollection. For world or country maps, convert a TopoJSON file such as Natural Earth's with `topojson-client` and pass the result. The demo uses a few hand-drawn regions so it ships no map data.",
    },
    {
      title: "Projection",
      body: "The map is fitted to the chart with Mercator by default. Pass any d3-geo projection factory, such as `geoEqualEarth`, to change it.",
    },
  ],
  api: [
    {
      name: "ChoroplethChart",
      props: [
        {
          name: "data",
          type: "ChoroplethData",
          description: "A GeoJSON FeatureCollection.",
          required: true,
        },
        {
          name: "valueKey",
          type: "string",
          description: "Property holding the value.",
          default: '"value"',
        },
        {
          name: "nameKey",
          type: "string",
          description: "",
          default: '"name"',
        },
        {
          name: "value",
          type: "(feature) => number | undefined",
          description: "Computes the value instead of reading `valueKey`.",
        },
        {
          name: "scale",
          type: '"sequential" | "diverging"',
          description: "",
          default: '"sequential"',
        },
        {
          name: "color",
          type: "string",
          description: "",
          default: "var(--chart-1)",
        },
        {
          name: "levels",
          type: "number",
          description: "Shades per side.",
          default: "5",
        },
        {
          name: "projection",
          type: "() => GeoProjection",
          description: "",
          default: "geoMercator",
        },
        {
          name: "graticule",
          type: "boolean",
          description: "",
          default: "true",
        },
        {
          name: "markers",
          type: "{ coordinates: [lon, lat]; label: string; color?: string }[]",
          description: "",
        },
        {
          name: "zoom",
          type: "boolean",
          description: "Buttons, wheel zoom and drag to pan.",
          default: "false",
        },
        {
          name: "maxZoom",
          type: "number",
          description: "",
          default: "6",
        },
        {
          name: "showLegend",
          type: "boolean",
          description: "",
          default: "true",
        },
        {
          name: "formatValue",
          type: "(value: number) => string",
          description: "",
        },
        {
          name: "aspectRatio",
          type: "string",
          description: "",
          default: '"16 / 9"',
        },
        {
          name: "aria-label",
          type: "string",
          description: "",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
