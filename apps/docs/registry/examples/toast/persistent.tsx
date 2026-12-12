import { Button } from "@ashlar-ui/ui/components/button"
import { Toaster, toast } from "@ashlar-ui/ui/components/toast"

export default function ToastPersistent() {
  return (
    <div class="flex flex-wrap justify-center gap-2">
      <Button
        variant="secondary"
        onClick={() =>
          toast.warning("You’re offline", {
            description: "Changes are saved on this device and sync when you reconnect.",
            duration: Infinity,
          })
        }
      >
        Show until dismissed
      </Button>
      <Button variant="ghost" onClick={() => toast.dismiss()}>
        Dismiss all
      </Button>
      <Toaster />
    </div>
  );
}
