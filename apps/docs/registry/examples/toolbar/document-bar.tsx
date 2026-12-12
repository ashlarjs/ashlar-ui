import { DownloadIcon, UndoIcon, UploadIcon } from "@ashlar-ui/ui/icons"
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@ashlar-ui/ui/components/toolbar"

export default function ToolbarDocumentBar() {
  return (
    <div class="frame-xl frame-inset-2 w-full max-w-lg bg-card px-2 shadow-raised">
      <Toolbar aria-label="Document" class="h-11">
        <ToolbarGroup>
          <ToolbarButton aria-label="Undo">
            <UndoIcon class="rtl:-scale-x-100" />
          </ToolbarButton>
          <ToolbarButton aria-label="Redo" disabled>
            <UndoIcon class="-scale-x-100 rtl:scale-x-100" />
          </ToolbarButton>
        </ToolbarGroup>
        <span class="ms-auto px-2 text-ui-sm text-muted-foreground tabular-nums">128 words</span>
        <ToolbarSeparator />
        <ToolbarButton size="label">
          <UploadIcon />
          Import
        </ToolbarButton>
        <ToolbarButton size="label">
          <DownloadIcon />
          Export
        </ToolbarButton>
      </Toolbar>
    </div>
  );
}
