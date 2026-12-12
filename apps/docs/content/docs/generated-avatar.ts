import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "A stable picture for accounts without a photo; the same seed always draws the same face.",
  ],
  whenNotToUse: [
    "A real photo: use `Avatar`.",
    "Picking traits by hand: use `AvatarGenerator`.",
  ],
  accessibility: [
    "Decorative by default; pass `alt` when the avatar stands for a person on its own.",
  ],
  usage: {
    imports: `import { GeneratedAvatar } from "@/components/ui/generated-avatar"`,
    code: `<GeneratedAvatar seed={user.id} />`,
  },
  examples: [],
  api: [
    {
      name: "GeneratedAvatarImage",
      extends: "svg",
      props: [
        {
          name: "title",
          type: "string",
          description:
            "Accessible name. Without it the avatar is decorative (`aria-hidden`), for use next to a visible name.",
        },
      ],
    },
    {
      name: "GeneratedAvatar",
      props: [
        {
          name: "size",
          type: 'AvatarProps["size"] | number',
          description: "An `Avatar` size, or a pixel size for big previews.",
        },
        {
          name: "title",
          type: "string",
          description: "Accessible name. Without it the avatar is decorative.",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
