import { ColorPicker } from "@ashlar-ui/ui/components/color-picker";

const brand = [
  { value: "#0e7490", label: "Teal" },
  { value: "#4338ca", label: "Indigo" },
  { value: "#be123c", label: "Rose" },
  { value: "#b45309", label: "Amber" },
  { value: "#15803d", label: "Green" },
  { value: "#404040", label: "Graphite" },
];

export default function ColorPickerDemo() {
  return <ColorPicker label="Brand colour" defaultValue="#0e7490" presets={brand} name="brand" />;
}
