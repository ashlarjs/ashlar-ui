import { createSignal } from "solid-js";
import { LockIcon } from "@ashlar-ui/ui/icons";
import { FileTree, FileTreeFile, FileTreeFolder } from "@ashlar-ui/ui/components/file-tree";

export default function FileTreeOpenFile() {
  const [opened, setOpened] = createSignal<string | null>(null);
  return (
    <div class="flex w-72 flex-col gap-2">
      <div>
        <FileTree label="Site" defaultExpanded={["public", "pages"]} onOpenFile={(node) => setOpened(node.name)}>
          <FileTreeFolder value="pages" name="pages">
            <FileTreeFile value="index.html" name="index.html" />
            <FileTreeFile value="about.html" name="about.html" />
          </FileTreeFolder>
          <FileTreeFolder value="public" name="public">
            <FileTreeFile value="hero.png" name="hero.png" />
            <FileTreeFile value="logo.svg" name="logo.svg" />
          </FileTreeFolder>
          <FileTreeFile value="secrets" name="secrets.env" icon={<LockIcon />} disabled />
        </FileTree>
      </div>
      <p class="px-2 text-ui-xs text-muted-foreground">
        {opened() ? (
          <>
            Opened <span class="font-medium text-foreground">{opened()}</span>
          </>
        ) : (
          "Click a file, or focus it and press Enter, to open it."
        )}
      </p>
    </div>
  );
}
