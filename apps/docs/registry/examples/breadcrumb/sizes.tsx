import { BreadcrumbTrail } from "@ashlar-ui/ui/components/breadcrumb"

const items = [{ label: "Workspace", href: "#" }, { label: "Projects", href: "#" }, { label: "Atlas" }]

export default function BreadcrumbSizes() {
  return (
    <div class="flex flex-col items-center gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <BreadcrumbTrail size={size} items={items} />
      ))}
    </div>
  );
}
