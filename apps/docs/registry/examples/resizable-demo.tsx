import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@ashlar-ui/ui/components/resizable";

export default function ResizableDemo() {
  return (
    <ResizablePanelGroup class="h-64 w-full max-w-xl rounded-xl bg-card shadow-raised">
      <ResizablePanel defaultSize={30} minSize={20} class="grid place-items-center text-ui-sm text-muted-foreground">
        Sidebar
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={70}>
        <ResizablePanelGroup direction="vertical">
          <ResizablePanel defaultSize={60} class="grid place-items-center text-ui-sm text-muted-foreground">
            Editor
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel defaultSize={40} class="grid place-items-center text-ui-sm text-muted-foreground">
            Terminal
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
