// Every page under src/routes/docs renders inside the docs layout. With the Pro checkout, the
// sidebar is AshlarUI Pro's SidebarIndex and Option/Alt+Click opens links in Pro's Glance; without
// it, Quartzdocs' own sidebar renders directly.
import type { ParentProps } from "solid-js";
import { DocsLayout } from "quartzdocs";
import { ProGlance } from "@/components/site/docs-glance";
import { ProSidebar } from "@/components/site/docs-sidebar";

export default function Docs(props: ParentProps) {
  return (
    <ProGlance>
      <DocsLayout sidebar={ProSidebar ? <ProSidebar /> : undefined}>{props.children}</DocsLayout>
    </ProGlance>
  );
}
