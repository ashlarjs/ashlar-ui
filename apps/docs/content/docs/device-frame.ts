import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Showing how a page or component looks on a phone, a tablet or a desktop window, at the device's real width",
    "Marketing and docs pages that show a responsive layout, with the breakpoints it really uses",
  ],
  whenNotToUse: [
    "A screenshot that is already sized: use `Window Frame`",
    "Testing a layout: the browser's own device mode emulates touch, pixel ratio and the user agent as well",
  ],
  accessibility: [
    "With `src`, the screen is an iframe named by `title`, so screen readers announce what it shows",
    "The status bar, island and home indicator are decoration and hidden from screen readers",
    "Scaling draws the device smaller; it doesn't change what is inside, so text and focus behave as on the device",
  ],
  usage: {
    imports: `import { DeviceFrame } from "@/components/ui/device-frame"`,
    code: `<DeviceFrame device="phone" src="/checkout" title="Checkout on a phone" maxHeight={640} />`,
  },
  examples: [
    {
      id: "devices",
      title: "Devices",
      description: "The same page on a phone and on a tablet turned sideways: each lays it out at its own width.",
    },
  ],
  notes: [
    {
      title: "Real sizes",
      body: "A phone is 390 × 844, a tablet 820 × 1180 and a desktop window 1280 × 800, in CSS pixels. The status bar and home indicator sit outside the viewport, as on the device, so a phone's page gets 390 × 763. The device never stretches: it only scales down, to the column's width and to `maxHeight`.",
    },
    {
      title: "Iframe or children",
      body: "With `src` the screen is an iframe, so media queries and `sm:`/`md:` breakpoints inside it see the device's width. Children render in a size container instead: container queries respond, media queries still see the page.",
    },
  ],
  api: [
    {
      name: "DeviceFrame",
      extends: "div",
      props: [
        { name: "device", type: '"phone" | "tablet" | "desktop"', default: '"phone"', description: "Which device to draw." },
        { name: "orientation", type: '"portrait" | "landscape"', default: '"portrait"', description: "Phone and tablet only. A landscape phone hides its status bar." },
        { name: "src", type: "string", description: "A page to show in the screen, in an iframe at the device's viewport size." },
        { name: "title", type: "string", description: "Names the iframe; the desktop window also shows it in its title bar." },
        { name: "maxHeight", type: "number", description: "The tallest the device may be drawn, in CSS pixels. It scales down to fit." },
        { name: "frameClass", type: "string", description: "Class for the device body (bezel or window) rather than the outer sizing box." },
      ],
      dataAttributes: [
        { name: "data-device", description: '`"phone"`, `"tablet"` or `"desktop"`.' },
        { name: "data-orientation", description: "`portrait` or `landscape`; absent on the desktop." },
      ],
    },
  ],
} satisfies ComponentDoc;
