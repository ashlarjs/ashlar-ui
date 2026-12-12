import { Button } from "@ashlar-ui/ui/components/button"
import { Toaster, toast } from "@ashlar-ui/ui/components/toast"

export default function ToastTypes() {
  return (
    <div class="flex flex-wrap justify-center gap-2">
      <Button variant="secondary" onClick={() => toast.success("Invoice sent", { description: "Acme Co. will get it in a minute." })}>
        Success
      </Button>
      <Button variant="secondary" onClick={() => toast.error("Payment declined", { description: "The card ending 4242 was refused." })}>
        Error
      </Button>
      <Button variant="secondary" onClick={() => toast.warning("Storage almost full", { description: "You’ve used 9.4 of 10 GB." })}>
        Warning
      </Button>
      <Button variant="secondary" onClick={() => toast.info("New version available", { description: "Reload to get the latest fixes." })}>
        Info
      </Button>
      <Button variant="secondary" onClick={() => toast("Draft saved")}>
        Plain
      </Button>
      <Toaster />
    </div>
  );
}
