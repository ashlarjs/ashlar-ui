import { ColorPicker } from "@ashlar-ui/ui/components/color-picker";

export default function ColorPickerSwatchOnly() {
  return (
    <div class="flex items-center gap-3 text-ui">
      <ColorPicker label="Highlight" defaultValue="#facc15" showValue={false} />
      <ColorPicker label="Highlight, small" defaultValue="#22c55e" showValue={false} size="sm" />
    </div>
  );
}
