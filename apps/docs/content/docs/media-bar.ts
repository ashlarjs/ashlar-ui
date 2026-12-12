import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "Playback you control elsewhere, such as reading a page aloud: status, play/pause, skip and stop.",
    "Showing which block is being read with `markSpeaking`.",
  ],
  whenNotToUse: [
    "A full audio or video player: use the player's own controls.",
  ],
  accessibility: [
    `The bar is a labelled region ("Media controls"); the status is a polite live region.`,
    "Every button has a label; play/pause says what pressing it will do.",
    `Progress reads as "Part 2 of 8".`,
  ],
  usage: {
    imports: `import { MediaBar } from "@/components/ui/media-bar"`,
    code: "<MediaBar playing={playing()} onPlayingChange={setPlaying} onStop={stop} />",
  },
  composition: "MediaBar",
  examples: [
    {
      id: "states",
      title: "States",
    },
    {
      id: "skip",
      title: "Skip and Progress",
    },
    {
      id: "speaking",
      title: "Speaking Block",
      description: "The theme styles `[data-speaking]` with the accent fill and a soft ring.",
    },
  ],
  api: [
    {
      name: "MediaBar",
      extends: "div",
      props: [
        {
          name: "playing",
          type: "boolean",
        },
        {
          name: "onPlayingChange",
          type: "(playing: boolean) => void",
        },
        {
          name: "onStop",
          type: "() => void",
        },
        {
          name: "onSkipBack",
          type: "() => void",
        },
        {
          name: "onSkipForward",
          type: "() => void",
        },
        {
          name: "activity",
          type: `"reading" | "playing"`,
          default: `"reading"`,
        },
        {
          name: "status",
          type: "JSX.Element",
        },
        {
          name: "current",
          type: "number",
        },
        {
          name: "total",
          type: "number",
        },
        {
          name: "placement",
          type: `"stack" | "inline"`,
          default: `"stack"`,
        },
        {
          name: "order",
          type: "number",
          default: "0",
        },
      ],
    },
    {
      name: "markSpeaking",
      description: "Marks the block being read with `data-speaking` and scrolls it into view; `null` clears it.",
      props: [
        {
          name: "el",
          type: "Element | null",
        },
        {
          name: "options.scroll",
          type: "boolean",
          default: "true",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
