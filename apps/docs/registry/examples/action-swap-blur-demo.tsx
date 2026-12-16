import { ActionSwapBlurButton } from "@ashlar-ui/ui/components/action-swap-blur";
import { CheckIcon, CopyIcon } from "@ashlar-ui/ui/icons";

export default function ActionSwapBlurDemo() {
  return (
    <div class="flex items-center gap-3">
      <ActionSwapBlurButton
        variant="secondary"
        resetAfter={1600}
        items={[
          { value: "copy", label: "Copy link", icon: <CopyIcon /> },
          { value: "copied", label: "Copied", icon: <CheckIcon /> },
        ]}
        onChange={(v) => v === "copied" && navigator.clipboard?.writeText(location.href).catch(() => {})}
      />
      <ActionSwapBlurButton
        variant="secondary"
        size="icon"
        resetAfter={1600}
        items={[
          { value: "copy", label: "Copy", ariaLabel: "Copy", icon: <CopyIcon /> },
          { value: "copied", label: "Copied", ariaLabel: "Copied", icon: <CheckIcon /> },
        ]}
      />
    </div>
  );
}
