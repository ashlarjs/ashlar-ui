import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "An announcement for every page: a release, maintenance or an expiring trial.",
  ],
  whenNotToUse: [
    "A message about one form or section: use `Alert`.",
    "A passing confirmation: use a toast.",
  ],
  accessibility: [
    'Renders a `region` labelled "Announcement" so it can be found by landmark.',
    "The dismiss button has a label; the link keeps its text as its name.",
  ],
  usage: {
    imports: `import { Banner } from "@/components/ui/banner"`,
    code: `<Banner href="/changelog" storageKey="v2">
  Version 2 is out.
</Banner>`,
  },
  examples: [],
  notes: [
    {
      title: "Before paint",
      body: "Put `bannerScript(key)` in `<head>` so a dismissed banner never flashes on later visits.",
    },
  ],
  api: [
    {
      name: "BannerScript",
      props: [
        {
          name: "tone",
          type: '"primary" | "neutral" | "warning"',
          default: '"primary"',
        },
      ],
    },
    {
      name: "Banner",
      extends: "div",
      props: [
        {
          name: "href",
          type: "string",
          description: "Makes the whole bar a link.",
        },
        {
          name: "linkProps",
          type: 'Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children">',
          description:
            "Props for the whole-bar link, such as `target` or `rel`.",
        },
        {
          name: "storageKey",
          type: "string",
          description:
            "localStorage key that remembers a dismissal. Change it (add a version) to show a new message.",
        },
        {
          name: "dismissible",
          type: "boolean",
          description:
            "Shows the dismiss button. Defaults to on when `storageKey` is set.",
        },
        {
          name: "dismissLabel",
          type: "string",
          default: '"Dismiss announcement"',
          description: "Accessible name of the dismiss button.",
        },
        {
          name: "onDismiss",
          type: "() => void",
        },
      ],
    },
  ],
} satisfies ComponentDoc;
