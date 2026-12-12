import type { ComponentDoc } from "@/lib/doc-types";

export default {
  whenToUse: [
    "The top of an app page: its title, one line of description and its actions.",
  ],
  whenNotToUse: [
    "A section inside a page: use a heading.",
    "A settings group: use `SettingsSectionHeader`.",
  ],
  accessibility: [
    "The title is the page's `h1`; keep one per page.",
    "Actions follow the title in reading and tab order.",
  ],
  usage: {
    imports: `import { PageHeader, PageHeaderActions, PageHeaderContent, PageHeaderDescription, PageHeaderTitle } from "@/components/ui/page-header"`,
    code: `<PageHeader>
  <PageHeaderContent>
    <PageHeaderTitle>Members</PageHeaderTitle>
    <PageHeaderDescription>People who can open this workspace.</PageHeaderDescription>
  </PageHeaderContent>
  <PageHeaderActions>…</PageHeaderActions>
</PageHeader>`,
  },
  examples: [],
  api: [
    {
      name: "PageHeader",
      props: [],
    },
    {
      name: "PageHeaderContent",
      props: [],
    },
    {
      name: "PageHeaderEyebrow",
      props: [],
    },
    {
      name: "PageHeaderTitle",
      props: [],
    },
    {
      name: "PageHeaderDescription",
      props: [],
    },
    {
      name: "PageHeaderActions",
      props: [],
    },
  ],
} satisfies ComponentDoc;
