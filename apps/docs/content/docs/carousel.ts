import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: ["A row of slides that readers swipe or step through."],
  whenNotToUse: [
    "Content everyone must see: lay it out on the page.",
    "An endless decorative strip: use `Marquee`.",
  ],
  accessibility: [
    'A `region` with `aria-roledescription="carousel"`; each slide says "slide 2 of 3".',
    "Left and Right step slides; the arrow and dot buttons are labelled.",
  ],
  rtl: true,
  usage: {
    imports: `import { Carousel, CarouselContent, CarouselDots, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"`,
    code: `<Carousel>
  <CarouselContent>
    <CarouselItem>…</CarouselItem>
  </CarouselContent>
  <CarouselPrevious /> <CarouselNext />
</Carousel>`,
  },
  examples: [
    { id: "cards", title: "Several per view", description: "Size items with a basis class to show more than one at a time." },
    { id: "loop", title: "Looping, with an index", description: "`loop` wraps from the last item to the first; `onIndexChange` reports where you are." },
  ],
  api: [
    {
      name: "Carousel",
      extends: "div",
      props: [
        {
          name: "orientation",
          type: "Orientation",
        },
        {
          name: "loop",
          type: "boolean",
          description:
            "Wrap from the last slide to the first with the buttons and keys.",
        },
        {
          name: "onIndexChange",
          type: "(index: number) => void",
          description:
            "Called with the index of the slide nearest the start edge.",
        },
      ],
    },
    {
      name: "CarouselContent",
      props: [],
    },
    {
      name: "CarouselItem",
      props: [],
    },
    {
      name: "CarouselPrevious",
      props: [],
    },
    {
      name: "CarouselNext",
      props: [],
    },
    {
      name: "CarouselDots",
      props: [],
    },
  ],
} satisfies ComponentDoc;
