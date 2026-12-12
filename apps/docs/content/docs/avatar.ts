import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A person or an agent next to their name, in lists, comments and headers.",
  ],
  whenNotToUse: [
    "A picture with no person behind it: use `img`.",
    "A generated pattern for an account without a photo: use `GeneratedAvatar`.",
  ],
  accessibility: [
    "With `name` the avatar is an image named after the person; initials are hidden from screen readers.",
    "The status is part of the accessible name, not only a coloured dot.",
    "The agent's twinkle stops under reduced motion.",
  ],
  usage: {
    imports: `import { Avatar, AvatarGroup } from "@/components/ui/avatar"`,
    code: `<Avatar name="Mara Lindqvist" src="/mara.jpg" status="online" />`,
  },
  examples: [
    { id: "sizes", title: "Sizes" },
    { id: "tints", title: "Initial tints", description: "Each name gets the same tint every time; pass `seed` to keep it across renames." },
    { id: "photo", title: "Photo and fallback", description: "Initials show while the picture loads, and stay if it fails." },
    { id: "shapes", title: "Shapes and presence" },
  ],
  api: [
    {
      name: "Avatar",
      extends: "span",
      props: [
        {
          name: "variant",
          type: '"default" | "ghost"',
          default: '"default"',
        },
        {
          name: "shape",
          type: '"circle" | "rounded"',
          default: '"circle"',
        },
        {
          name: "size",
          type: "AvatarSizeProp | null",
        },
        {
          name: "name",
          type: "string",
          description:
            "Who it is: initials, the accessible name and the tint come from it.",
        },
        {
          name: "src",
          type: "string",
          description:
            "The picture. Initials show while it loads and stay when it fails.",
        },
        {
          name: "status",
          type: '"online" | "away" | "busy" | "offline"',
          description:
            'A presence dot, also added to the accessible name ("Mara Lindqvist, online").',
        },
        {
          name: "kind",
          type: '"person" | "agent"',
          description:
            "`agent` draws a 3×3 pixel mark from `seed` instead of initials.",
        },
        {
          name: "seed",
          type: "string",
          default: "name",
          description:
            "What the tint and an agent's mark come from. Pass a stable id so a rename keeps them.",
        },
        {
          name: "working",
          type: "boolean",
          description:
            "Agent only: the mark twinkles in a diagonal wave while it works. Still under reduced motion.",
        },
        {
          name: "fallbackDelay",
          type: "number",
          description:
            "Delay in ms before the fallback shows, to avoid a flash on fast loads.",
        },
      ],
    },
    {
      name: "AvatarImage",
      props: [],
    },
    {
      name: "AvatarFallback",
      props: [],
    },
    {
      name: "AvatarStatus",
      props: [],
    },
    {
      name: "AvatarGroup",
      extends: "div",
      props: [
        {
          name: "size",
          type: "AvatarSizeProp",
        },
        {
          name: "shape",
          type: '"circle" | "rounded"',
        },
        {
          name: "variant",
          type: '"default" | "ghost"',
        },
        {
          name: "max",
          type: "number",
          description:
            'How many avatars show before the rest becomes a "+N" tile.',
        },
        {
          name: "total",
          type: "number",
          description:
            'How many there are in all, when you pass only the first few; "+N" counts from it.',
        },
      ],
    },
    {
      name: "AvatarGroupCount",
      props: [],
    },
  ],
} satisfies ComponentDoc;
