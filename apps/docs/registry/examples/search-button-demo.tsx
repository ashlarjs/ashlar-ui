import { createSignal } from "solid-js"
import { SearchButton } from "@ashlar-ui/ui/components/search-button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@ashlar-ui/ui/components/dialog"
import { Input } from "@ashlar-ui/ui/components/input"

export default function SearchButtonDemo() {
  const [open, setOpen] = createSignal(false)
  const label = "Search documentation"
  return (
    <>
      <SearchButton label={label} onClick={() => setOpen(true)} />
      <Dialog open={open()} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{label}</DialogTitle>
          </DialogHeader>
          <Input aria-label={label} placeholder={label} />
        </DialogContent>
      </Dialog>
    </>
  );
}
