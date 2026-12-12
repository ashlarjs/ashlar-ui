import { ZoomPan, createZoomPan } from "@ashlar-ui/ui/components/image-zoom";

/** Pan and zoom inside a box, without the full-screen viewer. */
export default function ImageZoomPan() {
  const zoom = createZoomPan({ maxZoom: 6 });
  return (
    <div class="flex w-full max-w-md flex-col gap-2">
      <ZoomPan zoom={zoom} aria-label="Map" class="aspect-video overflow-hidden rounded-xl bg-muted">
        <img src="/examples/morning.svg" alt="" draggable={false} class="size-full object-cover" />
      </ZoomPan>
      <p class="text-ui-sm text-muted-foreground">
        Zoom {Math.round(zoom.view().scale * 100)}% · click to zoom, drag to pan, 0 to reset
      </p>
    </div>
  );
}
