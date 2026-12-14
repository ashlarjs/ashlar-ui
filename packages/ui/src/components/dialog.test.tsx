import { describe, expect, it } from "vitest";
import { render, settle } from "../test/render";
import { AlertDialog, AlertDialogContent, AlertDialogTitle } from "./alert-dialog";
import { Dialog, DialogContent, DialogTitle } from "./dialog";

// alert-dialog is imported above dialog on purpose: Kobalte's alert-dialog module rewrites
// `Dialog.Content` on the shared root when it loads, which is how plain dialogs became alerts (ASH-105).
describe("Dialog roles", () => {
  it("renders a plain Dialog with role=dialog", async () => {
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogTitle>Import trades</DialogTitle>
        </DialogContent>
      </Dialog>
    ));
    await settle();
    const content = document.querySelector('[data-slot="dialog-content"]');
    expect(content).not.toBeNull();
    expect(content!.getAttribute("role")).toBe("dialog");
    expect(document.querySelector('[role="alertdialog"]')).toBeNull();
  });

  it("renders AlertDialog with role=alertdialog", async () => {
    render(() => (
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>Delete trade?</AlertDialogTitle>
        </AlertDialogContent>
      </AlertDialog>
    ));
    await settle();
    const content = document.querySelector('[data-slot="alert-dialog-content"]');
    expect(content).not.toBeNull();
    expect(content!.getAttribute("role")).toBe("alertdialog");
  });

  it("keeps Dialog.Content as the plain dialog part", async () => {
    render(() => (
      <Dialog open>
        <Dialog.Portal>
          <Dialog.Content data-testid="raw">
            <Dialog.Title>Raw</Dialog.Title>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    ));
    await settle();
    expect(document.querySelector('[data-testid="raw"]')!.getAttribute("role")).toBe("dialog");
  });
});
