import { Badge, BadgeAvatar } from "@ashlar-ui/ui/components/badge"

const vendors = [
  { initial: "A", name: "Acme Hosting" },
  { initial: "N", name: "Northwind" },
  { initial: "L", name: "Linear" },
]

export default function BadgeWithAvatar() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-2">
      {vendors.map((vendor) => (
        <Badge>
          <BadgeAvatar>{vendor.initial}</BadgeAvatar>
          {vendor.name}
        </Badge>
      ))}
    </div>
  );
}
