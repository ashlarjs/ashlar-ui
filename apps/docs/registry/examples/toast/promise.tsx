import { Button } from "@ashlar-ui/ui/components/button"
import { Toaster, toast } from "@ashlar-ui/ui/components/toast"

function exportReport() {
  return new Promise<number>((resolve) => setTimeout(() => resolve(128), 2000))
}

export default function ToastPromise() {
  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          toast.promise(exportReport, {
            loading: "Exporting report…",
            success: (rows) => ({ title: "Report ready", description: `${rows} rows saved to Downloads.` }),
            error: { title: "Export failed", description: "Check your connection and try again." },
          })
        }
      >
        Export CSV
      </Button>
      <Toaster />
    </>
  );
}
