import { TagIcon } from "@ashlar-ui/ui/icons"
import { Badge } from "@ashlar-ui/ui/components/badge"

const tags = ["design", "accessibility", "motion"]

export default function BadgeAsLink() {
  return (
    <div class="flex flex-wrap items-center justify-center gap-2">
      {tags.map((tag) => (
        <Badge as="a" href={`#${tag}`}>
          <TagIcon />
          {tag}
        </Badge>
      ))}
    </div>
  );
}
