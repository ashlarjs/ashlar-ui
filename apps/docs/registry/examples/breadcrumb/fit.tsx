import { BreadcrumbTrail } from "@ashlar-ui/ui/components/breadcrumb"

const path = [
  { label: "Drive", href: "#" },
  { label: "Shared with the design team", href: "#" },
  { label: "Quarterly planning", href: "#" },
  { label: "Launch reviews and retrospectives", href: "#" },
  { label: "Spring launch retrospective notes.md" },
]

export default function BreadcrumbFit() {
  return (
    <div class="w-full max-w-md resize-x overflow-hidden rounded-lg p-2 shadow-[inset_0_0_0_1px_var(--border)]">
      <BreadcrumbTrail items={path} maxItems={10} fit />
    </div>
  );
}
