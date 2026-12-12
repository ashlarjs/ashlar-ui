import { Button } from "@ashlar-ui/ui/components/button"
import { Toaster, toast } from "@ashlar-ui/ui/components/toast"

export default function ToastDemo() {
  return (
    <div class="flex flex-wrap justify-center gap-2">
      <Button variant="secondary" onClick={() => toast.success("Order placed", { description: "200 waffle cones arrive Thursday." })}>
        Success
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast.error("Sync failed", {
            description: "The accounting token expired.",
            action: { label: "Reconnect", onClick: () => toast.info("Reconnecting…") },
          })
        }
      >
        Error
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          const id = toast.loading("Forecasting…", { description: "Reading 8 weeks of sales." })
          setTimeout(() => toast.update(id, { title: "Forecast ready", description: "About 4 days of stock left.", type: "success" }), 1800)
          setTimeout(() => toast.dismiss(id), 5800)
        }}
      >
        Loading → done
      </Button>
      <Toaster />
    </div>
  );
}
