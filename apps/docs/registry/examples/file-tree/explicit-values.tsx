import { createSignal } from "solid-js";
import { FileTree, FileTreeFile, FileTreeFolder } from "@ashlar-ui/ui/components/file-tree";

export default function FileTreeExplicitValues() {
  const [value, setValue] = createSignal<string | null>("doc-42");
  return (
    <div class="flex w-72 flex-col gap-2">
      <div>
        <FileTree label="Documents" value={value()} onValueChange={setValue} defaultExpanded={["folder-7"]}>
          <FileTreeFolder value="folder-7" name="Guides">
            <FileTreeFile value="doc-41" name="install.md" />
            <FileTreeFile value="doc-42" name="theming.md" />
          </FileTreeFolder>
          <FileTreeFile value="doc-9" name="changelog.md" />
        </FileTree>
      </div>
      <p class="px-2 text-ui-xs text-muted-foreground">
        Selected id: <span class="font-mono text-foreground">{value() ?? "none"}</span>
      </p>
    </div>
  );
}
