import { createSignal } from "solid-js";
import { ColorPicker } from "@ashlar-ui/ui/components/color-picker";

const accents = [
  { value: "#0e7490", label: "Teal" },
  { value: "#4338ca", label: "Indigo" },
  { value: "#be123c", label: "Rose" },
  { value: "#b45309", label: "Amber" },
  { value: "#15803d", label: "Green" },
];

export default function ColorPickerInlinePresets() {
  const [accent, setAccent] = createSignal("#4338ca");
  return <ColorPicker label="Accent" value={accent()} onChange={setAccent} presets={accents} inlinePresets />;
}
