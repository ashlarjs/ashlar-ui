import { TagGroup, type TagColor } from "@ashlar-ui/ui/components/tag-group";

const COLORS: TagColor[] = ["default", "blue", "green", "orange", "red", "purple", "pink", "yellow", "brown"];

export default function TagGroupColors() {
  return (
    <div class="flex flex-col items-start gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <TagGroup aria-label={`Colours, ${size}`} size={size} items={COLORS.map((c) => ({ id: c, label: c, color: c }))} />
      ))}
    </div>
  );
}
