import { ImageZoom } from "@ashlar-ui/ui/components/image-zoom";

export default function ImageZoomDemo() {
  return (
    <div class="flex flex-wrap items-start gap-4">
      <ImageZoom src="/examples/dusk.svg" alt="Hills at dusk" class="w-72" caption="Click to open, then scroll or pinch to zoom." />
      <ImageZoom src="/examples/night.svg" alt="Hills at night" class="w-36" />
    </div>
  );
}
