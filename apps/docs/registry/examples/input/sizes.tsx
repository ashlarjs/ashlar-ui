import { Button } from "@ashlar-ui/ui/components/button"
import { Input } from "@ashlar-ui/ui/components/input"

const sizes = [
  { size: "xs", label: "Extra small" },
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function InputSizes() {
  return (
    <div class="flex w-full max-w-sm flex-col gap-3">
      {sizes.map(({ size, label }) => (
        <div class="flex items-center gap-2">
          <Input size={size} placeholder={label} aria-label={label} />
          <Button variant="secondary" size={size}>
            Save
          </Button>
        </div>
      ))}
    </div>
  );
}
